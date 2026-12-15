"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { adminApi, ApiError, errorMessage, saveAdminSession, type AdminSession } from "@/lib/api";
import { isValidEmail } from "@/lib/validation";
import { PasswordInput } from "./password-input";
import { toast } from "sonner";

function loginError(err: unknown) {
  if (err instanceof ApiError && err.message === "Invalid two-factor code") return "Ce code est incorrect ou a expiré.";
  if (err instanceof ApiError && err.message === "Your admin account is not active") {
    return "Ce compte n'est pas actif : il a été désactivé, ou l'invitation n'a pas encore été acceptée.";
  }
  return errorMessage(err, { 401: "Adresse e-mail ou mot de passe incorrect." });
}

/** Console login: Super Admin and Administrateur. */
export function AdminLoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  // With two-factor authentication, the API asks for the code after the password.
  const [needsCode, setNeedsCode] = useState(false);
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!isValidEmail(email) || !password) return setError("Saisissez votre adresse e-mail et votre mot de passe.");
    if (needsCode && !/^\d{6}$/.test(code)) return setError("Le code contient 6 chiffres.");
    setError("");
    setLoading(true);
    try {
      const session = await adminApi<AdminSession>("/admin/auth/login", {
        method: "POST",
        body: { email: email.trim(), password, ...(needsCode ? { totpCode: code } : {}) },
        checksCredentials: true,
      });
      saveAdminSession(session);
      // This page stays mounted in the background: nothing must remain for the next visit.
      setPassword("");
      setCode("");
      setNeedsCode(false);
      setLoading(false);
      toast.success("Connexion réussie", { description: "Bienvenue sur Sérénité RDV." });
      router.push("/");
    } catch (err) {
      setLoading(false);
      if (err instanceof ApiError && err.message === "Two-factor code required") return setNeedsCode(true);
      setError(loginError(err));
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
            <Link href="/forgot-password" className="text-sm font-semibold text-primary hover:underline">
              Mot de passe oublié ?
            </Link>
          </div>
          <PasswordInput id="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
        </Field>
        {needsCode && (
          <Field>
            <FieldLabel htmlFor="totp-code">Code de double authentification</FieldLabel>
            <Input
              id="totp-code"
              inputMode="numeric"
              autoComplete="one-time-code"
              autoFocus
              maxLength={6}
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
            />
            <FieldDescription>Ouvrez votre application d&apos;authentification.</FieldDescription>
          </Field>
        )}
        {error && <FieldError>{error}</FieldError>}
        <Button type="submit" size="lg" disabled={loading}>
          {loading ? "Connexion…" : "Se connecter"}
        </Button>
      </FieldGroup>
    </form>
  );
}
