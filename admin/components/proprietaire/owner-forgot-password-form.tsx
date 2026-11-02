"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { api, errorMessage } from "@/lib/api";
import { isValidEmail } from "@/lib/validation";

/** Owners receive a 6-digit code by email. */
export function OwnerForgotPasswordForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!isValidEmail(email)) return setError("Saisissez une adresse e-mail valide.");
    setError("");
    setLoading(true);
    const address = email.trim();
    try {
      await api("/auth/forgot-password", { method: "POST", body: { email: address } });
      router.push(`/nouveau-mot-de-passe?email=${encodeURIComponent(address)}`);
    } catch (err) {
      setError(errorMessage(err));
    }
    setLoading(false);
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <FieldGroup>
        <Field>
          <FieldLabel htmlFor="email">Adresse e-mail</FieldLabel>
          <Input id="email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
          <FieldDescription>Vous recevrez un code à 6 chiffres, valable 10 minutes.</FieldDescription>
        </Field>
        {error && <FieldError>{error}</FieldError>}
        <Button type="submit" size="lg" disabled={loading}>
          Recevoir le code
        </Button>
        <Link href="/connexion" className="text-center text-sm font-semibold text-primary hover:underline">
          Retour à la connexion
        </Link>
      </FieldGroup>
    </form>
  );
}
