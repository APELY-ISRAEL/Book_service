import { EmailLayout, Note, Paragraph } from './components/email-layout.js';

export interface NotificationEmailProps {
  firstName: string;
  title: string;
  message: string;
}

/** Email copy of an in-app notification (new booking, confirmation, cancellation, freed slot...). */
export function NotificationEmail({ firstName, title, message }: NotificationEmailProps) {
  return (
    <EmailLayout preview={message} heading={title}>
      <Paragraph>Bonjour {firstName},</Paragraph>
      <Paragraph>{message}</Paragraph>
      <Note>Retrouvez le détail dans l'application. Vous pouvez désactiver ces e-mails dans vos préférences de notification.</Note>
    </EmailLayout>
  );
}
