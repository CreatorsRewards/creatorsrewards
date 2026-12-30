import { MailService } from './mail.service';
import { EmailService } from './email.service';
import type { SendEmailInput } from './email.service';

const mockSendEmail = jest
  .fn<Promise<boolean>, [input: SendEmailInput]>()
  .mockResolvedValue(true);

const mockEmailService: Partial<EmailService> & {
  sendEmail: typeof mockSendEmail;
} = {
  sendEmail: mockSendEmail,
};

describe('MailService', () => {
  let service: MailService;

  beforeEach(() => {
    jest.clearAllMocks();
    mockSendEmail.mockResolvedValue(true);
    service = new MailService(mockEmailService as unknown as EmailService);
  });

  describe('sendVerificationEmail', () => {
    it('delegates to EmailService with verify-email template', async () => {
      await service.sendVerificationEmail({
        to: 'ada@test.com',
        name: 'Ada',
        token: 'verify-token-123',
      });

      expect(mockEmailService.sendEmail).toHaveBeenCalledTimes(1);
      const [input] = mockSendEmail.mock.calls[0];
      expect(input.templateId).toBe('verify-email');
      expect(input.to).toBe('ada@test.com');
      expect(input.variables).toMatchObject({
        name: 'Ada',
        token: 'verify-token-123',
      });
      expect(input.variables.verifyUrl).toBe(
        'http://localhost:3000/api/auth/verify-email?token=verify-token-123',
      );
    });
  });

  describe('sendWelcomeCredentials', () => {
    it('delegates to EmailService with welcome-credentials template', async () => {
      const expiresAt = new Date('2025-01-15');

      await service.sendWelcomeCredentials({
        to: 'ada@test.com',
        name: 'Ada',
        tempPassword: 'temp123',
        expiresAt,
      });

      expect(mockEmailService.sendEmail).toHaveBeenCalledTimes(1);
      const [input] = mockSendEmail.mock.calls[0];
      expect(input.templateId).toBe('welcome-credentials');
      expect(input.to).toBe('ada@test.com');
      expect(input.variables).toMatchObject({
        name: 'Ada',
        tempPassword: 'temp123',
        loginUrl: 'http://localhost:3000/login',
      });
    });
  });
});
