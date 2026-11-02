import { AuthLayout } from "@/components/auth/auth-layout";
import { AdminLoginForm } from "@/components/auth/admin-login-form";

export default function LoginPage() {
  return (
    <AuthLayout
      space="Console plateforme"
      title="Connexion"
      description="Accès réservé à l'équipe Sérénité RDV."
    >
      <AdminLoginForm />
    </AuthLayout>
  );
}
