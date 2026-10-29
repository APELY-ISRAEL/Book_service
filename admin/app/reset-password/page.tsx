import { Suspense } from "react";
import { AuthLayout } from "@/components/auth/auth-layout";
import { ResetPasswordForm } from "@/components/auth/reset-password-form";

/** Opened from the email link: /reset-password?token=… */
export default function ResetPasswordPage() {
  return (
    <AuthLayout space="Console plateforme" title="Nouveau mot de passe" description="Choisissez votre nouveau mot de passe.">
      <Suspense>
        <ResetPasswordForm mode="admin-reset" />
      </Suspense>
    </AuthLayout>
  );
}
