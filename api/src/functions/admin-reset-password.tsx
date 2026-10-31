import { ActionButton, EmailLayout, Note, Paragraph } from './components/email-layout.js';

export interface AdminResetPasswordEmailProps {
  firstName: string;
  link: string;
  expiresInHours: number;
}

/** Forgotten password (admin console). */
export function AdminResetPasswordEmail({ firstName, link, expiresInHours }: AdminResetPasswordEmailProps) {
  return (
    <EmailLayout preview="Réinitialisation de votre mot de passe administrateur" heading="Réinitialisez votre mot de passe">
      <Paragraph>Bonjour {firstName},</Paragraph>
      <Paragraph>Une réinitialisation du mot de passe de votre compte administrateur a été demandée :</Paragraph>
      <ActionButton href={link} label="Choisir un nouveau mot de passe" />
      <Note>Ce lien expire dans {expiresInHours} heure(s) et ne peut servir qu'une fois.</Note>
      <Note>Si vous n'avez rien demandé, ignorez cet e-mail et prévenez un super administrateur.</Note>
    </EmailLayout>
  );
}
