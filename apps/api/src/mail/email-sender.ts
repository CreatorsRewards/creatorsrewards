import { Injectable, Logger } from '@nestjs/common';
import { EmailProviderError } from './providers/email-provider.interface';
import type {
  EmailProvider,
  SendMailInput,
} from './providers/email-provider.interface';
import { EmailIdempotency } from './email-idempotency';

const DEFAULT_PROVIDER_ORDER = 'zeptomail,smtp';
const MAX_PROVIDER_RETRIES = 2;
const RETRY_DELAY_MS = 500;

/**
 * Aggregated error thrown when every configured provider fails to send an
 * email. Carries the per-provider failures for debugging.
 */
export class EmailSendError extends Error {
  readonly failures: Array<{ provider: string; message: string }>;

  constructor(failures: Array<{ provider: string; message: string }>) {
    const details = failures
      .map((f) => `${f.provider}: ${f.message}`)
      .join('; ');
    super(`Email could not be sent. All providers failed: ${details}`);
    this.name = 'EmailSendError';
    this.failures = failures;
  }
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Parses the EMAIL_PROVIDER_ORDER env var into an ordered list of provider
 * names. Unknown names are ignored. Defaults to 'zeptomail,smtp'.
 */
function parseProviderOrder(): string[] {
  const raw = process.env.EMAIL_PROVIDER_ORDER ?? DEFAULT_PROVIDER_ORDER;
  return raw
    .split(',')
    .map((name) => name.trim().toLowerCase())
    .filter((name, idx, arr) => name.length > 0 && arr.indexOf(name) === idx);
}

/**
 * Orchestrates email delivery across multiple providers with:
 *
 * - Configurable provider order (EMAIL_PROVIDER_ORDER env var)
 * - Per-provider retry on retryable (network/5xx) errors
 * - Immediate fallback to next provider on non-retryable (4xx/auth) errors
 * - Idempotency dedup to avoid duplicate sends
 * - Aggregated error when all providers fail
 */
@Injectable()
export class EmailSender {
  private readonly logger = new Logger(EmailSender.name);
  private readonly idempotency: EmailIdempotency;

  constructor(providers: EmailProvider[], idempotency?: EmailIdempotency) {
    this.idempotency = idempotency ?? new EmailIdempotency();

    // Build a name → provider map, then order per EMAIL_PROVIDER_ORDER.
    const byName = new Map<string, EmailProvider>();
    for (const provider of providers) {
      byName.set(provider.name, provider);
    }

    const order = parseProviderOrder();
    this.providers = order
      .map((name) => byName.get(name))
      .filter((p): p is EmailProvider => p !== undefined);
  }

  private readonly providers: EmailProvider[];

  /**
   * Sends an email through the ordered provider list with retry and fallback.
   *
   * Returns true if sent successfully. Throws EmailSendError if every
   * configured provider fails. Returns early (no throw) if the email is a
   * duplicate within the idempotency TTL window.
   */
  async send(input: SendMailInput, dedupKey?: string): Promise<boolean> {
    const key = dedupKey ?? input.to;

    // Idempotency: skip if already sent within the TTL window.
    if (this.idempotency.isDuplicate(key)) {
      this.logger.log(
        `Skipping duplicate email to ${input.to} (${key.slice(0, 8)}...)`,
      );
      return false;
    }

    const failures: Array<{ provider: string; message: string }> = [];

    for (const provider of this.providers) {
      if (!provider.isConfigured) {
        this.logger.log(`Skipping unconfigured provider: ${provider.name}`);
        continue;
      }

      let lastError: Error | undefined;
      for (let attempt = 0; attempt <= MAX_PROVIDER_RETRIES; attempt++) {
        try {
          await provider.send(input);
          // Success: record the dedup key and return.
          this.idempotency.recordAndCheck(key);
          this.logger.log(
            `Sent "${input.subject}" to ${input.to} via ${provider.name}`,
          );
          return true;
        } catch (err) {
          lastError = err as Error;

          if (err instanceof EmailProviderError && !err.retryable) {
            // Non-retryable (4xx/auth/config): don't retry this provider.
            failures.push({ provider: provider.name, message: err.message });
            this.logger.error(
              `Provider ${provider.name} rejected email to ${input.to}: ${err.message}`,
            );
            break;
          }

          // Retryable: log and retry if attempts remain.
          this.logger.warn(
            `Provider ${provider.name} attempt ${attempt + 1}/${MAX_PROVIDER_RETRIES + 1} failed for ${input.to}: ${(err as Error).message}`,
          );
          if (attempt < MAX_PROVIDER_RETRIES) {
            await sleep(RETRY_DELAY_MS);
          }
        }
      }

      if (lastError) {
        failures.push({
          provider: provider.name,
          message: lastError.message,
        });
      }
    }

    // All providers exhausted.
    throw new EmailSendError(failures);
  }

  /** Returns the ordered list of provider instances (for testing/debugging). */
  getProviderNames(): string[] {
    return this.providers.map((p) => p.name);
  }

  /** Returns the number of dedup keys currently tracked. */
  getIdempotencySize(): number {
    return this.idempotency.size();
  }
}
