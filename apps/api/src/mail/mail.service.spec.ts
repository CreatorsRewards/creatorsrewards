import { Test, TestingModule } from '@nestjs/testing';
import { MailService } from './mail.service';

const mockSendMail = jest.fn();
const mockTransporter = { sendMail: mockSendMail };

jest.mock('nodemailer', () => ({
  createTransport: jest.fn(() => mockTransporter),
}));

describe('MailService', () => {
  let service: MailService;

  beforeEach(async () => {
    jest.clearAllMocks();
    process.env.SMTP_HOST = 'smtp.example.com';
    process.env.SMTP_PORT = '587';
    process.env.SMTP_USER = 'user';
    process.env.SMTP_PASS = 'pass';
    process.env.FRONTEND_URL = 'http://localhost:3000';
    process.env.MAIL_FROM = 'noreply@example.com';

    const module: TestingModule = await Test.createTestingModule({
      providers: [MailService],
    }).compile();

    service = module.get<MailService>(MailService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('sendVerificationEmail', () => {
    it('sends a verification link with the token', async () => {
      mockSendMail.mockResolvedValue({ messageId: 'abc' });

      await service.sendVerificationEmail({
        to: 'ada@test.com',
        name: 'Ada',
        token: 'verification-token-123',
      });

      expect(mockSendMail).toHaveBeenCalledTimes(1);
      const calls = mockSendMail.mock.calls as Array<
        [
          {
            from: string;
            to: string;
            subject: string;
            text: string;
            html: string;
          },
        ]
      >;
      const mail = calls[0][0];
      expect(mail.from).toBe('noreply@example.com');
      expect(mail.to).toBe('ada@test.com');
      expect(mail.subject).toBe('Verify your email address');
      expect(mail.text).toContain('Verify your email');
      expect(mail.text).toContain(
        'http://localhost:3000/api/auth/verify-email?token=verification-token-123',
      );
      expect(mail.html).toContain(
        'http://localhost:3000/api/auth/verify-email?token=verification-token-123',
      );
    });
  });
});
