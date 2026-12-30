import { UnauthorizedException, BadRequestException } from '@nestjs/common';
import * as crypto from 'crypto';
import { PrismaService } from 'src/prisma.service';
import { EmailService } from 'src/mail/email.service';
import { EmailVerificationService } from './email-verification.service';

jest.mock('src/prisma.service', () => ({
  PrismaService: jest.fn(),
}));

function makePrisma() {
  return {
    user: {
      findUnique: jest.fn(),
      update: jest.fn(),
    },
    emailVerificationToken: {
      updateMany: jest.fn(),
      create: jest.fn(),
      findUnique: jest.fn(),
      update: jest.fn(),
    },
    passwordResetToken: {
      updateMany: jest.fn(),
      create: jest.fn(),
      findUnique: jest.fn(),
      update: jest.fn(),
    },
    $transaction: jest.fn(),
  };
}

function makeEmailService() {
  return {
    sendEmail: jest
      .fn<
        Promise<boolean>,
        [{ templateId: string; to: string; variables: Record<string, unknown> }]
      >()
      .mockResolvedValue(true),
  };
}

describe('EmailVerificationService', () => {
  let service: EmailVerificationService;
  let prisma: ReturnType<typeof makePrisma>;
  let email: ReturnType<typeof makeEmailService>;

  beforeEach(() => {
    prisma = makePrisma();
    email = makeEmailService();
    service = new EmailVerificationService(
      prisma as unknown as PrismaService,
      email as unknown as EmailService,
    );
  });

  const baseUser = {
    id: 'user-1',
    email: 'ada@test.com',
    fullName: 'Ada Lovelace',
    accountStatus: 'PENDING_VERIFICATION',
    emailVerifiedAt: null,
  };

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('createAndSendToken', () => {
    it('creates a token, revokes prior tokens, sends mail and returns raw token', async () => {
      prisma.user.findUnique.mockResolvedValue(baseUser);
      prisma.emailVerificationToken.updateMany.mockResolvedValue({ count: 1 });
      prisma.emailVerificationToken.create.mockResolvedValue({ id: 'token-1' });

      const token = await service.createAndSendToken('user-1', 'ada@test.com');

      expect(typeof token).toBe('string');
      expect(token.length).toBe(64); // 32 bytes hex
      expect(prisma.emailVerificationToken.updateMany).toHaveBeenCalledWith({
        where: { userId: 'user-1', used: false, revoked: false },
        data: { revoked: true },
      });
      expect(prisma.emailVerificationToken.create).toHaveBeenCalledTimes(1);
      const [{ data }] = prisma.emailVerificationToken.create.mock.calls[0] as [
        { data: { userId: string; tokenHash: string; expiresAt: Date } },
      ];
      expect(data.userId).toBe('user-1');
      expect(typeof data.tokenHash).toBe('string');
      expect(data.tokenHash.length).toBeGreaterThan(0);
      expect(data.expiresAt).toBeInstanceOf(Date);
      expect(data.expiresAt.getTime()).toBeGreaterThan(Date.now());
      expect(email.sendEmail).toHaveBeenCalledTimes(1);
      const [input] = email.sendEmail.mock.calls[0];
      expect(input.templateId).toBe('verify-email');
      expect(input.to).toBe('ada@test.com');
      expect(input.variables).toMatchObject({
        name: 'Ada Lovelace',
        token,
      });
    });

    it('throws when user not found', async () => {
      prisma.user.findUnique.mockResolvedValue(null);
      await expect(
        service.createAndSendToken('nope', 'ada@test.com'),
      ).rejects.toBeInstanceOf(UnauthorizedException);
    });

    it('throws when email already verified', async () => {
      prisma.user.findUnique.mockResolvedValue({
        ...baseUser,
        accountStatus: 'ACTIVE',
        emailVerifiedAt: new Date(),
      });
      await expect(
        service.createAndSendToken('user-1', 'ada@test.com'),
      ).rejects.toBeInstanceOf(BadRequestException);
    });
  });

  describe('consumeToken', () => {
    const rawToken = 'a'.repeat(64);
    const tokenHash = crypto
      .createHash('sha256')
      .update(rawToken)
      .digest('hex');
    const tokenRecord = {
      id: 'token-1',
      userId: 'user-1',
      tokenHash,
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
      used: false,
      revoked: false,
      user: baseUser,
    };

    it('validates and consumes the token, marking the user verified', async () => {
      prisma.emailVerificationToken.findUnique.mockResolvedValue(tokenRecord);
      prisma.$transaction.mockResolvedValue([{}, baseUser]);

      const user = await service.consumeToken(rawToken);

      expect(user).toEqual(baseUser);
      expect(prisma.emailVerificationToken.update).toHaveBeenCalledWith({
        where: { id: 'token-1' },
        data: { used: true },
      });
      expect(prisma.user.update).toHaveBeenCalledTimes(1);
      const [{ data }] = prisma.user.update.mock.calls[0] as [
        { data: { accountStatus: string; emailVerifiedAt: Date } },
      ];
      expect(data.accountStatus).toBe('ACTIVE');
      expect(data.emailVerifiedAt).toBeInstanceOf(Date);
    });

    it('rejects an unknown token', async () => {
      prisma.emailVerificationToken.findUnique.mockResolvedValue(null);
      await expect(service.consumeToken(rawToken)).rejects.toBeInstanceOf(
        BadRequestException,
      );
    });

    it('rejects a used token', async () => {
      prisma.emailVerificationToken.findUnique.mockResolvedValue({
        ...tokenRecord,
        used: true,
      });
      await expect(service.consumeToken(rawToken)).rejects.toBeInstanceOf(
        BadRequestException,
      );
    });

    it('rejects an expired token', async () => {
      prisma.emailVerificationToken.findUnique.mockResolvedValue({
        ...tokenRecord,
        expiresAt: new Date(Date.now() - 1000),
      });
      await expect(service.consumeToken(rawToken)).rejects.toBeInstanceOf(
        BadRequestException,
      );
    });
  });

  describe('resend', () => {
    it('returns generic message when email does not exist', async () => {
      prisma.user.findUnique.mockResolvedValue(null);
      const result = await service.resend('nope@test.com');
      expect(result.message).toContain('If the email exists');
      expect(email.sendEmail).not.toHaveBeenCalled();
    });

    it('returns generic message when already verified', async () => {
      prisma.user.findUnique.mockResolvedValue({
        ...baseUser,
        accountStatus: 'ACTIVE',
        emailVerifiedAt: new Date(),
      });
      const result = await service.resend('ada@test.com');
      expect(result.message).toContain('If the email exists');
      expect(email.sendEmail).not.toHaveBeenCalled();
    });

    it('sends a new token when under the rate limit', async () => {
      prisma.user.findUnique.mockResolvedValue(baseUser);
      prisma.emailVerificationToken.updateMany.mockResolvedValue({ count: 0 });
      prisma.emailVerificationToken.create.mockResolvedValue({ id: 't' });

      const result = await service.resend('ada@test.com');
      expect(result.message).toContain('If the email exists');
      expect(email.sendEmail).toHaveBeenCalled();
    });

    it('rate limits to 3 resends per hour', async () => {
      prisma.user.findUnique.mockResolvedValue(baseUser);
      prisma.emailVerificationToken.updateMany.mockResolvedValue({ count: 0 });
      prisma.emailVerificationToken.create.mockResolvedValue({ id: 't' });

      await service.resend('ada@test.com');
      await service.resend('ada@test.com');
      await service.resend('ada@test.com');
      await expect(service.resend('ada@test.com')).rejects.toBeInstanceOf(
        BadRequestException,
      );
    });
  });
});
