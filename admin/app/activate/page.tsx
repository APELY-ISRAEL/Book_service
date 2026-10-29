import { Suspense } from "react";
import { AuthLayout } from "@/components/auth/auth-layout";
import { ResetPasswordForm } from "@/components/auth/reset-password-form";

/** Opened from the invitation email: /activate?token=… */
export default function ActivatePage() {
  return (
    <AuthLayout space="Console plateforme" title="Activer mon compte" description="Choisissez votre mot de passe pour rejoindre l'équipe.">
      <Suspense>
        <ResetPasswordForm mode="activate" />
      </Suspense>
    </AuthLayout>
  );
}
