"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { isValidPhone, PhoneInput } from "@/components/phone-input";
import { Button } from "@/components/ui/button";
import { SocialLogin } from "@/components/auth/social-login";
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { api, errorMessage } from "@/lib/api";
import { isStrongPassword, isValidEmail, STRONG_PASSWORD_HINT } from "@/lib/validation";
import { PasswordInput } from "@/components/auth/password-input";

const EMPTY = { firstName: "", lastName: "", email: "", phone: "", password: "", confirm: "" };

export function SignupForm() {
  const router = useRouter();
  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  /** Functional update: a browser autofill changes several fields at once. */
  function setField(key: keyof typeof EMPTY, value: string) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  function field(key: "firstName" | "lastName", label: string, autoComplete: string) {
    return (
      <Field>
        <FieldLabel htmlFor={key}>{label}</FieldLabel>
        <Input id={key} autoComplete={autoComplete} value={form[key]} onChange={(e) => setField(key, e.target.value)} />
      </Field>
    );
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!form.firstName.trim() || !form.lastName.trim()) return setError("Saisissez votre prénom et votre nom.");
    if (!isValidEmail(form.email)) return setError("Saisissez une adresse e-mail valide.");
    if (!isValidPhone(form.phone)) return setError("Saisissez un numéro de téléphone valide pour le pays choisi.");
    if (!isStrongPassword(form.password)) return setError(STRONG_PASSWORD_HINT);
    if (form.password !== form.confirm) return setError("Les deux mots de passe ne correspondent pas.");

    setError("");
    setLoading(true);
    const email = form.email.trim();
    try {
      await api("/auth/signup", {
        method: "POST",
        body: {
          firstName: form.firstName.trim(),
          lastName: form.lastName.trim(),
          email,
          phone: form.phone,
          password: form.password,
          role: "PROPRIETAIRE",
        },
      });
      // This page stays mounted in the background: nothing must remain for the next visit.
      setForm(EMPTY);
      router.push(`/activation?email=${encodeURIComponent(email)}`);
    } catch (err) {
      setError(errorMessage(err, { 409: "Cet e-mail ou ce numéro de téléphone est déjà utilisé." }));
    }
    setLoading(false);
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <FieldGroup>
        <div className="grid gap-4 sm:grid-cols-2">
          {field("firstName", "Prénom", "given-name")}
          {field("lastName", "Nom", "family-name")}
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field>
            <FieldLabel htmlFor="email">Adresse e-mail</FieldLabel>
            <Input id="email" type="email" autoComplete="username" value={form.email} onChange={(e) => setField("email", e.target.value)} />
          </Field>
          <Field>
            <FieldLabel htmlFor="phone">Téléphone</FieldLabel>
            <PhoneInput id="phone" value={form.phone} onChange={(phone) => setField("phone", phone)} />
          </Field>
        </div>
        <Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field>
              <FieldLabel htmlFor="password">Mot de passe</FieldLabel>
              <PasswordInput id="password" autoComplete="new-password" value={form.password} onChange={(e) => setField("password", e.target.value)} />
            </Field>
            <Field>
              <FieldLabel htmlFor="confirm">Confirmer le mot de passe</FieldLabel>
              <PasswordInput id="confirm" autoComplete="new-password" value={form.confirm} onChange={(e) => setField("confirm", e.target.value)} />
            </Field>
          </div>
          <FieldDescription>{STRONG_PASSWORD_HINT}</FieldDescription>
        </Field>
        {error && <FieldError>{error}</FieldError>}
        <Button type="submit" size="lg" disabled={loading}>
          {loading ? "Création…" : "Créer mon compte"}
        </Button>
        <SocialLogin />
      </FieldGroup>
    </form>
  );
}
