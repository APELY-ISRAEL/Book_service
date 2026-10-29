import Link from "next/link";
import { AuthLayout } from "@/components/auth/auth-layout";
import { LoginForm } from "@/components/auth/login-form";

export default function ConnexionPage() {
  return (
    <AuthLayout
      space="Espace professionnel"
      title="Connexion"
      description="Connectez-vous pour gérer votre établissement."
      footer={
        <p className="text-center text-sm text-muted-foreground">
          Équipe Sérénité RDV ?{" "}
          <Link href="/login" className="font-semibold text-primary hover:underline">
            Console plateforme
          </Link>
        </p>
      }
    >
      <LoginForm redirectTo="/dashboard" forgotHref="/mot-de-passe-oublie" />
    </AuthLayout>
  );
}
