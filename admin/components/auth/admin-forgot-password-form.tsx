"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { adminApi, errorMessage } from "@/lib/api";
import { isValidEmail } from "@/lib/validation";

/** Admins receive a link by email. */
export function AdminForgotPasswordForm() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!isValidEmail(email)) return setError("Saisissez une adresse e-mail valide.");
    setError("");
    setLoading(true);
    try {
      await adminApi("/admin/auth/forgot-password", { method: "POST", body: { email: email.trim() } });
      setSent(true);
    } catch (err) {
      setError(errorMessage(err));
    }
    setLoading(false);
  }

  if (sent) {
    return (
      <div className="flex flex-col gap-4">
        <p role="status" className="rounded-lg border bg-card p-4 text-sm">
          Si un compte existe pour <strong>{email}</strong>, vous allez recevoir un lien pour choisir un nouveau mot de passe.
          Il expire dans 1 heure.
        </p>
        <Button
          variant="outline"
          render={<Link href="/login" />}
          nativeButton={false}
          onClick={() => {
            setEmail("");
            setSent(false);
          }}
        >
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
          <FieldDescription>Vous recevrez un lien par e-mail.</FieldDescription>
        </Field>
        {error && <FieldError>{error}</FieldError>}
        <Button type="submit" size="lg" disabled={loading}>
          Recevoir le lien
        </Button>
        <Link href="/login" className="text-center text-sm font-semibold text-primary hover:underline">
          Retour à la connexion
        </Link>
      </FieldGroup>
    </form>
  );
}
