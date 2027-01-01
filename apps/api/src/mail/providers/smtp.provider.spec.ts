import { SmtpProvider } from './smtp.provider';
import { createTransport } from 'nodemailer';

const mockSendMail = jest.fn<
  Promise<{ messageId: string }>,
  [{ from: string; to: string; subject: string; text: string; html: string }]
>();

jest.mock('nodemailer', () => ({
  createTransport: jest.fn(() => ({ sendMail: mockSendMail })),
}));

describe('SmtpProvider', () => {
  let provider: SmtpProvider;

  beforeEach(() => {
    jest.clearAllMocks();
    process.env.SMTP_HOST = 'smtp.example.com';
    process.env.SMTP_PORT = '587';
    process.env.SMTP_USER = 'smtp-user';
    process.env.SMTP_PASS = 'smtp-pass';
    delete process.env.MAIL_FROM;

    provider = new SmtpProvider();
  });

  afterEach(() => {
    delete process.env.SMTP_HOST;
    delete process.env.SMTP_PORT;
    delete process.env.SMTP_USER;
    delete process.env.SMTP_PASS;
    delete process.env.MAIL_FROM;
  });

  it('isConfigured is true when env vars are set', () => {
    expect(provider.isConfigured).toBe(true);
    expect(provider.name).toBe('smtp');
  });

  it('isConfigured is false when env vars are missing', () => {
    delete process.env.SMTP_HOST;
    delete process.env.SMTP_USER;
    delete process.env.SMTP_PASS;
    provider = new SmtpProvider();
    expect(provider.isConfigured).toBe(false);
  });

  it('sends via nodemailer with correct args', async () => {
    mockSendMail.mockResolvedValue({ messageId: 'abc-123' });

    await provider.send({
      to: 'ada@test.com',
      subject: 'Test Subject',
      text: 'Hello Ada',
      html: '<p>Hello Ada</p>',
    });

    expect(mockSendMail).toHaveBeenCalledTimes(1);
    const mail = mockSendMail.mock.calls[0][0];
    expect(mail.from).toBe('smtp-user');
    expect(mail.to).toBe('ada@test.com');
    expect(mail.subject).toBe('Test Subject');
    expect(mail.text).toBe('Hello Ada');
    expect(mail.html).toBe('<p>Hello Ada</p>');
  });

  it('uses MAIL_FROM as from address when set', async () => {
    process.env.MAIL_FROM = 'custom@example.com';
    mockSendMail.mockResolvedValue({ messageId: 'abc' });

    provider = new SmtpProvider();
    await provider.send({
      to: 'ada@test.com',
      subject: 'Test',
      text: 'text',
      html: '<p>text</p>',
    });

    const mail = mockSendMail.mock.calls[0][0];
    expect(mail.from).toBe('custom@example.com');
  });

  it('throws EmailProviderError with retryable=true on transport error', async () => {
    mockSendMail.mockRejectedValue(new Error('connection refused'));

    await expect(
      provider.send({
        to: 'ada@test.com',
        subject: 'Test',
        text: 'text',
        html: '<p>text</p>',
      }),
    ).rejects.toMatchObject({
      name: 'EmailProviderError',
      provider: 'smtp',
      retryable: true,
    });
  });

  it('uses createTransport from nodemailer', async () => {
    mockSendMail.mockResolvedValue({ messageId: 'abc-123' });

    await provider.send({
      to: 'ada@test.com',
      subject: 'Test',
      text: 'text',
      html: '<p>text</p>',
    });

    expect(createTransport).toHaveBeenCalledTimes(1);
    const [opts] = (createTransport as jest.Mock).mock.calls[0] as [
      {
        host: string;
        port: number;
        secure: boolean;
        auth: { user: string; pass: string };
      },
    ];
    expect(opts.host).toBe('smtp.example.com');
    expect(opts.port).toBe(587);
    expect(opts.secure).toBe(false);
    expect(opts.auth.user).toBe('smtp-user');
    expect(opts.auth.pass).toBe('smtp-pass');
  });

  it('uses secure=true for port 465', async () => {
    process.env.SMTP_PORT = '465';
    provider = new SmtpProvider();
    mockSendMail.mockResolvedValue({ messageId: 'abc' });

    await provider.send({
      to: 'ada@test.com',
      subject: 'Test',
      text: 'text',
      html: '<p>text</p>',
    });

    expect(createTransport).toHaveBeenCalledTimes(1);
    const [opts] = (createTransport as jest.Mock).mock.calls[0] as [
      {
        host: string;
        port: number;
        secure: boolean;
        auth: { user: string; pass: string };
      },
    ];
    expect(opts.secure).toBe(true);
  });
});
