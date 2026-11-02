import { AuthLayout } from "@/components/auth/auth-layout";
import { AdminForgotPasswordForm } from "@/components/auth/admin-forgot-password-form";

export default function ForgotPasswordPage() {
  return (
    <AuthLayout space="Console plateforme" title="Mot de passe oublié ?" description="Saisissez votre adresse e-mail.">
      <AdminForgotPasswordForm />
    </AuthLayout>
  );
}
