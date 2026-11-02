import type { ReactElement } from 'react';
import { render } from '@react-email/render';
import { Resend } from 'resend';

// ── Mailer ──
// Emails are React components (src/functions/*.tsx) rendered to HTML + plain
// text, then sent through Brevo (BREVO_API_KEY) or Resend (EMAIL_KEY).
// Env: MAIL_FROM (sender, e.g. "Sérénité RDV <no-reply@your-domain.com>"): it must be
// verified on the provider. With Resend and no verified domain, the test sender only
// delivers to the address of the Resend account.
// Without a key, development prints the emails to the console instead.

export interface MailMessage {
  to: string;
  subject: string;
  react: ReactElement;
}

const MAIL_FROM = process.env.MAIL_FROM || 'Sérénité RDV <onboarding@resend.dev>';
const BREVO_API_KEY = process.env.BREVO_API_KEY;
const resend = process.env.EMAIL_KEY ? new Resend(process.env.EMAIL_KEY) : null;

/** "Name <email>" → the sender object of the Brevo API. */
function brevoSender() {
  const match = MAIL_FROM.match(/^\s*(.*?)\s*<([^>]+)>\s*$/);
  return match ? { name: match[1] || 'Sérénité RDV', email: match[2] } : { name: 'Sérénité RDV', email: MAIL_FROM.trim() };
}

async function sendWithBrevo(apiKey: string, message: MailMessage): Promise<void> {
  const response = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: { 'api-key': apiKey, 'content-type': 'application/json', accept: 'application/json' },
    body: JSON.stringify({
      sender: brevoSender(),
      to: [{ email: message.to }],
      subject: message.subject,
      htmlContent: await render(message.react),
    }),
  });
  if (!response.ok) throw new Error(`Brevo answered ${response.status}: ${await response.text()}`);
}

async function deliver(message: MailMessage): Promise<void> {
  if (BREVO_API_KEY) return sendWithBrevo(BREVO_API_KEY, message);

  const text = await render(message.react, { plainText: true });

  if (!resend) {
    if (process.env.NODE_ENV === 'production') {
      // Never log codes/tokens in production logs.
      console.warn(`[mailer] No email key is set — email "${message.subject}" to ${message.to} was NOT sent`);
      return;
    }
    console.info(`\n[mailer] To: ${message.to}\n[mailer] Subject: ${message.subject}\n${text}\n`);
    return;
  }

  const { error } = await resend.emails.send({
    from: MAIL_FROM,
    to: message.to,
    subject: message.subject,
    html: await render(message.react),
    text,
  });
  if (error) throw new Error(`${error.name}: ${error.message}`);
}

export async function sendMail(message: MailMessage): Promise<void> {
  try {
    await deliver(message);
  } catch (err) {
    // Email failures must not break the request that triggered them.
    console.error('[mailer] Failed to send email', err);
  }
}
