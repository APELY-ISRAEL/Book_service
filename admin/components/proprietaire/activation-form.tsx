"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { api, errorMessage } from "@/lib/api";

export function ActivationForm() {
  const email = useSearchParams().get("email");
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!/^\d{6}$/.test(code)) return setError("Le code contient 6 chiffres.");
    setError("");
    setNotice("");
    setLoading(true);
    try {
      await api("/auth/activate-account", { method: "POST", body: { email, code } });
      setDone(true);
    } catch (err) {
      setError(errorMessage(err, { 400: "Ce code est incorrect ou a expiré.", 403: "Ce compte a été désactivé : contactez l'équipe Sérénité RDV.", 409: "Ce compte est déjà activé : vous pouvez vous connecter." }));
    }
    setLoading(false);
  }

  async function resend() {
    setError("");
    setNotice("");
    try {
      await api("/auth/resend-otp", { method: "POST", body: { email, purpose: "register" } });
      setNotice("Un nouveau code vient de vous être envoyé.");
    } catch (err) {
      setError(errorMessage(err, { 429: "Patientez un instant avant de redemander un code." }));
    }
  }

  if (!email) {
    return (
      <div className="flex flex-col gap-4">
        <p role="alert" className="rounded-lg border bg-card p-4 text-sm">
          Ce lien est incomplet : reconnectez-vous pour recevoir un code.
        </p>
        <Button variant="outline" render={<Link href="/connexion" />} nativeButton={false}>
          Retour à la connexion
        </Button>
      </div>
    );
  }

  if (done) {
    return (
      <div className="flex flex-col gap-4">
        <p role="status" className="rounded-lg border bg-card p-4 text-sm">
          Votre compte est activé. Vous pouvez vous connecter.
        </p>
        <Button
          render={<Link href="/connexion" />}
          nativeButton={false}
          onClick={() => {
            setCode("");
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
          <Input
            id="code"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={6}
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
          />
          <FieldDescription>Envoyé à {email}</FieldDescription>
        </Field>
        {error && <FieldError>{error}</FieldError>}
        {notice && (
          <p role="status" className="text-sm font-semibold text-success">
            {notice}
          </p>
        )}
        <Button type="submit" size="lg" disabled={loading}>
          {loading ? "Activation…" : "Activer mon compte"}
        </Button>
        <Button type="button" variant="outline" onClick={resend}>
          Renvoyer le code
        </Button>
      </FieldGroup>
    </form>
  );
}
