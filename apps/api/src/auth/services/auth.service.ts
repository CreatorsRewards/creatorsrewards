import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
  Logger,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from 'src/prisma.service';
import { JwtAuthResponse, OAuthUser } from '../interfaces/oauth-user.interface';
import { User } from '../../generated/prisma/client';
import { LoginDto, RegisterDto } from '../dto/local-auth.dto';
import * as bcrypt from 'bcrypt';
import { EmailVerificationService } from './email-verification.service';
import { EmailService } from 'src/mail/email.service';
import * as crypto from 'crypto';

const PASSWORD_RESET_TTL_MS = 60 * 60 * 1000; // 1 hour

@Injectable()
export class AuthService {
  constructor(
    private readonly jwt: JwtService,
    private readonly prisma: PrismaService,
    private readonly emailVerification: EmailVerificationService,
    private readonly email: EmailService,
  ) {}

  private readonly logger = new Logger(AuthService.name);

  async loginOAuthUser(profile: OAuthUser): Promise<{ accessToken: string }> {
    try {
      // 1. Try to find the user by their unique provider ID
      let user: User | null = await this.prisma.user.findFirst({
        where: {
          authProvider: profile.provider,
          authProviderId: profile.providerId,
        },
      });

      // 2. Fallback: If they don't exist by ID, check if they exist by email
      // (e.g., they signed up with email, but are now logging in with Google)
      if (!user && profile.email) {
        user = await this.prisma.user.findUnique({
          where: { email: profile.email },
        });

        // If found by email, link their OAuth account to this existing user
        if (user) {
          user = await this.prisma.user.update({
            where: { id: user.id },
            data: {
              authProvider: profile.provider,
              authProviderId: profile.providerId,
            },
          });
        }
      }

      // 3. If they STILL don't exist, create a brand new user
      if (!user) {
        user = await this.prisma.user.create({
          data: {
            authProvider: profile.provider,
            authProviderId: profile.providerId,
            email: profile.email || null, // TikTok might be null
            fullName:
              `${profile.displayName || ''} ${profile.username || ''}`.trim() ||
              'New Creator',
            role: 'UGC_CREATOR',
            // OAuth accounts are considered verified by the provider
            accountStatus: 'ACTIVE',
            emailVerifiedAt: new Date(),
            // passwordHash is left undefined because they used OAuth
          },
        });
      } else if (user.accountStatus !== 'ACTIVE') {
        // Existing OAuth-linked account: mark verified since the provider owns the email
        user = await this.prisma.user.update({
          where: { id: user.id },
          data: {
            accountStatus: 'ACTIVE',
            emailVerifiedAt: new Date(),
          },
        });
      }

      // 4. Generate the JWT using your internal User ID
      const payload = { sub: user.id, email: user.email, role: user.role };
      const token = await this.jwt.signAsync(payload);

      return {
        accessToken: token,
      };
    } catch (error) {
      console.error('Database error during OAuth login:', error);
      throw new InternalServerErrorException('Failed to process user login');
    }
  }

  async register(dto: RegisterDto): Promise<JwtAuthResponse> {
    // 1. Check if the user already exists
    const existingUser = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });

    if (existingUser) {
      throw new BadRequestException('User with this email already exists.');
    }

    // 2. Hash the password
    const saltRounds = 10;
    const passwordHash = await bcrypt.hash(dto.password, saltRounds);

    // 3. Create the user as unverified
    const user = await this.prisma.user.create({
      data: {
        email: dto.email,
        passwordHash,
        fullName: dto.fullName,
        authProvider: 'local', // Default based on your Prisma schema
        authProviderId: null, // Default based on your Prisma schema
        role: dto.role,
        accountStatus: 'PENDING_VERIFICATION',
      },
      omit: { passwordHash: true },
    });

    // 4. Create and send the verification email (no JWT issued yet).
    // Mail is best-effort: the token is already stored so the user can always
    // request a resend if the email never arrived.
    try {
      await this.emailVerification.createAndSendToken(user.id, dto.email);
    } catch (err) {
      console.error(
        `Verification email to ${dto.email} failed: ${(err as Error).message}`,
      );
    }

    return {
      message: 'Account created. Check your email to verify before signing in.',
    };
  }

  async login(dto: LoginDto): Promise<JwtAuthResponse> {
    // 1. Find the user
    const user = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });

    // 2. Verify user exists and has a password (prevents OAuth-only users from logging in with a blank password)
    if (!user || !user.passwordHash) {
      throw new UnauthorizedException('Invalid email or password.');
    }

    // 3. Verify the password
    const isPasswordValid = await bcrypt.compare(
      dto.password,
      user.passwordHash,
    );
    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid email or password.');
    }

    // 4. Gate sign-in on email verification
    if (user.accountStatus !== 'ACTIVE' || !user.emailVerifiedAt) {
      throw new UnauthorizedException(
        'Please verify your email before signing in. Check your inbox, or request a new verification link.',
      );
    }

    // 5. Return JWT
    const { accessToken } = this.generateToken(user);

    return {
      accessToken,
      role: user.role,
      mustChangePassword: user.mustChangePassword,
    };
  }

  private generateToken(
    user: Pick<User, 'id' | 'email' | 'role'>,
  ): JwtAuthResponse {
    // Ensure this payload matches what your OAuthService generates!
    const payload = { sub: user.id, email: user.email, role: user.role };
    return {
      accessToken: this.jwt.sign(payload),
    };
  }

  /**
   * Issues a fresh access token for a verified user (used after email
   * verification so the user receives a cookie without signing in again).
   */
  issueAccessToken(user: Pick<User, 'id' | 'email' | 'role'>): string {
    return this.jwt.sign({ sub: user.id, email: user.email, role: user.role });
  }

  // --- PASSWORD RESET ---

  /**
   * Initiates a password reset for the given email. Returns a generic success
   * message regardless of whether the email exists (prevents email
   * enumeration). Creates a single-use PasswordResetToken and sends a reset
   * link via EmailService. If email sending fails, the token remains in the
   * database so the user can request a resend.
   */
  async forgotPassword(email: string): Promise<{ message: string }> {
    const user = await this.prisma.user.findUnique({ where: { email } });

    if (!user) {
      // Generic response: don't reveal whether the email exists.
      return {
        message:
          'If an account exists for that email, a password reset link was sent.',
      };
    }

    // Only local accounts with a password can reset via email.
    if (!user.passwordHash) {
      return {
        message:
          'If an account exists for that email, a password reset link was sent.',
      };
    }

    // Revoke any existing unredeemed reset tokens for this user.
    await this.prisma.passwordResetToken.updateMany({
      where: { userId: user.id, used: false, revoked: false },
      data: { revoked: true },
    });

    const token = crypto.randomBytes(32).toString('hex');
    const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
    const expiresAt = new Date(Date.now() + PASSWORD_RESET_TTL_MS);

    await this.prisma.passwordResetToken.create({
      data: { userId: user.id, tokenHash, expiresAt },
    });

    const appUrl = (
      process.env.FRONTEND_URL ?? 'http://localhost:3000'
    ).replace(/\/$/, '');
    const resetUrl = `${appUrl}/reset-password?token=${token}`;

    try {
      await this.email.sendEmail({
        templateId: 'password-reset',
        to: email,
        variables: {
          name: user.fullName ?? undefined,
          resetUrl,
          expiresIn: '1 hour',
        },
      });
    } catch (err) {
      // Token is already stored, so the user can reset (or request resend)
      // even if this email never arrived. Log and continue.
      this.logger.error(
        `Password reset email to ${email} failed: ${(err as Error).message}`,
      );
    }

    return {
      message:
        'If an account exists for that email, a password reset link was sent.',
    };
  }

  /**
   * Resets the user's password using a single-use reset token. Validates the
   * token, hashes the new password, updates the user, and marks the token
   * used.
   */
  async resetPassword(
    token: string,
    newPassword: string,
  ): Promise<{ message: string }> {
    const tokenHash = crypto.createHash('sha256').update(token).digest('hex');

    const record = await this.prisma.passwordResetToken.findUnique({
      where: { tokenHash },
      include: { user: true },
    });

    if (!record || record.used || record.revoked) {
      throw new BadRequestException('Invalid or expired reset token.');
    }
    if (record.expiresAt < new Date()) {
      throw new BadRequestException('Reset token has expired.');
    }
    if (!record.user || !record.user.passwordHash) {
      throw new BadRequestException('Invalid reset token.');
    }

    const saltRounds = 10;
    const passwordHash = await bcrypt.hash(newPassword, saltRounds);

    await this.prisma.$transaction([
      this.prisma.passwordResetToken.update({
        where: { id: record.id },
        data: { used: true },
      }),
      this.prisma.user.update({
        where: { id: record.userId },
        data: {
          passwordHash,
          mustChangePassword: false,
        },
      }),
    ]);

    return { message: 'Password reset successfully. You can now sign in.' };
  }

  /**
   * Validates a password-reset token without consuming it (used to pre-check
   * an emailed link before showing the password form). Returns a result object
   * so the controller can map valid/invalid to HTTP status cleanly.
   */
  async verifyResetToken(
    token: string,
  ): Promise<{ valid: boolean; message?: string }> {
    const tokenHash = crypto.createHash('sha256').update(token).digest('hex');

    const record = await this.prisma.passwordResetToken.findUnique({
      where: { tokenHash },
      include: { user: true },
    });

    if (!record || record.used || record.revoked) {
      return {
        valid: false,
        message: 'This reset link has expired or is invalid.',
      };
    }
    if (record.expiresAt < new Date()) {
      return { valid: false, message: 'This reset link has expired.' };
    }
    if (!record.user || !record.user.passwordHash) {
      return { valid: false, message: 'This reset link is invalid.' };
    }

    return { valid: true };
  }
}
