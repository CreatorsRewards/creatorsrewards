import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types';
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
    await prisma.user.deleteMany({
      where: { email: { contains: '@e2e.test' } },
    });
    await app.close();
  });

  describe('POST /auth/register', () => {
    it('should register a new user and set the access_token cookie', async () => {
      const res = await request(app.getHttpServer())
        .post('/auth/register')
        .send({
          email: 'register@e2e.test',
          password: 'password123',
          fullName: 'E2E Register User',
          role: 'UGC_CREATOR',
        })
        .expect(201);

      expect(res.headers['set-cookie']).toBeDefined();
      const body = res.body as RegisterBody;
      expect(body.message).toBe('Registered successfully');
    });

    it('should reject a duplicate email', async () => {
      // First registration creates the user
      await request(app.getHttpServer())
        .post('/auth/register')
        .send({
          email: 'duplicate@e2e.test',
          password: 'password123',
          fullName: 'Dup User',
          role: 'UGC_CREATOR',
        })
        .expect(201);

      // Second registration with same email should fail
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

  describe('POST /auth/signin', () => {
    beforeAll(async () => {
      // Create a user to sign in with
      await request(app.getHttpServer()).post('/auth/register').send({
        email: 'signin@e2e.test',
        password: 'password123',
        fullName: 'E2E SignIn User',
        role: 'UGC_CREATOR',
      });
    });

    it('should sign in and set the access_token cookie', async () => {
      const res = await request(app.getHttpServer())
        .post('/auth/signin')
        .send({ email: 'signin@e2e.test', password: 'password123' })
        .expect(200);

      expect(res.headers['set-cookie']).toBeDefined();
      const body = res.body as SigninBody;
      expect(body.message).toBe('Signed in successfully');
      expect(body.role).toBe('UGC_CREATOR');
    });

    it('should reject wrong password', async () => {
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
});
