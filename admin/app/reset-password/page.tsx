import { Suspense } from "react";
import { AuthLayout } from "@/components/auth/auth-layout";
import { AdminResetPasswordForm } from "@/components/auth/admin-reset-password-form";

/** Opened from the email link: /reset-password?token=… */
export default function ResetPasswordPage() {
  return (
    <AuthLayout wide space="Console plateforme" title="Nouveau mot de passe" description="Choisissez votre nouveau mot de passe.">
      <Suspense>
        <AdminResetPasswordForm mode="reset" />
      </Suspense>
    </AuthLayout>
  );
}
