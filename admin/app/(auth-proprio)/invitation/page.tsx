import { Suspense } from "react";
import { AuthLayout } from "@/components/auth/auth-layout";
import { InvitationForm } from "@/components/proprietaire/invitation-form";

/** Opened from the invitation email: /invitation?token=… */
export default function InvitationPage() {
  return (
    <AuthLayout space="Espace professionnel" title="Rejoindre une équipe" description="Connectez-vous pour accepter l'invitation.">
      <Suspense>
        <InvitationForm />
      </Suspense>
    </AuthLayout>
  );
}
