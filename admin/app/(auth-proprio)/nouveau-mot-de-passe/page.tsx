import { Suspense } from "react";
import { AuthLayout } from "@/components/auth/auth-layout";
import { ResetPasswordForm } from "@/components/auth/reset-password-form";

/** Reached from /mot-de-passe-oublie: /nouveau-mot-de-passe?email=… */
export default function NouveauMotDePassePage() {
  return (
    <AuthLayout space="Espace professionnel" title="Nouveau mot de passe" description="Saisissez le code reçu par e-mail.">
      <Suspense>
        <ResetPasswordForm mode="owner" />
      </Suspense>
    </AuthLayout>
  );
}
