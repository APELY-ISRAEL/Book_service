"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { api, errorMessage } from "@/lib/api";
import { PasswordInput } from "@/components/auth/password-input";

/** `?email=` + the 6-digit code received by email. */
export function OwnerResetPasswordForm() {
  const email = useSearchParams().get("email");
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!/^\d{6}$/.test(code)) return setError("Le code contient 6 chiffres.");
    // Min 6 characters: `ResetPasswordRequest` on the API.
    if (password.length < 6) return setError("6 caractères minimum.");
    if (password !== confirm) return setError("Les deux mots de passe ne correspondent pas.");
    setError("");
    setLoading(true);
    try {
      await api("/auth/reset-password", { method: "POST", body: { email, code, newPassword: password } });
      setDone(true);
    } catch (err) {
      setError(errorMessage(err, { 400: "Ce code est incorrect ou a expiré." }));
    }
    setLoading(false);
  }

  if (done) {
    return (
      <div className="flex flex-col gap-4">
        <p role="status" className="rounded-lg border bg-card p-4 text-sm">
          Votre mot de passe est modifié. Vous pouvez vous connecter.
        </p>
        <Button
          render={<Link href="/connexion" />}
          nativeButton={false}
          onClick={() => {
            setCode("");
            setPassword("");
            setConfirm("");
            setDone(false);
          }}
        >
          Se connecter
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <FieldGroup>
        <Field>
          <FieldLabel htmlFor="code">Code reçu par e-mail</FieldLabel>
          <Input id="code" inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))} />
          {email && <FieldDescription>Envoyé à {email}</FieldDescription>}
        </Field>
        <Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field>
              <FieldLabel htmlFor="password">Nouveau mot de passe</FieldLabel>
              <PasswordInput id="password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} />
            </Field>
            <Field>
              <FieldLabel htmlFor="confirm">Confirmer le mot de passe</FieldLabel>
              <PasswordInput id="confirm" autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} />
            </Field>
          </div>
          <FieldDescription>6 caractères minimum.</FieldDescription>
        </Field>
        {error && <FieldError>{error}</FieldError>}
        <Button type="submit" size="lg" disabled={loading}>
          Enregistrer
        </Button>
        <Link href="/connexion" className="text-center text-sm font-semibold text-primary hover:underline">
          Retour à la connexion
        </Link>
      </FieldGroup>
    </form>
  );
}
