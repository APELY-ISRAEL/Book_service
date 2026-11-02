"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { api, ApiError, errorMessage, saveSession, type Session } from "@/lib/api";
import { isValidEmail } from "@/lib/validation";
import { PasswordInput } from "./password-input";

interface LoginFormProps {
  space: "admin" | "owner";
  /** Page opened once signed in. */
  redirectTo: string;
  forgotHref: string;
}

export function LoginForm({ space, redirectTo, forgotHref }: LoginFormProps) {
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
    if (space === "owner") return loginOwner();
    // API: POST /admin/auth/login, then keep the session.
    await new Promise((resolve) => setTimeout(resolve, 500));
    router.push(redirectTo);
  }

  async function loginOwner() {
    const address = email.trim();
    try {
      const session = await api<Session>("/auth/login", { method: "POST", body: { email: address, password } });
      if (session.user.role !== "PROPRIETAIRE") {
        setError("Cet espace est réservé aux propriétaires d'établissement.");
        setLoading(false);
        return;
      }
      saveSession(session);
      // This page stays mounted in the background: nothing must remain for the next visit.
      setPassword("");
      setLoading(false);
      router.push(redirectTo);
    } catch (err) {
      // 403: the account exists but its code was never entered.
      if (err instanceof ApiError && err.status === 403) {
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
            <Link href={forgotHref} className="text-sm font-semibold text-primary hover:underline">
              Mot de passe oublié ?
            </Link>
          </div>
          <PasswordInput id="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
        </Field>
        {error && <FieldError>{error}</FieldError>}
        <Button type="submit" size="lg" disabled={loading}>
          {loading ? "Connexion…" : "Se connecter"}
        </Button>
      </FieldGroup>
    </form>
  );
}
