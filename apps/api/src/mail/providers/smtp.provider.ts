import { Injectable, Logger } from '@nestjs/common';
import * as nodemailer from 'nodemailer';
import type { Transporter } from 'nodemailer';
import { EmailProviderError } from './email-provider.interface';
import type { EmailProvider, SendMailInput } from './email-provider.interface';

/**
 * Sends email via nodemailer SMTP.
 *
 * Kept as the fallback provider because it works without ZeptoMail credits,
 * but is blocked on Render's free tier (outbound SMTP ports 25/465/587).
 */
@Injectable()
export class SmtpProvider implements EmailProvider {
  readonly name = 'smtp';
  private readonly logger = new Logger(SmtpProvider.name);
  private transporter: Transporter | null = null;

  get isConfigured(): boolean {
    return (
      Boolean(process.env.SMTP_HOST) &&
      Boolean(process.env.SMTP_USER) &&
      Boolean(process.env.SMTP_PASS)
    );
  }

  private getTransporter(): Transporter {
    if (this.transporter) return this.transporter;

    const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS } = process.env;
    if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS) {
      throw new EmailProviderError(
        this.name,
        'SMTP is not configured. Set SMTP_HOST, SMTP_USER and SMTP_PASS.',
        false,
      );
    }

    const port = Number(SMTP_PORT ?? 587);
    this.transporter = nodemailer.createTransport({
      host: SMTP_HOST,
      port,
      secure: port === 465, // 465 = implicit TLS, 587 = STARTTLS
      auth: { user: SMTP_USER, pass: SMTP_PASS },
    });
    return this.transporter;
  }

  async send(input: SendMailInput): Promise<void> {
    const from = process.env.MAIL_FROM ?? process.env.SMTP_USER;
    try {
      await this.getTransporter().sendMail({
        from,
        to: input.to,
        subject: input.subject,
        text: input.text,
        html: input.html,
      });
    } catch (err) {
      if (err instanceof EmailProviderError) {
        throw err;
      }
      // SMTP errors are typically transport-level (connection refused,
      // timeout, reset) and retryable.
      this.logger.error(
        `SMTP transport error for ${input.to}: ${(err as Error).message}`,
      );
      throw new EmailProviderError(
        this.name,
        `SMTP transport error: ${(err as Error).message}`,
        true,
      );
    }
  }
}
