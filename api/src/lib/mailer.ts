import type { ReactElement } from 'react';
import { render } from '@react-email/render';
import { Resend } from 'resend';

// ── Mailer ──
// Emails are React components (src/functions/*.tsx) rendered to HTML + plain
// text, then sent through Resend.
// Env: EMAIL_KEY (Resend API key), MAIL_FROM (verified sender, e.g.
// "Sérénité RDV <no-reply@your-domain.com>"). Without a verified domain, Resend's
// test sender only delivers to the address of the Resend account.
// Without EMAIL_KEY, development prints the emails to the console instead.

export interface MailMessage {
  to: string;
  subject: string;
  react: ReactElement;
}

const MAIL_FROM = process.env.MAIL_FROM ?? 'Sérénité RDV <onboarding@resend.dev>';
const resend = process.env.EMAIL_KEY ? new Resend(process.env.EMAIL_KEY) : null;

async function deliver(message: MailMessage): Promise<void> {
  const text = await render(message.react, { plainText: true });

  if (!resend) {
    if (process.env.NODE_ENV === 'production') {
      // Never log codes/tokens in production logs.
      console.warn(`[mailer] EMAIL_KEY is not set — email "${message.subject}" to ${message.to} was NOT sent`);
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
