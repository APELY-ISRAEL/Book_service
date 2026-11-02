import Link from "next/link";
import { AuthLayout } from "@/components/auth/auth-layout";
import { OwnerLoginForm } from "@/components/proprietaire/owner-login-form";

export default function ConnexionPage() {
  return (
    <AuthLayout
      space="Espace professionnel"
      title="Connexion"
      description="Connectez-vous pour gérer votre établissement."
      footer={
        <p className="text-center text-sm text-muted-foreground">
          Pas encore de compte ?{" "}
          <Link href="/inscription" className="font-semibold text-primary hover:underline">
            Créer mon compte
          </Link>
        </p>
      }
    >
      <OwnerLoginForm />
    </AuthLayout>
  );
}
