import { Injectable, Logger } from '@nestjs/common';
import { EmailProviderError } from './email-provider.interface';
import type { EmailProvider, SendMailInput } from './email-provider.interface';

interface ZeptoMailAddress {
  address: string;
  name?: string;
}

interface ZeptoMailRecipient {
  email_address: ZeptoMailAddress;
}

interface ZeptoMailPayload {
  from: ZeptoMailAddress;
  to: ZeptoMailRecipient[];
  subject: string;
  content: string;
  reply_to?: ZeptoMailAddress;
}

/**
 * Sends email via the Zoho ZeptoMail HTTPS API (port 443).
 *
 * Works on Render's free tier where outbound SMTP ports (25/465/587) are
 * blocked but HTTPS is not. Consumes ZeptoMail credits; once credits are
 * exhausted the provider throws and the EmailSender falls back to SMTP.
 */
@Injectable()
export class ZeptoMailProvider implements EmailProvider {
  readonly name = 'zeptomail';
  private readonly logger = new Logger(ZeptoMailProvider.name);

  get isConfigured(): boolean {
    return (
      Boolean(process.env.ZEPTOMAIL_API_KEY) &&
      Boolean(process.env.ZEPTOMAIL_FROM_EMAIL)
    );
  }

  async send(input: SendMailInput): Promise<void> {
    const apiKey = process.env.ZEPTOMAIL_API_KEY;
    const fromEmail = process.env.ZEPTOMAIL_FROM_EMAIL;
    const apiUrl =
      process.env.ZEPTOMAIL_API_URL ?? 'https://api.zeptomail.com/v1.1/email';

    if (!apiKey || !fromEmail) {
      throw new EmailProviderError(
        this.name,
        'ZeptoMail is not configured. Set ZEPTOMAIL_API_KEY and ZEPTOMAIL_FROM_EMAIL.',
        false,
      );
    }

    const payload: ZeptoMailPayload = {
      from: {
        address: fromEmail,
        name: process.env.MAIL_FROM_NAME ?? 'CreatorsRewards',
      },
      to: [
        {
          email_address: {
            address: input.to,
          },
        },
      ],
      subject: input.subject,
      content: input.html,
    };

    try {
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          Authorization: `Zoho-enczapikey ${apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const body = await response.text().catch(() => '');
        // 4xx = config/auth/bad request: don't retry same provider.
        // 5xx = provider overloaded: retryable.
        const retryable = response.status >= 500;
        throw new EmailProviderError(
          this.name,
          `ZeptoMail API failed (${response.status}): ${body}`,
          retryable,
        );
      }
    } catch (err) {
      if (err instanceof EmailProviderError) {
        throw err;
      }
      // Network/transport error: retryable.
      this.logger.error(
        `ZeptoMail transport error for ${input.to}: ${(err as Error).message}`,
      );
      throw new EmailProviderError(
        this.name,
        `ZeptoMail transport error: ${(err as Error).message}`,
        true,
      );
    }
  }
}
