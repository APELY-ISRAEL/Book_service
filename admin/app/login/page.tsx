import Link from "next/link";
import { AuthLayout } from "@/components/auth/auth-layout";
import { LoginForm } from "@/components/auth/login-form";

export default function LoginPage() {
  return (
    <AuthLayout
      space="Console plateforme"
      title="Connexion"
      description="Accès réservé à l'équipe Sérénité RDV."
      footer={
        <p className="text-center text-sm text-muted-foreground">
          Vous êtes propriétaire ?{" "}
          <Link href="/connexion" className="font-semibold text-primary hover:underline">
            Espace professionnel
          </Link>
        </p>
      }
    >
      <LoginForm space="admin" redirectTo="/" forgotHref="/forgot-password" />
    </AuthLayout>
  );
}
