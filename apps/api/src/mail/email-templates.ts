const escapeHtml = (
  value: string | number | boolean | null | undefined,
): string => {
  if (value === null || value === undefined) return '';
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
};

interface EmailTemplateVariables {
  [key: string]: unknown;
}

interface EmailTemplate {
  subject: (variables: EmailTemplateVariables) => string;
  text: (variables: EmailTemplateVariables) => string;
  html: (variables: EmailTemplateVariables) => string;
}

/**
 * Base HTML wrapper shared by all transactional emails. Keeps branding,
 * layout, and accessibility consistent without duplicating markup.
 */
function baseHtml(title: string, body: string): string {
  return `
<div style="font-family:Arial,Helvetica,sans-serif;max-width:480px;margin:0 auto;padding:24px;color:#1c1917">
  <h2 style="margin:0 0 16px;font-size:20px">
    Creators<span style="color:#fb7185">Rewards</span>
  </h2>
  <p>${escapeHtml(title)}</p>
  ${body}
  <p style="font-size:12px;color:#78716c;margin-top:24px">
    If you didn't expect this email, you can ignore it.
  </p>
</div>`;
}

function baseText(title: string, bodyLines: string[]): string {
  return [
    title,
    '',
    ...bodyLines,
    '',
    "If you didn't expect this email, you can ignore it.",
  ]
    .filter((line, i, all) => line !== '' || all[i - 1] !== '')
    .join('\n');
}

/**
 * Central registry of email templates. To add a new email type, add one entry
 * here with subject/text/html render functions. No changes to EmailService or
 * providers are required.
 */
export const EmailTemplateRegistry: Record<string, EmailTemplate> = {
  'verify-email': {
    subject: () => 'Verify your email address',
    text: (variables) => {
      const name = (variables.name as string | undefined) ?? 'there';
      const verifyUrl = variables.verifyUrl as string;
      return baseText(
        'Welcome to CreatorsRewards. Please verify your email address.',
        [
          `Hi ${escapeHtml(name)},`,
          '',
          `Verify your email: ${verifyUrl}`,
          '',
          'Button not working? Copy and paste this link into your browser.',
          '${verifyUrl}',
          'This link expires in 24 hours and can only be used once.',
        ],
      );
    },
    html: (variables) => {
      const name = (variables.name as string | undefined) ?? 'there';
      const greeting = name ? `Hi ${escapeHtml(name)},` : 'Hi there,';
      const verifyUrl = variables.verifyUrl as string;
      return baseHtml(
        'Welcome to CreatorsRewards. Please verify your email address to continue.',
        `
        <p>${escapeHtml(greeting)}</p>
        <p style="margin:24px 0">
          <a href="${escapeHtml(verifyUrl)}"
             style="background:#fb7185;color:#fff;text-decoration:none;padding:12px 20px;border-radius:8px;font-weight:bold;display:inline-block">
            Verify your email
          </a>
        </p>
        <p style="font-size:11px">
          Button not working? Copy and paste this link into your browser.
        </p>
        <a style="font-size:11px">
          ${verifyUrl}
        </a>
        <p style="font-size:14px">
          This link expires in 24 hours and can only be used once.
        </p>
      `,
      );
    },
  },

  'welcome-credentials': {
    subject: () => 'Your CreatorsRewards account is ready',
    text: (variables) => {
      const name = (variables.name as string | undefined) ?? 'there';
      const loginUrl = variables.loginUrl as string;
      const tempPassword = variables.tempPassword as string;
      const expiresAt = (variables.expiresAt as string | undefined) ?? '';
      const expiryLine = expiresAt
        ? `This temporary password expires on ${escapeHtml(expiresAt)}.`
        : '';
      return baseText(
        "You're off the waitlist and your CreatorsRewards account is ready.",
        [
          `Hi ${escapeHtml(name)},`,
          '',
          `Log in at: ${loginUrl}`,
          `Email: ${escapeHtml(variables.to as string)}`,
          `Temporary password: ${escapeHtml(tempPassword)}`,
          '',
          "You'll be asked to choose a new password the first time you sign in.",
          expiryLine,
        ],
      );
    },
    html: (variables) => {
      const name = (variables.name as string | undefined) ?? 'there';
      const greeting = name ? `Hi ${escapeHtml(name)},` : 'Hi there,';
      const loginUrl = variables.loginUrl as string;
      const tempPassword = variables.tempPassword as string;
      const expiresAt = (variables.expiresAt as string | undefined) ?? '';
      const expiryLine = expiresAt
        ? `<p style="font-size:14px">You'll be asked to choose a new password the first time you sign in. ${escapeHtml(expiresAt)}.</p>`
        : '';
      return baseHtml(
        "You're off the waitlist and your CreatorsRewards account is ready.",
        `
        <p>${escapeHtml(greeting)}</p>
        <table style="width:100%;border-collapse:collapse;margin:16px 0;background:#fafaf9;border-radius:8px">
          <tr>
            <td style="padding:12px 16px;color:#78716c;font-size:13px">Email</td>
            <td style="padding:12px 16px;font-size:14px">${escapeHtml(variables.to as string)}</td>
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
        ${expiryLine}
      `,
      );
    },
  },

  'password-reset': {
    subject: () => 'Reset your CreatorsRewards password',
    text: (variables) => {
      const name = (variables.name as string | undefined) ?? 'there';
      const resetUrl = variables.resetUrl as string;
      const expiresIn = (variables.expiresIn as string | undefined) ?? '1 hour';
      return baseText('Reset your CreatorsRewards password.', [
        `Hi ${escapeHtml(name)},`,
        '',
        `Click the link below to reset your password. It expires in ${escapeHtml(expiresIn)}.`,
        '',
        `Reset your password: ${resetUrl}`,
      ]);
    },
    html: (variables) => {
      const name = (variables.name as string | undefined) ?? 'there';
      const greeting = name ? `Hi ${escapeHtml(name)},` : 'Hi there,';
      const resetUrl = variables.resetUrl as string;
      const expiresIn = (variables.expiresIn as string | undefined) ?? '1 hour';
      return baseHtml(
        'Reset your CreatorsRewards password.',
        `
        <p>${escapeHtml(greeting)}</p>
        <p>Click the link below to reset your password. It expires in ${escapeHtml(expiresIn)}.</p>
        <p style="margin:24px 0">
          <a href="${escapeHtml(resetUrl)}"
             style="background:#fb7185;color:#fff;text-decoration:none;padding:12px 20px;border-radius:8px;font-weight:bold;display:inline-block">
            Reset your password
          </a>
        </p>
      `,
      );
    },
  },

  'forgot-password': {
    subject: () => 'Reset your CreatorsRewards password',
    text: (variables) => {
      // Same template as password-reset; kept separate so copy can diverge later.
      const name = (variables.name as string | undefined) ?? 'there';
      const resetUrl = variables.resetUrl as string;
      const expiresIn = (variables.expiresIn as string | undefined) ?? '1 hour';
      return baseText('Reset your CreatorsRewards password.', [
        `Hi ${escapeHtml(name)},`,
        '',
        `Click the link below to reset your password. It expires in ${escapeHtml(expiresIn)}.`,
        '',
        `Reset your password: ${resetUrl}`,
      ]);
    },
    html: (variables) => {
      const name = (variables.name as string | undefined) ?? 'there';
      const greeting = name ? `Hi ${escapeHtml(name)},` : 'Hi there,';
      const resetUrl = variables.resetUrl as string;
      const expiresIn = (variables.expiresIn as string | undefined) ?? '1 hour';
      return baseHtml(
        'Reset your CreatorsRewards password.',
        `
        <p>${escapeHtml(greeting)}</p>
        <p>Click the link below to reset your password. It expires in ${escapeHtml(expiresIn)}.</p>
        <p style="margin:24px 0">
          <a href="${escapeHtml(resetUrl)}"
             style="background:#fb7185;color:#fff;text-decoration:none;padding:12px 20px;border-radius:8px;font-weight:bold;display:inline-block">
            Reset your password
          </a>
        </p>
      `,
      );
    },
  },
};

export type TemplateId = keyof typeof EmailTemplateRegistry;
