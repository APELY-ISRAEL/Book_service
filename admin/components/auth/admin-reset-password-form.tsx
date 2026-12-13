"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { adminApi, errorMessage } from "@/lib/api";
import { isStrongPassword, STRONG_PASSWORD_HINT } from "@/lib/validation";
import { PasswordInput } from "./password-input";

interface AdminResetPasswordFormProps {
  /** From the email link `?token=`: forgotten password, or invitation to accept. */
  mode: "reset" | "activate";
}

export function AdminResetPasswordForm({ mode }: AdminResetPasswordFormProps) {
  const token = useSearchParams().get("token");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const [loading, setLoading] = useState(false);
  const activating = mode === "activate";
  // A link already used (account activated), replaced by a newer one or expired is refused up front.
  const [linkState, setLinkState] = useState<"checking" | "valid" | "invalid">("checking");

  useEffect(() => {
    if (!token) return;
    let cancelled = false;
    adminApi("/admin/auth/check-link", {
      method: "POST",
      body: { token, purpose: activating ? "activation" : "password_reset" },
    })
      .then(() => !cancelled && setLinkState("valid"))
      .catch(() => !cancelled && setLinkState("invalid"));
    return () => {
      cancelled = true;
    };
  }, [token, activating]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!isStrongPassword(password)) return setError(STRONG_PASSWORD_HINT);
    if (password !== confirm) return setError("Les deux mots de passe ne correspondent pas.");
    setError("");
    setLoading(true);
    try {
      if (activating) await adminApi("/admin/auth/activate", { method: "POST", body: { token, password } });
      else await adminApi("/admin/auth/reset-password", { method: "POST", body: { token, newPassword: password } });
      setDone(true);
    } catch (err) {
      setError(errorMessage(err, { 400: "Ce lien est invalide ou a expiré." }));
    }
    setLoading(false);
  }

  if (!done && token && linkState === "checking") {
    return <p className="text-sm text-muted-foreground">Vérification du lien…</p>;
  }

  if (!token || (!done && linkState === "invalid")) {
    return (
      <div className="flex flex-col gap-4">
        <p role="alert" className="rounded-lg border bg-card p-4 text-sm">
          {activating
            ? "Ce lien d'invitation n'est plus utilisable : le compte est déjà activé, ou le lien a expiré ou été remplacé. Connectez-vous, ou demandez une nouvelle invitation à un Super Admin."
            : "Ce lien est invalide ou a expiré. Faites une nouvelle demande."}
        </p>
        <Button variant="outline" render={<Link href={activating ? "/login" : "/forgot-password"} />} nativeButton={false}>
          {activating ? "Retour à la connexion" : "Nouvelle demande"}
        </Button>
      </div>
    );
  }

  if (done) {
    return (
      <div className="flex flex-col gap-4">
        <p role="status" className="rounded-lg border bg-card p-4 text-sm">
          {activating ? "Votre compte est activé." : "Votre mot de passe est modifié."} Vous pouvez vous connecter.
        </p>
        <Button
          render={<Link href="/login" />}
          nativeButton={false}
          onClick={() => {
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
          <FieldDescription>{STRONG_PASSWORD_HINT}</FieldDescription>
        </Field>
        {error && <FieldError>{error}</FieldError>}
        <Button type="submit" size="lg" disabled={loading}>
          {activating ? "Activer mon compte" : "Enregistrer"}
        </Button>
        <Link href="/login" className="text-center text-sm font-semibold text-primary hover:underline">
          Retour à la connexion
        </Link>
      </FieldGroup>
    </form>
  );
}
