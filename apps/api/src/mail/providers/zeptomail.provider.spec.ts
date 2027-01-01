import { ZeptoMailProvider } from './zeptomail.provider';

type FetchArgs = [input: RequestInfo | URL, init?: RequestInit];
const mockFetch = jest.fn<Promise<Response>, FetchArgs>();

(
  globalThis as unknown as { fetch: jest.Mock<Promise<Response>, FetchArgs> }
).fetch = mockFetch;

describe('ZeptoMailProvider', () => {
  let provider: ZeptoMailProvider;

  beforeEach(() => {
    jest.clearAllMocks();
    process.env.ZEPTOMAIL_API_KEY = 'test-api-key';
    process.env.ZEPTOMAIL_FROM_EMAIL = 'noreply@example.com';
    delete process.env.ZEPTOMAIL_API_URL;

    provider = new ZeptoMailProvider();
  });

  afterEach(() => {
    delete process.env.ZEPTOMAIL_API_KEY;
    delete process.env.ZEPTOMAIL_FROM_EMAIL;
    delete process.env.ZEPTOMAIL_API_URL;
  });

  it('isConfigured is true when env vars are set', () => {
    expect(provider.isConfigured).toBe(true);
    expect(provider.name).toBe('zeptomail');
  });

  it('isConfigured is false when env vars are missing', () => {
    delete process.env.ZEPTOMAIL_API_KEY;
    delete process.env.ZEPTOMAIL_FROM_EMAIL;
    provider = new ZeptoMailProvider();
    expect(provider.isConfigured).toBe(false);
  });

  it('sends via ZeptoMail API with correct payload and headers', async () => {
    mockFetch.mockResolvedValue({
      ok: true,
      status: 200,
      text: jest.fn().mockResolvedValue(''),
    } as unknown as Response);

    await provider.send({
      to: 'ada@test.com',
      subject: 'Verify your email',
      text: 'Verify your email: http://example.com/verify?token=abc',
      html: '<p>Verify your email</p>',
    });

    expect(mockFetch).toHaveBeenCalledTimes(1);
    const [url, init] = mockFetch.mock.calls[0] as [
      string,
      { headers: Record<string, string>; body: string; method: string },
    ];
    expect(url).toBe('https://api.zeptomail.com/v1.1/email');
    expect(init.method).toBe('POST');
    expect(init.headers['Authorization']).toBe('Zoho-enczapikey test-api-key');
    expect(init.headers['Content-Type']).toBe('application/json');

    const body = JSON.parse(init.body) as {
      from: { address: string; name: string };
      to: Array<{ email_address: { address: string } }>;
      subject: string;
      content: string;
    };
    expect(body.from.address).toBe('noreply@example.com');
    expect(body.from.name).toBe('CreatorsRewards');
    expect(body.to[0].email_address.address).toBe('ada@test.com');
    expect(body.subject).toBe('Verify your email');
    expect(body.content).toBe('<p>Verify your email</p>');
  });

  it('throws non-retryable ErrorProviderError on 4xx response', async () => {
    mockFetch.mockResolvedValue({
      ok: false,
      status: 401,
      text: jest.fn().mockResolvedValue('Unauthorized'),
    } as unknown as Response);

    await expect(
      provider.send({
        to: 'ada@test.com',
        subject: 'Test',
        text: 'text',
        html: '<p>text</p>',
      }),
    ).rejects.toMatchObject({
      name: 'EmailProviderError',
      provider: 'zeptomail',
      retryable: false,
    });
  });

  it('throws retryable ErrorProviderError on 5xx response', async () => {
    mockFetch.mockResolvedValue({
      ok: false,
      status: 500,
      text: jest.fn().mockResolvedValue('Internal Server Error'),
    } as unknown as Response);

    await expect(
      provider.send({
        to: 'ada@test.com',
        subject: 'Test',
        text: 'text',
        html: '<p>text</p>',
      }),
    ).rejects.toMatchObject({
      name: 'EmailProviderError',
      provider: 'zeptomail',
      retryable: true,
    });
  });

  it('throws retryable ErrorProviderError on network error', async () => {
    mockFetch.mockRejectedValue(new TypeError('fetch failed'));

    await expect(
      provider.send({
        to: 'ada@test.com',
        subject: 'Test',
        text: 'text',
        html: '<p>text</p>',
      }),
    ).rejects.toMatchObject({
      name: 'EmailProviderError',
      provider: 'zeptomail',
      retryable: true,
    });
  });

  it('uses custom ZEPTOMAIL_API_URL when set', async () => {
    process.env.ZEPTOMAIL_API_URL = 'https://custom.zeptomail.com/api/email';
    mockFetch.mockResolvedValue({
      ok: true,
      status: 200,
      text: jest.fn().mockResolvedValue(''),
    } as unknown as Response);

    provider = new ZeptoMailProvider();
    await provider.send({
      to: 'ada@test.com',
      subject: 'Test',
      text: 'text',
      html: '<p>text</p>',
    });

    const [url] = mockFetch.mock.calls[0];
    expect(url).toBe('https://custom.zeptomail.com/api/email');
  });
});
