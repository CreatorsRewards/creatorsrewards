import { Injectable, Logger } from '@nestjs/common';
import * as nodemailer from 'nodemailer';
import type { Transporter } from 'nodemailer';

interface SendMailInput {
  to: string;
  subject: string;
  text: string;
  html: string;
}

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

const escapeHtml = (value: string) =>
  value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);
  private transporter: Transporter | null = null;

  /** Created on first use, so the app still boots without SMTP configured. */
  private getTransporter(): Transporter {
    if (this.transporter) return this.transporter;

    const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS } = process.env;
    if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS) {
      throw new Error(
        'Email is not configured. Set SMTP_HOST, SMTP_USER and SMTP_PASS.',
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

  private async sendViaZeptoMail(input: SendMailInput): Promise<void> {
    const apiKey = process.env.ZEPTOMAIL_API_KEY;
    const fromEmail = process.env.ZEPTOMAIL_FROM_EMAIL;
    const apiUrl =
      process.env.ZEPTOMAIL_API_URL ?? 'https://api.zeptomail.com/v1.1/email';

    if (!apiKey || !fromEmail) {
      throw new Error(
        'ZeptoMail is not configured. Set ZEPTOMAIL_API_KEY and ZEPTOMAIL_FROM_EMAIL.',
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
      throw new Error(`ZeptoMail API failed (${response.status}): ${body}`);
    }
  }

  private async sendViaSmtp(input: SendMailInput): Promise<void> {
    const from = process.env.MAIL_FROM ?? process.env.SMTP_USER;
    await this.getTransporter().sendMail({
      from,
      to: input.to,
      subject: input.subject,
      text: input.text,
      html: input.html,
    });
  }

  /**
   * Sends an email using ZeptoMail HTTPS API (port 443) as the primary
   * transport, falling back to nodemailer SMTP if ZeptoMail fails or isn't
   * configured. This guarantees delivery on Render's free tier, where outbound
   * SMTP ports 25/465/587 are blocked but HTTPS (443) is not.
   * Logs the recipient and subject only, never the body (it may hold passwords).
   */
  private async send(input: SendMailInput): Promise<void> {
    this.logger.log(`Sending "${input.subject}" to ${input.to}`);

    const zeptoConfigured =
      Boolean(process.env.ZEPTOMAIL_API_KEY) &&
      Boolean(process.env.ZEPTOMAIL_FROM_EMAIL);

    if (zeptoConfigured) {
      try {
        await this.sendViaZeptoMail(input);
        return;
      } catch (err) {
        this.logger.error(
          `ZeptoMail send failed for ${input.to}: ${(err as Error).message}`,
        );
      }
    }

    const smtpConfigured =
      Boolean(process.env.SMTP_HOST) &&
      Boolean(process.env.SMTP_USER) &&
      Boolean(process.env.SMTP_PASS);

    if (smtpConfigured) {
      try {
        await this.sendViaSmtp(input);
        return;
      } catch (err) {
        this.logger.error(
          `SMTP send failed for ${input.to}: ${(err as Error).message}`,
        );
      }
    }

    throw new Error(
      'Email could not be sent. Configure ZEPTOMAIL_API_KEY/ZEPTOMAIL_FROM_EMAIL (HTTPS, works on Render) or SMTP_HOST/SMTP_USER/SMTP_PASS.',
    );
  }

  async sendWelcomeCredentials({
    to,
    name,
    tempPassword,
    expiresAt,
  }: WelcomeCredentialsInput) {
    const appUrl = (process.env.APP_URL ?? 'http://localhost:3000').replace(
      /\/$/,
      '',
    );
    const loginUrl = `${appUrl}/login`;
    const greeting = name ? `Hi ${name},` : 'Hi there,';
    const expiry = expiresAt
      ? `This temporary password expires on ${expiresAt.toLocaleDateString(
          'en-GB',
          { day: 'numeric', month: 'long', year: 'numeric' },
        )}.`
      : '';

    const text = [
      greeting,
      '',
      "You're off the waitlist and your CreatorsRewards account is ready.",
      '',
      `Log in at: ${loginUrl}`,
      `Email: ${to}`,
      `Temporary password: ${tempPassword}`,
      '',
      "You'll be asked to choose a new password the first time you sign in.",
      expiry,
      '',
      "If you didn't expect this email, you can ignore it.",
    ]
      .filter((line, i, all) => line !== '' || all[i - 1] !== '')
      .join('\n');

    const html = `
<div style="font-family:Arial,Helvetica,sans-serif;max-width:480px;margin:0 auto;padding:24px;color:#1c1917">
  <h2 style="margin:0 0 16px;font-size:20px">
    Creators<span style="color:#fb7185">Rewards</span>
  </h2>
  <p>${escapeHtml(greeting)}</p>
  <p>You're off the waitlist and your account is ready.</p>
  <table style="width:100%;border-collapse:collapse;margin:16px 0;background:#fafaf9;border-radius:8px">
    <tr>
      <td style="padding:12px 16px;color:#78716c;font-size:13px">Email</td>
      <td style="padding:12px 16px;font-size:14px">${escapeHtml(to)}</td>
    </tr>
    <tr>
      <td style="padding:12px 16px;color:#78716c;font-size:13px">Temporary password</td>
      <td style="padding:12px 16px;font-size:16px;font-family:Consolas,Menlo,monospace;font-weight:bold;letter-spacing:1px">${escapeHtml(tempPassword)}</td>
    </tr>
  </table>
  <p style="margin:24px 0">
    <a href="${escapeHtml(loginUrl)}"
       style="background:#fb7185;color:#fff;text-decoration:none;padding:12px 20px;border-radius:8px;font-weight:bold;display:inline-block">
      Log in
    </a>
  </p>
  <p style="font-size:14px">You'll be asked to choose a new password the first time you sign in. ${escapeHtml(expiry)}</p>
  <p style="font-size:12px;color:#78716c">If you didn't expect this email, you can ignore it.</p>
</div>`;

    await this.send({
      to,
      subject: 'Your CreatorsRewards account is ready',
      text,
      html,
    });
  }

  async sendVerificationEmail({ to, name, token }: VerifyEmailInput) {
    // Route goes through the Next.js proxy (/api/:path* → NEST_API_URL/api/:path*)
    // so the Set-Cookie header comes back on the frontend domain and is
    // accessible to the Next.js app after the redirect.
    const appUrl = (
      process.env.FRONTEND_URL ?? 'http://localhost:3000'
    ).replace(/\/$/, '');
    const verifyUrl = `${appUrl}/api/auth/verify-email?token=${token}`;
    const greeting = name ? `Hi ${name},` : 'Hi there,';

    const text = [
      greeting,
      '',
      'Welcome to CreatorsRewards. Please verify your email address.',
      '',
      `Verify your email: ${verifyUrl}`,
      '',
      'This link expires in 24 hours and can only be used once.',
      '',
      "If you didn't sign up for CreatorsRewards, you can ignore this email.",
    ]
      .filter((line, i, all) => line !== '' || all[i - 1] !== '')
      .join('\n');

    const html = `
<div style="font-family:Arial,Helvetica,sans-serif;max-width:480px;margin:0 auto;padding:24px;color:#1c1917">
  <h2 style="margin:0 0 16px;font-size:20px">
    Creators<span style="color:#fb7185">Rewards</span>
  </h2>
  <p>${escapeHtml(greeting)}</p>
  <p>Welcome to CreatorsRewards. Please verify your email address to continue.</p>
  <p style="margin:24px 0">
    <a href="${escapeHtml(verifyUrl)}"
       style="background:#fb7185;color:#fff;text-decoration:none;padding:12px 20px;border-radius:8px;font-weight:bold;display:inline-block">
      Verify your email
    </a>
  </p>
  <p style="font-size:14px">
    This link expires in 24 hours and can only be used once.
  </p>
  <p style="font-size:12px;color:#78716c">
    If you didn't sign up for CreatorsRewards, you can ignore this email.
  </p>
</div>`;

    await this.send({
      to,
      subject: 'Verify your email address',
      text,
      html,
    });
  }
}
