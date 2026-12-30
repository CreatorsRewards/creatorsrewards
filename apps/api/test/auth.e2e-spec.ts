import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types';
import * as crypto from 'crypto';
import { AuthModule } from './../src/auth/auth.module';
import { PrismaService } from './../src/prisma.service';

// Use the dedicated test database for e2e tests so dev data is never touched.
process.env.DATABASE_URL =
  process.env.DATABASE_URL_TEST || process.env.DATABASE_URL;

interface RegisterBody {
  message: string;
}

interface SigninBody {
  message: string;
  role: string;
  mustChangePassword: boolean;
}

interface ForgotPasswordBody {
  message: string;
}

interface ResetPasswordBody {
  message: string;
}

function hashToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex');
}

describe('Auth (e2e)', () => {
  let app: INestApplication<App>;
  let prisma: PrismaService;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AuthModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    prisma = moduleFixture.get(PrismaService);
    await app.init();
  });

  afterAll(async () => {
    // Clean up test users so the test database is left tidy for the next run.
    await prisma.emailVerificationToken.deleteMany({
      where: { user: { email: { contains: '@e2e.test' } } },
    });
    await prisma.passwordResetToken.deleteMany({
      where: { user: { email: { contains: '@e2e.test' } } },
    });
    await prisma.user.deleteMany({
      where: { email: { contains: '@e2e.test' } },
    });
    await app.close();
  });

  describe('POST /auth/register', () => {
    it('should register a new user as unverified (no cookie) and send verification email', async () => {
      const res = await request(app.getHttpServer())
        .post('/auth/register')
        .send({
          email: 'register@e2e.test',
          password: 'password123',
          fullName: 'E2E Register User',
          role: 'UGC_CREATOR',
        })
        .expect(201);

      expect(res.headers['set-cookie']).toBeUndefined();
      const body = res.body as RegisterBody;
      expect(body.message).toContain('Check your email to verify');

      // The user exists but is unverified.
      const user = await prisma.user.findUnique({
        where: { email: 'register@e2e.test' },
      });
      expect(user).not.toBeNull();
      expect(user?.accountStatus).toBe('PENDING_VERIFICATION');
      expect(user?.emailVerifiedAt).toBeNull();

      // A verification token was created for the user.
      const token = await prisma.emailVerificationToken.findFirst({
        where: { userId: user!.id, used: false, revoked: false },
      });
      expect(token).not.toBeNull();
      expect(token!.expiresAt.getTime()).toBeGreaterThan(Date.now());
    });

    it('should reject a duplicate email', async () => {
      await request(app.getHttpServer())
        .post('/auth/register')
        .send({
          email: 'duplicate@e2e.test',
          password: 'password123',
          fullName: 'Dup User',
          role: 'UGC_CREATOR',
        })
        .expect(201);

      await request(app.getHttpServer())
        .post('/auth/register')
        .send({
          email: 'duplicate@e2e.test',
          password: 'password123',
          fullName: 'Dup User',
          role: 'UGC_CREATOR',
        })
        .expect(400);
    });
  });

  describe('GET /auth/verify-email', () => {
    it('should verify a valid token, issue a JWT cookie and redirect', async () => {
      const rawToken = 'verification-token-e2e-valid';
      const user = await prisma.user.create({
        data: {
          email: 'verify@e2e.test',
          passwordHash: '$2b$10$hash',
          fullName: 'Verify User',
          accountStatus: 'PENDING_VERIFICATION',
        },
      });

      await prisma.emailVerificationToken.create({
        data: {
          userId: user.id,
          tokenHash: hashToken(rawToken),
          expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
        },
      });

      const res = await request(app.getHttpServer())
        .get(`/auth/verify-email?token=${rawToken}`)
        .expect(302);

      expect(res.headers['set-cookie']).toBeDefined();
      expect(res.headers.location).toContain('/dashboard');

      const updated = await prisma.user.findUnique({ where: { id: user.id } });
      expect(updated?.accountStatus).toBe('ACTIVE');
      expect(updated?.emailVerifiedAt).not.toBeNull();

      const tokenRecord = await prisma.emailVerificationToken.findUnique({
        where: {
          id: (await prisma.emailVerificationToken.findFirst({
            where: { userId: user.id },
          }))!.id,
        },
      });
      expect(tokenRecord?.used).toBe(true);
    });

    it('should reject an expired token', async () => {
      const rawToken = 'verification-token-e2e-expired';
      const user = await prisma.user.create({
        data: {
          email: 'verify-expired@e2e.test',
          passwordHash: '$2b$10$hash',
          fullName: 'Expired User',
          accountStatus: 'PENDING_VERIFICATION',
        },
      });

      await prisma.emailVerificationToken.create({
        data: {
          userId: user.id,
          tokenHash: hashToken(rawToken),
          expiresAt: new Date(Date.now() - 1000), // already expired
        },
      });

      await request(app.getHttpServer())
        .get(`/auth/verify-email?token=${rawToken}`)
        .expect(400);
    });

    it('should reject an unknown token', async () => {
      await request(app.getHttpServer())
        .get('/auth/verify-email?token=does-not-exist')
        .expect(400);
    });
  });

  describe('POST /auth/signin', () => {
    beforeAll(async () => {
      // Create an unverified user
      await request(app.getHttpServer()).post('/auth/register').send({
        email: 'unverified@e2e.test',
        password: 'password123',
        fullName: 'Unverified User',
        role: 'UGC_CREATOR',
      });
    });

    it('should block sign-in when email is not verified', async () => {
      await request(app.getHttpServer())
        .post('/auth/signin')
        .send({ email: 'unverified@e2e.test', password: 'password123' })
        .expect(401);
    });

    it('should sign in after the email is verified', async () => {
      // Verify the user directly via a known token
      const user = await prisma.user.findUnique({
        where: { email: 'unverified@e2e.test' },
      });
      const rawToken = 'verify-then-signin-e2e';
      await prisma.emailVerificationToken.create({
        data: {
          userId: user!.id,
          tokenHash: hashToken(rawToken),
          expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
        },
      });

      await request(app.getHttpServer())
        .get(`/auth/verify-email?token=${rawToken}`)
        .expect(302);

      // Now sign in should succeed.
      const res = await request(app.getHttpServer())
        .post('/auth/signin')
        .send({ email: 'unverified@e2e.test', password: 'password123' })
        .expect(200);

      expect(res.headers['set-cookie']).toBeDefined();
      const body = res.body as SigninBody;
      expect(body.message).toBe('Signed in successfully');
    });

    it('should reject wrong password', async () => {
      // Create a verified user
      await request(app.getHttpServer()).post('/auth/register').send({
        email: 'signin@e2e.test',
        password: 'password123',
        fullName: 'E2E SignIn User',
        role: 'UGC_CREATOR',
      });
      const user = await prisma.user.findUnique({
        where: { email: 'signin@e2e.test' },
      });
      const rawToken = 'signin-verify-e2e';
      await prisma.emailVerificationToken.create({
        data: {
          userId: user!.id,
          tokenHash: hashToken(rawToken),
          expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
        },
      });
      await request(app.getHttpServer())
        .get(`/auth/verify-email?token=${rawToken}`)
        .expect(302);

      await request(app.getHttpServer())
        .post('/auth/signin')
        .send({ email: 'signin@e2e.test', password: 'wrongpassword' })
        .expect(401);
    });

    it('should reject missing user', async () => {
      await request(app.getHttpServer())
        .post('/auth/signin')
        .send({ email: 'nonexistent@e2e.test', password: 'password123' })
        .expect(401);
    });
  });

  describe('POST /auth/verify-email/resend', () => {
    it('should rate-limit resends to 3 per hour per email', async () => {
      // Ensure a pending user exists
      await request(app.getHttpServer()).post('/auth/register').send({
        email: 'resend@e2e.test',
        password: 'password123',
        fullName: 'Resend User',
        role: 'UGC_CREATOR',
      });

      for (let i = 0; i < 3; i++) {
        await request(app.getHttpServer())
          .post('/auth/verify-email/resend')
          .send({ email: 'resend@e2e.test' })
          .expect(200);
      }

      // The 4th resend within the hour should be rate-limited.
      await request(app.getHttpServer())
        .post('/auth/verify-email/resend')
        .send({ email: 'resend@e2e.test' })
        .expect(400);
    });

    it('should return a generic message for a non-existent email', async () => {
      await request(app.getHttpServer())
        .post('/auth/verify-email/resend')
        .send({ email: 'does-not-exist@e2e.test' })
        .expect(200);
    });
  });

  describe('POST /auth/forgot-password', () => {
    it('should return generic success and create a reset token', async () => {
      // Create a user with a password
      await request(app.getHttpServer()).post('/auth/register').send({
        email: 'forgot@e2e.test',
        password: 'password123',
        fullName: 'Forgot User',
        role: 'UGC_CREATOR',
      });

      const res = await request(app.getHttpServer())
        .post('/auth/forgot-password')
        .send({ email: 'forgot@e2e.test' })
        .expect(200);

      const body = res.body as ForgotPasswordBody;
      expect(body.message).toContain('password reset link was sent');

      // A reset token was created for the user.
      const user = await prisma.user.findUnique({
        where: { email: 'forgot@e2e.test' },
      });
      const token = await prisma.passwordResetToken.findFirst({
        where: { userId: user!.id, used: false, revoked: false },
      });
      expect(token).not.toBeNull();
      expect(token!.expiresAt.getTime()).toBeGreaterThan(Date.now());
    });

    it('should return generic success for non-existent email (no enumeration)', async () => {
      await request(app.getHttpServer())
        .post('/auth/forgot-password')
        .send({ email: 'no-such-user@e2e.test' })
        .expect(200);
    });

    it('should return generic success for OAuth-only user (no password)', async () => {
      // OAuth-only users have no passwordHash, so no reset token should be created
      await request(app.getHttpServer()).post('/auth/register').send({
        email: 'oauth@e2e.test',
        password: 'password123',
        fullName: 'OAuth User',
        role: 'UGC_CREATOR',
      });
      // Manually remove passwordHash to simulate OAuth-only user
      await prisma.user.update({
        where: { email: 'oauth@e2e.test' },
        data: { passwordHash: null, authProvider: 'google' },
      });

      await request(app.getHttpServer())
        .post('/auth/forgot-password')
        .send({ email: 'oauth@e2e.test' })
        .expect(200);

      const user = await prisma.user.findUnique({
        where: { email: 'oauth@e2e.test' },
      });
      const tokenCount = await prisma.passwordResetToken.count({
        where: { userId: user!.id },
      });
      expect(tokenCount).toBe(0);
    });
  });

  describe('POST /auth/reset-password', () => {
    it('should reset password with valid token', async () => {
      // Create a user with a password
      await request(app.getHttpServer()).post('/auth/register').send({
        email: 'reset@e2e.test',
        password: 'oldpassword123',
        fullName: 'Reset User',
        role: 'UGC_CREATOR',
      });
      const user = await prisma.user.findUnique({
        where: { email: 'reset@e2e.test' },
      });

      // Create a reset token directly
      const rawToken = 'reset-token-e2e-valid';
      await prisma.passwordResetToken.create({
        data: {
          userId: user!.id,
          tokenHash: hashToken(rawToken),
          expiresAt: new Date(Date.now() + 60 * 60 * 1000),
        },
      });

      const res = await request(app.getHttpServer())
        .post('/auth/reset-password')
        .send({ token: rawToken, password: 'newpassword456' })
        .expect(200);

      const body = res.body as ResetPasswordBody;
      expect(body.message).toContain('Password reset successfully');

      // Token should be marked used
      const token = await prisma.passwordResetToken.findFirst({
        where: { userId: user!.id },
      });
      expect(token?.used).toBe(true);

      // User should be able to sign in with new password
      const signinRes = await request(app.getHttpServer())
        .post('/auth/signin')
        .send({ email: 'reset@e2e.test', password: 'newpassword456' })
        .expect(200);
      const signinBody = signinRes.body as SigninBody;
      expect(signinBody.message).toBe('Signed in successfully');

      // Old password should no longer work
      await request(app.getHttpServer())
        .post('/auth/signin')
        .send({ email: 'reset@e2e.test', password: 'oldpassword123' })
        .expect(401);
    });

    it('should reject expired reset token', async () => {
      await request(app.getHttpServer()).post('/auth/register').send({
        email: 'reset-expired@e2e.test',
        password: 'password123',
        fullName: 'Reset Expired User',
        role: 'UGC_CREATOR',
      });
      const user = await prisma.user.findUnique({
        where: { email: 'reset-expired@e2e.test' },
      });

      const rawToken = 'reset-token-expired';
      await prisma.passwordResetToken.create({
        data: {
          userId: user!.id,
          tokenHash: hashToken(rawToken),
          expiresAt: new Date(Date.now() - 1000), // already expired
        },
      });

      await request(app.getHttpServer())
        .post('/auth/reset-password')
        .send({ token: rawToken, password: 'newpassword456' })
        .expect(400);
    });

    it('should reject used reset token', async () => {
      await request(app.getHttpServer()).post('/auth/register').send({
        email: 'reset-used@e2e.test',
        password: 'password123',
        fullName: 'Reset Used User',
        role: 'UGC_CREATOR',
      });
      const user = await prisma.user.findUnique({
        where: { email: 'reset-used@e2e.test' },
      });

      const rawToken = 'reset-token-used';
      await prisma.passwordResetToken.create({
        data: {
          userId: user!.id,
          tokenHash: hashToken(rawToken),
          expiresAt: new Date(Date.now() + 60 * 60 * 1000),
          used: true, // already used
        },
      });

      await request(app.getHttpServer())
        .post('/auth/reset-password')
        .send({ token: rawToken, password: 'newpassword456' })
        .expect(400);
    });

    it('should reject unknown reset token', async () => {
      await request(app.getHttpServer())
        .post('/auth/reset-password')
        .send({ token: 'unknown-token', password: 'newpassword456' })
        .expect(400);
    });
  });
});
