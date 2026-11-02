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
        <div className="flex flex-col gap-2 text-center text-sm text-muted-foreground">
          <p>
            Pas encore de compte ?{" "}
            <Link href="/inscription" className="font-semibold text-primary hover:underline">
              Créer mon compte
            </Link>
          </p>
          <p>
            Équipe Sérénité RDV ?{" "}
            <Link href="/login" className="font-semibold text-primary hover:underline">
              Console plateforme
            </Link>
          </p>
        </div>
      }
    >
      <LoginForm space="owner" redirectTo="/dashboard" forgotHref="/mot-de-passe-oublie" />
    </AuthLayout>
  );
}
