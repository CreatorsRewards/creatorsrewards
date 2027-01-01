import { EmailSender } from './email-sender';
import { EmailIdempotency } from './email-idempotency';
import {
  EmailProvider,
  EmailProviderError,
  SendMailInput,
} from './providers/email-provider.interface';

function makeProvider(
  name: string,
  configured: boolean,
  sendResult: 'ok' | 'retryable' | 'nonretryable',
): { provider: EmailProvider; calls: SendMailInput[] } {
  const calls: SendMailInput[] = [];
  const provider: EmailProvider = {
    name,
    get isConfigured() {
      return configured;
    },
    send(input: SendMailInput): Promise<void> {
      calls.push(input);
      if (sendResult === 'ok') return Promise.resolve();
      if (sendResult === 'retryable') {
        throw new EmailProviderError(name, 'network error', true);
      }
      throw new EmailProviderError(name, 'auth failed', false);
    },
  };
  return { provider, calls };
}

describe('EmailSender', () => {
  const input: SendMailInput = {
    to: 'ada@test.com',
    subject: 'Hello',
    text: 'Hello Ada',
    html: '<p>Hello Ada</p>',
  };

  it('sends via the first configured provider', async () => {
    const idempotency = new EmailIdempotency();
    const { provider: p1, calls: c1 } = makeProvider('zeptomail', true, 'ok');
    const { provider: p2 } = makeProvider('smtp', true, 'ok');

    const sender = new EmailSender([p1, p2], idempotency);
    expect(sender.getProviderNames()).toEqual(['zeptomail', 'smtp']);

    const result = await sender.send(input);
    expect(result).toBe(true);
    expect(c1).toHaveLength(1);
  });

  it('falls back to second provider when first fails with retryable error', async () => {
    const idempotency = new EmailIdempotency();
    const { provider: p1, calls: c1 } = makeProvider(
      'zeptomail',
      true,
      'retryable',
    );
    const { provider: p2, calls: c2 } = makeProvider('smtp', true, 'ok');

    const sender = new EmailSender([p1, p2], idempotency);
    const result = await sender.send(input);
    expect(result).toBe(true);
    // MAX_PROVIDER_RETRIES = 2, so 3 attempts on p1, then p2 succeeds.
    expect(c1).toHaveLength(3);
    expect(c2).toHaveLength(1);
  });

  it('moves to next provider immediately on non-retryable error', async () => {
    const idempotency = new EmailIdempotency();
    const { provider: p1, calls: c1 } = makeProvider(
      'zeptomail',
      true,
      'nonretryable',
    );
    const { provider: p2, calls: c2 } = makeProvider('smtp', true, 'ok');

    const sender = new EmailSender([p1, p2], idempotency);
    const result = await sender.send(input);
    expect(result).toBe(true);
    expect(c1).toHaveLength(1); // no retries on non-retryable
    expect(c2).toHaveLength(1);
  });

  it('skips unconfigured providers', async () => {
    const idempotency = new EmailIdempotency();
    const { provider: p1 } = makeProvider('zeptomail', false, 'ok');
    const { provider: p2, calls: c2 } = makeProvider('smtp', true, 'ok');

    const sender = new EmailSender([p1, p2], idempotency);
    const result = await sender.send(input);
    expect(result).toBe(true);
    expect(c2).toHaveLength(1);
  });

  it('throws EmailSendError when all providers fail', async () => {
    const idempotency = new EmailIdempotency();
    const { provider: p1, calls: c1 } = makeProvider(
      'zeptomail',
      true,
      'retryable',
    );
    const { provider: p2, calls: c2 } = makeProvider('smtp', true, 'retryable');

    const sender = new EmailSender([p1, p2], idempotency);
    await expect(sender.send(input)).rejects.toMatchObject({
      name: 'EmailSendError',
    });

    expect(c1).toHaveLength(3);
    expect(c2).toHaveLength(3);
  });

  it('throws EmailSendError when no providers are configured', async () => {
    const idempotency = new EmailIdempotency();
    const { provider: p1 } = makeProvider('zeptomail', false, 'ok');
    const { provider: p2 } = makeProvider('smtp', false, 'ok');

    const sender = new EmailSender([p1, p2], idempotency);
    await expect(sender.send(input)).rejects.toMatchObject({
      name: 'EmailSendError',
    });
  });

  it('blocks duplicate sends within idempotency window', async () => {
    const idempotency = new EmailIdempotency();
    const { provider: p1, calls: c1 } = makeProvider('zeptomail', true, 'ok');

    const sender = new EmailSender([p1], idempotency);
    const key = idempotency.keyFor(input.to, 'verify-email', { token: 'abc' });

    const result1 = await sender.send(input, key);
    expect(result1).toBe(true);
    expect(c1).toHaveLength(1);

    const result2 = await sender.send(input, key);
    expect(result2).toBe(false);
    expect(c1).toHaveLength(1); // no additional call
  });

  it('uses dedup key derived from to when not provided', async () => {
    const idempotency = new EmailIdempotency();
    const { provider: p1, calls: c1 } = makeProvider('zeptomail', true, 'ok');

    const sender = new EmailSender([p1], idempotency);
    await sender.send(input);
    await sender.send(input); // same to → duplicate, should be blocked
    expect(c1).toHaveLength(1);
  });
});
