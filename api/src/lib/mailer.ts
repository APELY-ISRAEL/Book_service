// ── Mailer ──
// No email provider is wired yet: in development, messages are printed to the
// console (OTP codes, activation links). Plug a real provider (SMTP, Resend,
// Brevo, ...) into `deliver` before going to production.

export interface MailMessage {
  to: string;
  subject: string;
  text: string;
}

async function deliver(message: MailMessage): Promise<void> {
  if (process.env.NODE_ENV === 'production') {
    // Never log codes/tokens in production logs.
    console.warn(`[mailer] No email provider configured — email "${message.subject}" to ${message.to} was NOT sent`);
    return;
  }
  console.info(`\n[mailer] To: ${message.to}\n[mailer] Subject: ${message.subject}\n${message.text}\n`);
}

export async function sendMail(message: MailMessage): Promise<void> {
  try {
    await deliver(message);
  } catch (err) {
    // Email failures must not break the request that triggered them.
    console.error('[mailer] Failed to send email', err);
  }
}
