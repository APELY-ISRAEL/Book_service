"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { api, errorMessage } from "@/lib/api";
import { isStrongPassword, STRONG_PASSWORD_HINT } from "@/lib/validation";
import { PasswordInput } from "./password-input";

interface ResetPasswordFormProps {
  /**
   * admin-reset / activate: `?token=` from the email link (admins).
   * owner: `?email=` + the 6-digit code received by email.
   */
  mode: "admin-reset" | "activate" | "owner";
}

export function ResetPasswordForm({ mode }: ResetPasswordFormProps) {
  const params = useSearchParams();
  const token = params.get("token");
  const email = params.get("email");
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const isOwner = mode === "owner";
  const loginHref = isOwner ? "/connexion" : "/login";

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isOwner && !/^\d{6}$/.test(code)) return setError("Le code contient 6 chiffres.");
    // Owners: min 6 characters (`ResetPasswordRequest`); admins: `strongPassword`.
    if (isOwner ? password.length < 6 : !isStrongPassword(password)) {
      return setError(isOwner ? "6 caractères minimum." : STRONG_PASSWORD_HINT);
    }
    if (password !== confirm) return setError("Les deux mots de passe ne correspondent pas.");
    setError("");
    if (isOwner) {
      try {
        await api("/auth/reset-password", { method: "POST", body: { email, code, newPassword: password } });
        setDone(true);
      } catch (err) {
        setError(errorMessage(err, { 400: "Ce code est incorrect ou a expiré." }));
      }
      return;
    }
    // API: POST /admin/auth/reset-password { token, newPassword }, /admin/auth/activate { token, password }.
    await new Promise((resolve) => setTimeout(resolve, 500));
    setDone(true);
  }

  if (!isOwner && !token) {
    return (
      <div className="flex flex-col gap-4">
        <p role="alert" className="rounded-lg border bg-card p-4 text-sm">
          Ce lien est invalide ou a expiré. {mode === "activate" ? "Demandez une nouvelle invitation à un Super Admin." : "Faites une nouvelle demande."}
        </p>
        <Button variant="outline" render={<Link href={mode === "activate" ? "/login" : "/forgot-password"} />} nativeButton={false}>
          {mode === "activate" ? "Retour à la connexion" : "Nouvelle demande"}
        </Button>
      </div>
    );
  }

  if (done) {
    return (
      <div className="flex flex-col gap-4">
        <p role="status" className="rounded-lg border bg-card p-4 text-sm">
          {mode === "activate" ? "Votre compte est activé." : "Votre mot de passe est modifié."} Vous pouvez vous connecter.
        </p>
        <Button
          render={<Link href={loginHref} />}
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
        {isOwner && (
          <Field>
            <FieldLabel htmlFor="code">Code reçu par e-mail</FieldLabel>
            <Input
              id="code"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
            />
            {email && <FieldDescription>Envoyé à {email}</FieldDescription>}
          </Field>
        )}
        <Field>
          <FieldLabel htmlFor="password">Nouveau mot de passe</FieldLabel>
          <PasswordInput id="password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} />
          <FieldDescription>{isOwner ? "6 caractères minimum." : STRONG_PASSWORD_HINT}</FieldDescription>
        </Field>
        <Field>
          <FieldLabel htmlFor="confirm">Confirmer le mot de passe</FieldLabel>
          <PasswordInput id="confirm" autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} />
        </Field>
        {error && <FieldError>{error}</FieldError>}
        <Button type="submit" size="lg">
          {mode === "activate" ? "Activer mon compte" : "Enregistrer"}
        </Button>
        <Link href={loginHref} className="text-center text-sm font-semibold text-primary hover:underline">
          Retour à la connexion
        </Link>
      </FieldGroup>
    </form>
  );
}
