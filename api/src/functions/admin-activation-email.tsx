import { ActionButton, BRAND, EmailLayout, Note, Paragraph } from './components/email-layout.js';

export interface AdminActivationEmailProps {
  firstName: string;
  link: string;
  expiresInHours: number;
}

/** Invitation to the admin console: the link lets the admin choose a password. */
export function AdminActivationEmail({ firstName, link, expiresInHours }: AdminActivationEmailProps) {
  return (
    <EmailLayout preview={`Votre accès à la console ${BRAND}`} heading="Activez votre compte administrateur">
      <Paragraph>Bonjour {firstName},</Paragraph>
      <Paragraph>Un compte administrateur a été créé pour vous sur la console {BRAND}. Choisissez votre mot de passe pour l'activer :</Paragraph>
      <ActionButton href={link} label="Activer mon compte" />
      <Note>Ce lien expire dans {expiresInHours} heure(s) et ne peut servir qu'une fois.</Note>
    </EmailLayout>
  );
}
