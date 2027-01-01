import { Injectable, Logger } from '@nestjs/common';
import type { SendMailInput } from './providers/email-provider.interface';
import { EmailSender } from './email-sender';
import { EmailIdempotency } from './email-idempotency';
import { EmailTemplateRegistry, TemplateId } from './email-templates';

export interface SendEmailInput {
  templateId: TemplateId;
  to: string;
  variables: Record<string, unknown>;
}

/**
 * Application-level email service. All features call `sendEmail()` to send
 * transactional email. It renders the template, computes the idempotency key,
 * and delegates to EmailSender (ZeptoMail primary, SMTP fallback).
 */
@Injectable()
export class EmailService {
  private readonly logger = new Logger(EmailService.name);

  constructor(
    private readonly sender: EmailSender,
    private readonly idempotency: EmailIdempotency,
  ) {}

  /**
   * Sends a templated transactional email.
   *
   * @returns true if the email was sent, false if it was skipped as a
   *   duplicate within the idempotency TTL window.
   * @throws Error if the templateId is unknown or all providers fail.
   */
  async sendEmail(input: SendEmailInput): Promise<boolean> {
    const template = EmailTemplateRegistry[input.templateId];
    if (!template) {
      throw new Error(`Unknown email template: ${input.templateId}`);
    }

    const mailInput: SendMailInput = {
      to: input.to,
      subject: template.subject(input.variables),
      text: template.text({ ...input.variables, to: input.to }),
      html: template.html({ ...input.variables, to: input.to }),
    };

    const key = this.idempotency.keyFor(
      input.to,
      input.templateId,
      input.variables,
    );
    const sent = await this.sender.send(mailInput, key);

    if (sent) {
      this.logger.log(
        `Email sent: template=${input.templateId} to=${input.to} key=${key.slice(0, 8)}...`,
      );
    } else {
      this.logger.log(
        `Email skipped (duplicate): template=${input.templateId} to=${input.to} key=${key.slice(0, 8)}...`,
      );
    }

    return sent;
  }

  /** Returns the number of dedup keys currently tracked (for debugging/metrics). */
  getIdempotencySize(): number {
    return this.idempotency.size();
  }

  /** Returns the ordered list of provider names (for debugging). */
  getProviderNames(): string[] {
    return this.sender.getProviderNames();
  }
}
