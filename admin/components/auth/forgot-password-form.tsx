"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { api, errorMessage } from "@/lib/api";
import { isValidEmail } from "@/lib/validation";

interface ForgotPasswordFormProps {
  /** Admins receive a link by email, owners a 6-digit code. */
  space: "admin" | "owner";
}

export function ForgotPasswordForm({ space }: ForgotPasswordFormProps) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);
  const loginHref = space === "admin" ? "/login" : "/connexion";

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!isValidEmail(email)) return setError("Saisissez une adresse e-mail valide.");
    setError("");
    if (space === "owner") {
      try {
        await api("/auth/forgot-password", { method: "POST", body: { email: email.trim() } });
        router.push(`/nouveau-mot-de-passe?email=${encodeURIComponent(email.trim())}`);
      } catch (err) {
        setError(errorMessage(err));
      }
      return;
    }
    // API: POST /admin/auth/forgot-password.
    await new Promise((resolve) => setTimeout(resolve, 500));
    setSent(true);
  }

  if (sent) {
    return (
      <div className="flex flex-col gap-4">
        <p role="status" className="rounded-lg border bg-card p-4 text-sm">
          Si un compte existe pour <strong>{email}</strong>, vous allez recevoir un lien pour choisir un nouveau mot de passe.
          Il expire dans 1 heure.
        </p>
        <Button variant="outline" render={<Link href={loginHref} />} nativeButton={false}>
          Retour à la connexion
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <FieldGroup>
        <Field>
          <FieldLabel htmlFor="email">Adresse e-mail</FieldLabel>
          <Input id="email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
          <FieldDescription>
            {space === "admin" ? "Vous recevrez un lien par e-mail." : "Vous recevrez un code à 6 chiffres, valable 10 minutes."}
          </FieldDescription>
        </Field>
        {error && <FieldError>{error}</FieldError>}
        <Button type="submit" size="lg">
          {space === "admin" ? "Recevoir le lien" : "Recevoir le code"}
        </Button>
        <Link href={loginHref} className="text-center text-sm font-semibold text-primary hover:underline">
          Retour à la connexion
        </Link>
      </FieldGroup>
    </form>
  );
}
