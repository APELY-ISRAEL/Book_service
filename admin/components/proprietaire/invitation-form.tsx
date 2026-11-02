"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { PasswordInput } from "@/components/auth/password-input";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { api, clearSession, errorMessage, saveSession, type Session } from "@/lib/api";
import { useApi } from "@/lib/use-api";

interface Preview {
  shopName: string;
  email: string;
}

const ROLE_INVALID = "Cette invitation n'est plus valable : demandez-en une nouvelle à l'établissement.";

/** Opened from the invitation email: `?token=`. The member signs in, then joins the team. */
export function InvitationForm() {
  const token = useSearchParams().get("token");
  if (!token) return <p role="alert" className="rounded-lg border bg-card p-4 text-sm">{ROLE_INVALID}</p>;
  return <AcceptInvitation token={token} />;
}

function AcceptInvitation({ token }: { token: string }) {
  const [query] = useState(() => ({ token }));
  const { data: preview, error: loadError } = useApi<Preview>("/invitations/preview", query);
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  async function accept(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!preview || !password) return setError("Saisissez votre mot de passe.");
    setError("");
    try {
      const session = await api<Session>("/auth/login", { method: "POST", body: { email: preview.email, password }, checksCredentials: true });
      saveSession(session);
      await api("/invitations/accept", { method: "POST", body: { token } });
      // Only owners have a space here: a member's session stays in the mobile app.
      if (session.user.role !== "PROPRIETAIRE") clearSession();
      setPassword("");
      setDone(true);
    } catch (err) {
      setError(errorMessage(err, { 401: "Mot de passe incorrect.", 403: "Cette invitation a été envoyée à une autre adresse.", 409: "Vous faites déjà partie de cette équipe.", 410: ROLE_INVALID }));
    }
  }

  if (loadError) return <p role="alert" className="rounded-lg border bg-card p-4 text-sm">{ROLE_INVALID}</p>;
  if (!preview) return <p className="text-muted-foreground">Chargement…</p>;
  if (done) {
    return (
      <p role="status" className="rounded-lg border bg-card p-4 text-sm">
        Vous faites maintenant partie de l&apos;équipe de <strong>{preview.shopName}</strong>.
      </p>
    );
  }

  return (
    <form onSubmit={accept} noValidate>
      <FieldGroup>
        <p className="text-sm">
          <strong>{preview.shopName}</strong> vous invite à rejoindre son équipe.
        </p>
        <Field>
          <FieldLabel htmlFor="email">Adresse e-mail</FieldLabel>
          <Input id="email" type="email" value={preview.email} disabled />
        </Field>
        <Field>
          <FieldLabel htmlFor="password">Mot de passe</FieldLabel>
          <PasswordInput id="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
        </Field>
        {error && <FieldError>{error}</FieldError>}
        <Button type="submit" size="lg">
          Rejoindre l&apos;équipe
        </Button>
        <p className="text-center text-sm text-muted-foreground">
          Pas encore de compte ?{" "}
          <Link href="/inscription" className="font-semibold text-primary hover:underline">
            Créez-le avec cette adresse
          </Link>
          , puis rouvrez ce lien.
        </p>
      </FieldGroup>
    </form>
  );
}
