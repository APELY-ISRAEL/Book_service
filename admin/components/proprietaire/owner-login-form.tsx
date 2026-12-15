"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { SocialLogin } from "@/components/auth/social-login";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { api, ApiError, errorMessage, saveSession, type Session } from "@/lib/api";
import { isValidEmail } from "@/lib/validation";
import { PasswordInput } from "@/components/auth/password-input";
import { toast } from "sonner";

/** Login of the owner space. */
export function OwnerLoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!isValidEmail(email) || !password) return setError("Saisissez votre adresse e-mail et votre mot de passe.");
    setError("");
    setLoading(true);
    const address = email.trim();
    try {
      const session = await api<Session>("/auth/login", { method: "POST", body: { email: address, password }, checksCredentials: true });
      if (session.user.role !== "PROPRIETAIRE") {
        setError("Cet espace est réservé aux propriétaires d'établissement.");
        setLoading(false);
        return;
      }
      saveSession(session);
      // This page stays mounted in the background: nothing must remain for the next visit.
      setPassword("");
      setLoading(false);
      toast.success("Connexion réussie", { description: "Bienvenue sur Sérénité RDV." });
      router.push("/dashboard");
    } catch (err) {
      if (err instanceof ApiError && err.message === "Account deactivated") {
        setError("Ce compte est désactivé. Contactez l'équipe Sérénité RDV pour le réactiver.");
      } else if (err instanceof ApiError && err.status === 403) {
        // The account exists but its code was never entered.
        router.push(`/activation?email=${encodeURIComponent(address)}`);
      } else {
        setError(errorMessage(err, { 401: "Adresse e-mail ou mot de passe incorrect." }));
      }
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <FieldGroup>
        <Field>
          <FieldLabel htmlFor="email">Adresse e-mail</FieldLabel>
          <Input id="email" type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} />
        </Field>
        <Field>
          <div className="flex items-center justify-between">
            <FieldLabel htmlFor="password">Mot de passe</FieldLabel>
            <Link href="/mot-de-passe-oublie" className="text-sm font-semibold text-primary hover:underline">
              Mot de passe oublié ?
            </Link>
          </div>
          <PasswordInput id="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
        </Field>
        {error && <FieldError>{error}</FieldError>}
        <Button type="submit" size="lg" disabled={loading}>
          {loading ? "Connexion…" : "Se connecter"}
        </Button>
        <SocialLogin />
      </FieldGroup>
    </form>
  );
}
