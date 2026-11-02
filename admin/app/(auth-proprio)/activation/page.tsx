import { Suspense } from "react";
import { ActivationForm } from "@/components/proprietaire/activation-form";
import { AuthLayout } from "@/components/auth/auth-layout";

/** Reached after signup: /activation?email=… */
export default function ActivationPage() {
  return (
    <AuthLayout space="Espace professionnel" title="Activer mon compte" description="Saisissez le code à 6 chiffres reçu par e-mail.">
      <Suspense>
        <ActivationForm />
      </Suspense>
    </AuthLayout>
  );
}
