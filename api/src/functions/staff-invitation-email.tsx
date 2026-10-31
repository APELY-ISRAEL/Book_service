import { ActionButton, EmailLayout, Note, Paragraph } from './components/email-layout.js';

export interface StaffInvitationEmailProps {
  shopName: string;
  link: string;
  expiresInDays: number;
}

/** A shop owner invites a professional to join their team. */
export function StaffInvitationEmail({ shopName, link, expiresInDays }: StaffInvitationEmailProps) {
  return (
    <EmailLayout preview={`${shopName} vous invite à rejoindre son équipe`} heading={`Rejoignez l'équipe de ${shopName}`}>
      <Paragraph>Bonjour,</Paragraph>
      <Paragraph>{shopName} vous invite à rejoindre son équipe : vous pourrez consulter votre agenda et vos rendez-vous.</Paragraph>
      <ActionButton href={link} label="Accepter l'invitation" />
      <Note>Cette invitation expire dans {expiresInDays} jours.</Note>
    </EmailLayout>
  );
}
