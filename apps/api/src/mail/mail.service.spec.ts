import { Test, TestingModule } from '@nestjs/testing';
import { MailService } from './mail.service';
import { createTransport } from 'nodemailer';
import type { Transporter } from 'nodemailer';

type FetchArgs = [input: RequestInfo | URL, init?: RequestInit];
const mockFetch = jest.fn<Promise<Response>, FetchArgs>();
const mockSendMail = jest.fn<
  Promise<{ messageId: string }>,
  [{ to: string }]
>();

jest.mock('nodemailer', () => ({
  createTransport: jest.fn(() => ({ sendMail: mockSendMail })),
}));

const globalWithFetch = globalThis as unknown as {
  fetch: jest.Mock<Promise<Response>, FetchArgs>;
};
globalWithFetch.fetch = mockFetch;

interface ZeptoMailBody {
  from: { address: string; name: string };
  to: Array<{ email_address: { address: string } }>;
  subject: string;
  content: string;
}

describe('MailService', () => {
  let service: MailService;

  beforeEach(async () => {
    jest.clearAllMocks();
    mockFetch.mockResolvedValue({
      ok: true,
      status: 200,
      text: jest.fn().mockResolvedValue(''),
    } as unknown as Response);

    process.env.ZEPTOMAIL_API_KEY = 'zepto-api-key';
    process.env.ZEPTOMAIL_FROM_EMAIL = 'noreply@example.com';
    process.env.FRONTEND_URL = 'http://localhost:3000';
    process.env.MAIL_FROM = 'noreply@example.com';
    // Ensure SMTP is not configured so the ZeptoMail path is exercised.
    delete process.env.SMTP_HOST;
    delete process.env.SMTP_USER;
    delete process.env.SMTP_PASS;

    const module: TestingModule = await Test.createTestingModule({
      providers: [MailService],
    }).compile();

    service = module.get<MailService>(MailService);
  });

  afterEach(() => {
    delete process.env.ZEPTOMAIL_API_KEY;
    delete process.env.ZEPTOMAIL_FROM_EMAIL;
    delete process.env.ZEPTOMAIL_API_URL;
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('sendVerificationEmail', () => {
    it('sends via ZeptoMail HTTPS API with the verification link', async () => {
      await service.sendVerificationEmail({
        to: 'ada@test.com',
        name: 'Ada',
        token: 'verification-token-123',
      });

      expect(mockFetch).toHaveBeenCalledTimes(1);
      const call = mockFetch.mock.calls[0];
      const [url, init] = call;
      expect(url).toBe('https://api.zeptomail.com/v1.1/email');
      expect(init?.method).toBe('POST');

      const initTyped = init as
        | {
            headers: Record<string, string>;
            body: string;
            method: string;
          }
        | undefined;
      expect(initTyped?.headers['Authorization']).toBe(
        'Zoho-enczapikey zepto-api-key',
      );
      expect(initTyped?.headers['Content-Type']).toBe('application/json');

      const body = JSON.parse(initTyped!.body) as ZeptoMailBody;
      expect(body.from.address).toBe('noreply@example.com');
      expect(body.from.name).toBe('CreatorsRewards');
      expect(body.to[0].email_address.address).toBe('ada@test.com');
      expect(body.subject).toBe('Verify your email address');
      expect(body.content).toContain(
        'http://localhost:3000/api/auth/verify-email?token=verification-token-123',
      );
    });

    it('falls back to SMTP when ZeptoMail fails and SMTP is configured', async () => {
      // ZeptoMail throws.
      mockFetch.mockRejectedValue(new Error('ZeptoMail down'));

      // Configure SMTP.
      process.env.SMTP_HOST = 'smtp.example.com';
      process.env.SMTP_PORT = '587';
      process.env.SMTP_USER = 'smtp-user';
      process.env.SMTP_PASS = 'smtp-pass';

      mockSendMail.mockResolvedValue({ messageId: 'abc' });
      (createTransport as jest.Mock).mockReturnValue({
        sendMail: mockSendMail,
      } as unknown as Transporter);

      await service.sendVerificationEmail({
        to: 'ada@test.com',
        name: 'Ada',
        token: 'verification-token-123',
      });

      expect(mockFetch).toHaveBeenCalledTimes(1);
      expect(mockSendMail).toHaveBeenCalledTimes(1);
      const mail = mockSendMail.mock.calls[0][0];
      expect(mail.to).toBe('ada@test.com');
    });

    it('throws when neither ZeptoMail nor SMTP is configured', async () => {
      delete process.env.ZEPTOMAIL_API_KEY;
      delete process.env.ZEPTOMAIL_FROM_EMAIL;

      await expect(
        service.sendVerificationEmail({
          to: 'ada@test.com',
          name: 'Ada',
          token: 'token',
        }),
      ).rejects.toThrow(/Email could not be sent/);
    });
  });
});
