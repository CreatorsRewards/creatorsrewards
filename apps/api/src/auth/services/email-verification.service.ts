import {
  BadRequestException,
  Injectable,
  Logger,
  UnauthorizedException,
} from '@nestjs/common';
import * as crypto from 'crypto';
import { PrismaService } from 'src/prisma.service';
import { EmailService } from 'src/mail/email.service';

const TOKEN_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours
const RESEND_LIMIT = 3;
const RESEND_WINDOW_MS = 60 * 60 * 1000; // 1 hour

interface ResendRecord {
  count: number;
  windowStart: number;
}

@Injectable()
export class EmailVerificationService {
  private readonly logger = new Logger(EmailVerificationService.name);
  private readonly resendStore = new Map<string, ResendRecord>();

  constructor(
    private readonly prisma: PrismaService,
    private readonly email: EmailService,
  ) {}

  private hashToken(token: string): string {
    return crypto.createHash('sha256').update(token).digest('hex');
  }

  private generateToken(): string {
    return crypto.randomBytes(32).toString('hex');
  }

  private isResendAllowed(email: string): boolean {
    const now = Date.now();
    const record = this.resendStore.get(email);
    if (!record) return true;
    if (now - record.windowStart > RESEND_WINDOW_MS) {
      this.resendStore.set(email, { count: 1, windowStart: now });
      return true;
    }
    return record.count < RESEND_LIMIT;
  }

  private recordResend(email: string): void {
    const now = Date.now();
    const record = this.resendStore.get(email);
    if (!record || now - record.windowStart > RESEND_WINDOW_MS) {
      this.resendStore.set(email, { count: 1, windowStart: now });
      return;
    }
    record.count += 1;
  }

  /**
   * Creates a single-use verification token for the user, revoking any prior
   * unverified tokens, and sends the verification email. Returns the raw token
   * only once (it is never stored in plaintext).
   */
  async createAndSendToken(userId: string, email: string): Promise<string> {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      throw new UnauthorizedException('User not found');
    }
    if (user.accountStatus === 'ACTIVE' && user.emailVerifiedAt) {
      throw new BadRequestException('Email is already verified.');
    }

    // Revoke any existing unredeemed tokens for this user.
    await this.prisma.emailVerificationToken.updateMany({
      where: { userId, used: false, revoked: false },
      data: { revoked: true },
    });

    const token = this.generateToken();
    const tokenHash = this.hashToken(token);
    const expiresAt = new Date(Date.now() + TOKEN_TTL_MS);

    await this.prisma.emailVerificationToken.create({
      data: { userId, tokenHash, expiresAt },
    });

    try {
      const appUrl = (
        process.env.FRONTEND_URL ?? 'http://localhost:3000'
      ).replace(/\/$/, '');
      const verifyUrl = `${appUrl}/api/auth/verify-email?token=${token}`;

      await this.email.sendEmail({
        templateId: 'verify-email',
        to: email,
        variables: {
          name: user.fullName ?? undefined,
          token,
          verifyUrl,
        },
      });
    } catch (err) {
      // Token is already stored, so the user can verify (or resend) even if
      // this email never arrived. Log and continue rather than failing the request.
      this.logger.error(
        `Verification email to ${email} failed: ${(err as Error).message}`,
      );
    }

    return token;
  }

  /**
   * Consumes a verification token: validates it is unused, unrevoked and
   * unexpired, then marks the user's email as verified and the token as used.
   */
  async consumeToken(token: string) {
    const tokenHash = this.hashToken(token);
    const record = await this.prisma.emailVerificationToken.findUnique({
      where: { tokenHash },
      include: { user: true },
    });

    if (!record) {
      throw new BadRequestException('Invalid verification link.');
    }
    if (record.used) {
      throw new BadRequestException(
        'This verification link has already been used.',
      );
    }
    if (record.revoked) {
      throw new BadRequestException('This verification link has been revoked.');
    }
    if (record.expiresAt < new Date()) {
      throw new BadRequestException('This verification link has expired.');
    }
    if (!record.user) {
      throw new BadRequestException('Invalid verification link.');
    }

    await this.prisma.$transaction([
      this.prisma.emailVerificationToken.update({
        where: { id: record.id },
        data: { used: true },
      }),
      this.prisma.user.update({
        where: { id: record.userId },
        data: {
          accountStatus: 'ACTIVE',
          emailVerifiedAt: new Date(),
        },
      }),
    ]);

    return record.user;
  }

  /**
   * Rate-limited resend of a verification email. Always returns a generic
   * success message to avoid leaking whether the email exists.
   */
  async resend(email: string): Promise<{ message: string }> {
    const user = await this.prisma.user.findUnique({ where: { email } });

    if (user && user.accountStatus === 'ACTIVE' && user.emailVerifiedAt) {
      return {
        message: 'If the email exists and is unverified, a new link was sent.',
      };
    }

    if (user && !this.isResendAllowed(email)) {
      throw new BadRequestException(
        'Too many verification emails. Try again later.',
      );
    }

    if (user) {
      this.recordResend(email);
      await this.createAndSendToken(user.id, email);
    }

    return {
      message: 'If the email exists and is unverified, a new link was sent.',
    };
  }
}
