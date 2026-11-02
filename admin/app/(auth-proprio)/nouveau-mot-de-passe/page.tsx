import { Suspense } from "react";
import { AuthLayout } from "@/components/auth/auth-layout";
import { OwnerResetPasswordForm } from "@/components/proprietaire/owner-reset-password-form";

/** Reached from /mot-de-passe-oublie: /nouveau-mot-de-passe?email=… */
export default function NouveauMotDePassePage() {
  return (
    <AuthLayout wide space="Espace professionnel" title="Nouveau mot de passe" description="Saisissez le code reçu par e-mail.">
      <Suspense>
        <OwnerResetPasswordForm />
      </Suspense>
    </AuthLayout>
  );
}
