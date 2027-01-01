import { Injectable, Logger } from '@nestjs/common';
import { EmailService } from './email.service';

export interface WelcomeCredentialsInput {
  to: string;
  name?: string | null;
  tempPassword: string;
  /** When the temporary password stops working, shown in the email */
  expiresAt?: Date | null;
}

export interface VerifyEmailInput {
  to: string;
  name?: string | null;
  /** Raw verification token (only used to build the link, never logged) */
  token: string;
}

@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);

  constructor(private readonly emailService: EmailService) {}

  /**
   * Sends a welcome-credentials email (temp password). Delegates to
   * EmailService which renders the template and sends via the configured
   * provider (ZeptoMail primary, SMTP fallback).
   */
  async sendWelcomeCredentials(input: WelcomeCredentialsInput): Promise<void> {
    const appUrl = (process.env.APP_URL ?? 'http://localhost:3000').replace(
      /\/$/,
      '',
    );
    const loginUrl = `${appUrl}/login`;

    await this.emailService.sendEmail({
      templateId: 'welcome-credentials',
      to: input.to,
      variables: {
        name: input.name ?? undefined,
        loginUrl,
        tempPassword: input.tempPassword,
        expiresAt: input.expiresAt
          ? new Date(input.expiresAt).toLocaleDateString('en-GB', {
              day: 'numeric',
              month: 'long',
              year: 'numeric',
            })
          : '',
      },
    });
  }

  /**
   * Sends an email-verification email. Delegates to EmailService which renders
   * the template and sends via the configured provider (ZeptoMail primary,
   * SMTP fallback).
   */
  async sendVerificationEmail(input: VerifyEmailInput): Promise<void> {
    const appUrl = (
      process.env.FRONTEND_URL ?? 'http://localhost:3000'
    ).replace(/\/$/, '');
    const verifyUrl = `${appUrl}/api/auth/verify-email?token=${input.token}`;

    await this.emailService.sendEmail({
      templateId: 'verify-email',
      to: input.to,
      variables: {
        name: input.name ?? undefined,
        token: input.token,
        verifyUrl,
      },
    });
  }
}
