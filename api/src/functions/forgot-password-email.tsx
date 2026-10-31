import { CodeBlock, EmailLayout, Note, Paragraph } from './components/email-layout.js';

export interface ForgotPasswordEmailProps {
  firstName: string;
  code: string;
  expiresInMinutes: number;
}

/** Forgotten password (app users): code to choose a new password. */
export function ForgotPasswordEmail({ firstName, code, expiresInMinutes }: ForgotPasswordEmailProps) {
  return (
    <EmailLayout preview={`Votre code de réinitialisation : ${code}`} heading="Réinitialisez votre mot de passe">
      <Paragraph>Bonjour {firstName},</Paragraph>
      <Paragraph>Vous avez demandé à changer votre mot de passe. Saisissez ce code dans l'application :</Paragraph>
      <CodeBlock code={code} />
      <Note>Ce code expire dans {expiresInMinutes} minutes.</Note>
      <Note>Si vous n'avez rien demandé, ignorez cet e-mail : votre mot de passe reste inchangé.</Note>
    </EmailLayout>
  );
}
