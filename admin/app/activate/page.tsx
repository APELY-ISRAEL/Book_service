import { Suspense } from "react";
import { AuthLayout } from "@/components/auth/auth-layout";
import { AdminResetPasswordForm } from "@/components/auth/admin-reset-password-form";

/** Opened from the invitation email: /activate?token=… */
export default function ActivatePage() {
  return (
    <AuthLayout wide space="Console plateforme" title="Activer mon compte" description="Choisissez votre mot de passe pour rejoindre l'équipe.">
      <Suspense>
        <AdminResetPasswordForm mode="activate" />
      </Suspense>
    </AuthLayout>
  );
}
