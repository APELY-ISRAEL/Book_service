import { AuthLayout } from "@/components/auth/auth-layout";
import { ForgotPasswordForm } from "@/components/auth/forgot-password-form";

export default function ForgotPasswordPage() {
  return (
    <AuthLayout space="Console plateforme" title="Mot de passe oublié ?" description="Saisissez votre adresse e-mail.">
      <ForgotPasswordForm space="admin" />
    </AuthLayout>
  );
}
