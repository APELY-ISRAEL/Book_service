import Link from "next/link";
import { AuthLayout } from "@/components/auth/auth-layout";
import { SignupForm } from "@/components/proprietaire/signup-form";

export default function InscriptionPage() {
  return (
    <AuthLayout wide
      space="Espace professionnel"
      title="Créer mon compte"
      description="Inscrivez-vous pour gérer vos établissements."
      footer={
        <p className="text-center text-sm text-muted-foreground">
          Déjà un compte ?{" "}
          <Link href="/connexion" className="font-semibold text-primary hover:underline">
            Se connecter
          </Link>
        </p>
      }
    >
      <SignupForm />
    </AuthLayout>
  );
}
