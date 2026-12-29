import { Test, TestingModule } from '@nestjs/testing';
import { UnauthorizedException } from '@nestjs/common';
import type { Response } from 'express';
import { AuthController } from './auth.controller';
import { AuthService } from './services/auth.service';
import { OAuthService } from './services/oauth.service';
import { EmailVerificationService } from './services/email-verification.service';
import { LoginDto, RegisterDto } from './dto/local-auth.dto';

jest.mock('src/prisma.service', () => ({
  PrismaService: jest.fn(),
}));

const mockAuthService = {
  register: jest.fn(),
  login: jest.fn(),
};

const mockOAuthService = {
  getAuthorizationUrl: jest.fn(),
  handleCallback: jest.fn(),
};

const mockEmailVerification = {
  resend: jest.fn(),
};

const mockResponse = {
  cookie: jest.fn(),
  redirect: jest.fn(),
};

describe('AuthController', () => {
  let controller: AuthController;

  beforeEach(async () => {
    jest.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AuthController],
      providers: [
        {
          provide: AuthService,
          useValue: mockAuthService as unknown as AuthService,
        },
        {
          provide: OAuthService,
          useValue: mockOAuthService as unknown as OAuthService,
        },
        {
          provide: EmailVerificationService,
          useValue:
            mockEmailVerification as unknown as EmailVerificationService,
        },
      ],
    }).compile();

    controller = module.get<AuthController>(AuthController);
  });

  describe('register', () => {
    const dto: RegisterDto = {
      email: 'new@b.com',
      password: 'password123',
      fullName: 'New User',
      role: 'UGC_CREATOR',
    };

    it('should register, set cookie and return success message', async () => {
      mockAuthService.register.mockResolvedValue({ accessToken: 'mock-token' });

      const result = await controller.register(
        dto,
        mockResponse as unknown as Response,
      );

      expect(mockAuthService.register).toHaveBeenCalledWith(dto);

      expect(mockResponse.cookie).toHaveBeenCalledWith(
        'access_token',
        'mock-token',
        expect.any(Object),
      );
      expect(result).toEqual({ message: 'Registered successfully' });
    });
  });

  describe('signIn', () => {
    const dto: LoginDto = { email: 'ada@b.com', password: 'password123' };

    it('should sign in, set cookie and return token info', async () => {
      mockAuthService.login.mockResolvedValue({
        accessToken: 'mock-token',
        role: 'UGC_CREATOR',
        mustChangePassword: false,
      });

      const result = await controller.signIn(
        dto,
        mockResponse as unknown as Response,
      );

      expect(mockAuthService.login).toHaveBeenCalledWith(dto);

      expect(mockResponse.cookie).toHaveBeenCalledWith(
        'access_token',
        'mock-token',
        expect.any(Object),
      );
      expect(result).toEqual({
        message: 'Signed in successfully',
        role: 'UGC_CREATOR',
        mustChangePassword: false,
      });
    });

    it('should throw UnauthorizedException when login fails', async () => {
      mockAuthService.login.mockRejectedValue(
        new UnauthorizedException('Invalid email or password.'),
      );

      let error: unknown;
      try {
        await controller.signIn(dto, mockResponse as unknown as Response);
      } catch (e) {
        error = e;
      }
      expect(error).toBeInstanceOf(UnauthorizedException);
    });
  });
});
