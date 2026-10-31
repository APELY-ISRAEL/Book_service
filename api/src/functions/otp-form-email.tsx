import { CodeBlock, EmailLayout, Note, Paragraph } from './components/email-layout.js';

export interface OtpFormEmailProps {
  firstName: string;
  code: string;
  expiresInMinutes: number;
}

/** Signup: code that activates the user's account. */
export function OtpFormEmail({ firstName, code, expiresInMinutes }: OtpFormEmailProps) {
  return (
    <EmailLayout preview={`Votre code d'activation : ${code}`} heading="Activez votre compte">
      <Paragraph>Bonjour {firstName},</Paragraph>
      <Paragraph>Bienvenue ! Saisissez ce code dans l'application pour activer votre compte :</Paragraph>
      <CodeBlock code={code} />
      <Note>Ce code expire dans {expiresInMinutes} minutes.</Note>
      <Note>Si vous n'êtes pas à l'origine de cette inscription, ignorez cet e-mail.</Note>
    </EmailLayout>
  );
}
