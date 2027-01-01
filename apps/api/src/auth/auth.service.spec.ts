import { Test, TestingModule } from '@nestjs/testing';
import { BadRequestException, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { PrismaService } from 'src/prisma.service';
import { EmailVerificationService } from './services/email-verification.service';
import { EmailService } from 'src/mail/email.service';
import { AuthService } from './services/auth.service';
import { LoginDto, RegisterDto } from './dto/local-auth.dto';

jest.mock('src/prisma.service', () => ({
  PrismaService: jest.fn(),
}));

jest.mock('bcrypt', () => ({
  hash: jest.fn().mockResolvedValue('hashed-password'),
  compare: jest.fn().mockResolvedValue(true),
}));

const mockPrismaService = {
  user: {
    findUnique: jest.fn(),
    create: jest.fn(),
  },
  passwordResetToken: {
    updateMany: jest.fn(),
    create: jest.fn(),
    findUnique: jest.fn(),
    update: jest.fn(),
  },
};

const mockJwtService = {
  sign: jest.fn().mockReturnValue('mock-token'),
  signAsync: jest.fn().mockResolvedValue('mock-token'),
};

const mockEmailVerification = {
  createAndSendToken: jest.fn().mockResolvedValue('mock-verification-token'),
};

const mockEmailService = {
  sendEmail: jest.fn().mockResolvedValue(true),
};

describe('AuthService', () => {
  let service: AuthService;

  beforeEach(async () => {
    jest.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        {
          provide: PrismaService,
          useValue: mockPrismaService as unknown as PrismaService,
        },
        {
          provide: JwtService,
          useValue: mockJwtService as unknown as JwtService,
        },
        {
          provide: EmailVerificationService,
          useValue:
            mockEmailVerification as unknown as EmailVerificationService,
        },
        {
          provide: EmailService,
          useValue: mockEmailService as unknown as EmailService,
        },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
  });

  describe('login', () => {
    const dto: LoginDto = { email: 'ada@b.com', password: 'password123' };

    const verifiedUser = {
      id: 'u1',
      email: 'ada@b.com',
      passwordHash: 'hashed-password',
      role: 'UGC_CREATOR' as const,
      mustChangePassword: false,
      accountStatus: 'ACTIVE' as const,
      emailVerifiedAt: new Date(),
    };

    it('should return token, role and mustChangePassword for valid credentials', async () => {
      mockPrismaService.user.findUnique.mockResolvedValue(verifiedUser);

      (bcrypt.compare as unknown as jest.Mock).mockResolvedValue(true);

      const result = await service.login(dto);

      expect(mockPrismaService.user.findUnique).toHaveBeenCalledWith({
        where: { email: 'ada@b.com' },
      });

      expect(bcrypt.compare).toHaveBeenCalledWith(
        'password123',
        'hashed-password',
      );
      expect(result).toEqual({
        accessToken: 'mock-token',
        role: 'UGC_CREATOR',
        mustChangePassword: false,
      });
    });

    it('should throw UnauthorizedException when user does not exist', async () => {
      mockPrismaService.user.findUnique.mockResolvedValue(null);

      let error: unknown;
      try {
        await service.login(dto);
      } catch (e) {
        error = e;
      }
      expect(error).toBeInstanceOf(UnauthorizedException);
    });

    it('should throw UnauthorizedException for OAuth-only user (no passwordHash)', async () => {
      mockPrismaService.user.findUnique.mockResolvedValue({
        id: 'u1',
        email: 'ada@b.com',
        passwordHash: null,
        role: 'UGC_CREATOR',
        mustChangePassword: false,
      });

      let error: unknown;
      try {
        await service.login(dto);
      } catch (e) {
        error = e;
      }
      expect(error).toBeInstanceOf(UnauthorizedException);
    });

    it('should throw UnauthorizedException for wrong password', async () => {
      mockPrismaService.user.findUnique.mockResolvedValue(verifiedUser);

      (bcrypt.compare as unknown as jest.Mock).mockResolvedValue(false);

      let error: unknown;
      try {
        await service.login(dto);
      } catch (e) {
        error = e;
      }
      expect(error).toBeInstanceOf(UnauthorizedException);
    });

    it('should throw UnauthorizedException when email is not verified', async () => {
      mockPrismaService.user.findUnique.mockResolvedValue({
        ...verifiedUser,
        accountStatus: 'PENDING_VERIFICATION' as const,
        emailVerifiedAt: null,
      });

      (bcrypt.compare as unknown as jest.Mock).mockResolvedValue(true);

      let error: unknown;
      try {
        await service.login(dto);
      } catch (e) {
        error = e;
      }
      expect(error).toBeInstanceOf(UnauthorizedException);
    });
  });

  describe('register', () => {
    const dto: RegisterDto = {
      email: 'new@b.com',
      password: 'password123',
      fullName: 'New User',
      role: 'UGC_CREATOR',
    };

    it('should create a pending user and send a verification email (no token)', async () => {
      mockPrismaService.user.findUnique.mockResolvedValue(null);
      mockPrismaService.user.create.mockResolvedValue({
        id: 'u2',
        email: 'new@b.com',
        fullName: 'New User',
        role: 'UGC_CREATOR',
        accountStatus: 'PENDING_VERIFICATION',
      });

      (bcrypt.hash as unknown as jest.Mock).mockResolvedValue(
        'hashed-password',
      );

      const result = await service.register(dto);

      expect(mockPrismaService.user.findUnique).toHaveBeenCalledWith({
        where: { email: 'new@b.com' },
      });

      expect(bcrypt.hash).toHaveBeenCalledWith('password123', 10);
      expect(mockPrismaService.user.create).toHaveBeenCalledWith({
        data: {
          email: 'new@b.com',
          passwordHash: 'hashed-password',
          fullName: 'New User',
          authProvider: 'local',
          authProviderId: null,
          role: 'UGC_CREATOR',
          accountStatus: 'PENDING_VERIFICATION',
        },
        omit: { passwordHash: true },
      });
      expect(mockEmailVerification.createAndSendToken).toHaveBeenCalledWith(
        'u2',
        'new@b.com',
      );
      expect(result).toEqual({
        message:
          'Account created. Check your email to verify before signing in.',
      });
    });

    it('should throw BadRequestException when email already exists', async () => {
      mockPrismaService.user.findUnique.mockResolvedValue({
        id: 'u1',
        email: 'new@b.com',
      });

      let error: unknown;
      try {
        await service.register(dto);
      } catch (e) {
        error = e;
      }
      expect(error).toBeInstanceOf(BadRequestException);
    });
  });

  describe('verifyResetToken', () => {
    it('should return valid: true for a valid unused unexpired token', async () => {
      mockPrismaService.passwordResetToken.findUnique.mockResolvedValue({
        id: 'rt1',
        userId: 'u1',
        tokenHash: 'hash',
        expiresAt: new Date(Date.now() + 60 * 60 * 1000),
        used: false,
        revoked: false,
        user: { id: 'u1', passwordHash: 'hashed' },
      });

      const result = await service.verifyResetToken('valid-token');

      expect(result).toEqual({ valid: true });
    });

    it('should return valid: false for a used token', async () => {
      mockPrismaService.passwordResetToken.findUnique.mockResolvedValue({
        id: 'rt1',
        userId: 'u1',
        tokenHash: 'hash',
        expiresAt: new Date(Date.now() + 60 * 60 * 1000),
        used: true,
        revoked: false,
        user: { id: 'u1', passwordHash: 'hashed' },
      });

      const result = await service.verifyResetToken('used-token');

      expect(result.valid).toBe(false);
    });

    it('should return valid: false for an expired token', async () => {
      mockPrismaService.passwordResetToken.findUnique.mockResolvedValue({
        id: 'rt1',
        userId: 'u1',
        tokenHash: 'hash',
        expiresAt: new Date(Date.now() - 1000),
        used: false,
        revoked: false,
        user: { id: 'u1', passwordHash: 'hashed' },
      });

      const result = await service.verifyResetToken('expired-token');

      expect(result.valid).toBe(false);
    });

    it('should return valid: false when token not found', async () => {
      mockPrismaService.passwordResetToken.findUnique.mockResolvedValue(null);

      const result = await service.verifyResetToken('missing-token');

      expect(result.valid).toBe(false);
    });
  });
});
