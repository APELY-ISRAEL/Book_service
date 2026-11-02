import { AuthLayout } from "@/components/auth/auth-layout";
import { OwnerForgotPasswordForm } from "@/components/proprietaire/owner-forgot-password-form";

export default function MotDePasseOubliePage() {
  return (
    <AuthLayout space="Espace professionnel" title="Mot de passe oublié ?" description="Saisissez votre adresse e-mail.">
      <OwnerForgotPasswordForm />
    </AuthLayout>
  );
}
