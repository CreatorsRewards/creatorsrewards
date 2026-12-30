export interface SendMailInput {
  to: string;
  subject: string;
  text: string;
  html: string;
}

/**
 * Abstraction over an email delivery provider (ZeptoMail, SMTP, SendGrid, etc.).
 *
 * Providers are responsible only for transporting a fully-rendered email. They
 * validate their own configuration in `isConfigured`, throw descriptive errors
 * when misconfigured or unreachable, and never log tokens, API keys, or
 * passwords.
 */
export interface EmailProvider {
  /** Human-readable provider name used in logs and error messages. */
  readonly name: string;
  /** True when the provider's required env vars are present. */
  readonly isConfigured: boolean;
  /** Sends the email. Throws on transport/provider failure. */
  send(input: SendMailInput): Promise<void>;
}

/**
 * Error thrown by an email provider. Carries a `retryable` flag so the
 * EmailSender knows whether to retry the same provider or move to the next
 * one, and a `provider` name for logging.
 */
export class EmailProviderError extends Error {
  readonly provider: string;
  readonly retryable: boolean;

  constructor(provider: string, message: string, retryable: boolean) {
    super(message);
    this.name = 'EmailProviderError';
    this.provider = provider;
    this.retryable = retryable;
  }
}
