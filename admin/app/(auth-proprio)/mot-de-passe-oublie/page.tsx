import { AuthLayout } from "@/components/auth/auth-layout";
import { ForgotPasswordForm } from "@/components/auth/forgot-password-form";

export default function MotDePasseOubliePage() {
  return (
    <AuthLayout space="Espace professionnel" title="Mot de passe oublié ?" description="Saisissez votre adresse e-mail.">
      <ForgotPasswordForm space="owner" />
    </AuthLayout>
  );
}
