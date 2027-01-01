import { EmailService } from './email.service';
import { EmailSender } from './email-sender';
import { EmailIdempotency } from './email-idempotency';
import type { SendMailInput } from './providers/email-provider.interface';
import { TemplateId } from './email-templates';

const mockSend = jest.fn<
  Promise<boolean>,
  [input: SendMailInput, dedupKey?: string]
>();

describe('EmailService', () => {
  let service: EmailService;
  let idempotency: EmailIdempotency;

  const mockSender = {
    send: mockSend,
    getProviderNames: jest.fn().mockReturnValue(['zeptomail', 'smtp']),
    getIdempotencySize: jest.fn().mockReturnValue(0),
  } as unknown as EmailSender;

  beforeEach(() => {
    jest.clearAllMocks();
    mockSend.mockResolvedValue(true);
    idempotency = new EmailIdempotency();
    service = new EmailService(mockSender, idempotency);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('sends verify-email template via EmailSender with correct content', async () => {
    await service.sendEmail({
      templateId: 'verify-email',
      to: 'ada@test.com',
      variables: {
        name: 'Ada',
        token: 'verify-123',
        verifyUrl:
          'http://localhost:3000/api/auth/verify-email?token=verify-123',
      },
    });

    expect(mockSend).toHaveBeenCalledTimes(1);
    const [mailInput, dedupKey] = mockSend.mock.calls[0];
    expect(mailInput.to).toBe('ada@test.com');
    expect(mailInput.subject).toBe('Verify your email address');
    expect(mailInput.text).toContain('Verify your email');
    expect(mailInput.text).toContain(
      'http://localhost:3000/api/auth/verify-email?token=verify-123',
    );
    expect(mailInput.html).toContain(
      'http://localhost:3000/api/auth/verify-email?token=verify-123',
    );
    expect(typeof dedupKey).toBe('string');
    expect(dedupKey!.length).toBe(64);
  });

  it('sends password-reset template via EmailSender with correct content', async () => {
    await service.sendEmail({
      templateId: 'password-reset',
      to: 'ada@test.com',
      variables: {
        name: 'Ada',
        resetUrl: 'https://app.example.com/reset?token=xyz',
        expiresIn: '1 hour',
      },
    });

    expect(mockSend).toHaveBeenCalledTimes(1);
    const [mailInput] = mockSend.mock.calls[0];
    expect(mailInput.subject).toBe('Reset your CreatorsRewards password');
    expect(mailInput.text).toContain(
      'Reset your password: https://app.example.com/reset?token=xyz',
    );
    expect(mailInput.text).toContain('expires in 1 hour');
    expect(mailInput.html).toContain('Reset your password');
  });

  it('sends welcome-credentials template via EmailSender with correct content', async () => {
    await service.sendEmail({
      templateId: 'welcome-credentials',
      to: 'ada@test.com',
      variables: {
        name: 'Ada',
        loginUrl: 'https://app.example.com/login',
        tempPassword: 'temp123',
        expiresAt: 'January 1, 2025',
      },
    });

    expect(mockSend).toHaveBeenCalledTimes(1);
    const [mailInput] = mockSend.mock.calls[0];
    expect(mailInput.subject).toBe('Your CreatorsRewards account is ready');
    expect(mailInput.text).toContain('temp123');
    expect(mailInput.html).toContain('temp123');
    expect(mailInput.html).toContain('https://app.example.com/login');
  });

  it('throws on unknown templateId', async () => {
    await expect(
      service.sendEmail({
        templateId: 'nonexistent-template' as unknown as TemplateId,
        to: 'ada@test.com',
        variables: {},
      }),
    ).rejects.toThrow(/Unknown email template/);
  });

  it('returns false when sender reports duplicate (skipped)', async () => {
    mockSend.mockResolvedValue(false);
    const result = await service.sendEmail({
      templateId: 'verify-email',
      to: 'ada@test.com',
      variables: { name: 'Ada', token: 'abc' },
    });
    expect(result).toBe(false);
  });

  it('propagates errors from sender', async () => {
    mockSend.mockRejectedValue(new Error('All providers failed'));

    await expect(
      service.sendEmail({
        templateId: 'verify-email',
        to: 'ada@test.com',
        variables: { name: 'Ada', token: 'abc' },
      }),
    ).rejects.toThrow('All providers failed');
  });
});
