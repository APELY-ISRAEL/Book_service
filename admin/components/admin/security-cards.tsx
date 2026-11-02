"use client";

import { useState, type FormEvent } from "react";
import { QRCodeSVG } from "qrcode.react";
import { PasswordInput } from "@/components/auth/password-input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { adminApi, errorMessage } from "@/lib/api";
import { useApi } from "@/lib/use-api";
import type { Admin, OpenSession } from "@/types/admin";
import { useAdmin } from "./admin-context";

const INVALID_CODE = "Ce code est incorrect ou a expiré.";

export function TwoFactorCard() {
  const { admin, setAdmin } = useAdmin();
  const [setup, setSetup] = useState<{ secret: string; otpauthUrl: string } | null>(null);
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  async function start() {
    setError("");
    try {
      setSetup(await adminApi<{ secret: string; otpauthUrl: string }>("/admin/me/2fa/setup", { method: "POST" }));
    } catch (err) {
      setError(errorMessage(err));
    }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!/^\d{6}$/.test(code)) return setError("Le code contient 6 chiffres.");
    setError("");
    try {
      const updated = admin.twoFactorEnabled
        ? await adminApi<Admin>("/admin/me/2fa/disable", { method: "POST", body: { password, code }, checksCredentials: true })
        : await adminApi<Admin>("/admin/me/2fa/enable", { method: "POST", body: { code } });
      setAdmin(updated);
      setSetup(null);
      setCode("");
      setPassword("");
    } catch (err) {
      setError(errorMessage(err, { 400: INVALID_CODE, 401: "Le mot de passe est incorrect." }));
    }
  }

  const codeField = (
    <Field>
      <FieldLabel htmlFor="two-factor-code">Code à 6 chiffres</FieldLabel>
      <Input id="two-factor-code" inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))} />
    </Field>
  );

  return (
    <Card>
      <CardHeader>
        <CardTitle>Double authentification {admin.twoFactorEnabled && <Badge variant="secondary">Activée</Badge>}</CardTitle>
        <CardDescription>Un code est demandé à chaque nouvelle connexion.</CardDescription>
      </CardHeader>
      <CardContent>
        {admin.twoFactorEnabled ? (
          <form onSubmit={submit} noValidate>
            <FieldGroup>
              <Field>
                <FieldLabel htmlFor="two-factor-password">Mot de passe</FieldLabel>
                <PasswordInput id="two-factor-password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
              </Field>
              {codeField}
              {error && <FieldError>{error}</FieldError>}
              <Button type="submit" variant="outline" className="self-end">
                Désactiver
              </Button>
            </FieldGroup>
          </form>
        ) : (
          <div className="flex flex-col items-start gap-3">
            <p className="text-sm text-muted-foreground">Fortement recommandée pour les comptes administrateurs.</p>
            {error && !setup && <FieldError>{error}</FieldError>}
            <Button onClick={start}>Activer la double authentification</Button>
          </div>
        )}
      </CardContent>

      <Dialog open={setup !== null} onOpenChange={(open) => !open && setSetup(null)}>
        <DialogContent className="max-h-[90svh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Activer la double authentification</DialogTitle>
            <DialogDescription>Scannez ce code avec Google Authenticator ou une application équivalente, puis saisissez le code affiché.</DialogDescription>
          </DialogHeader>
          {setup && (
            <form id="two-factor-setup" onSubmit={submit} noValidate>
              <FieldGroup>
                {/* Drawn in the browser: the secret never goes to a third-party QR service. */}
                <div className="mx-auto rounded-lg bg-white p-3" role="img" aria-label="QR code de double authentification">
                  <QRCodeSVG value={setup.otpauthUrl} size={180} />
                </div>
                <Field>
                  <FieldLabel>Impossible de scanner ? Saisissez cette clé</FieldLabel>
                  <code className="rounded-lg bg-muted p-3 text-sm break-all">{setup.secret}</code>
                </Field>
                {codeField}
                {error && <FieldError>{error}</FieldError>}
              </FieldGroup>
            </form>
          )}
          <DialogFooter>
            <Button type="submit" form="two-factor-setup">
              Confirmer et activer
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Card>
  );
}

/** "Chrome · Windows" from the stored user agent. */
export function deviceName(userAgent: string) {
  const browser = /Edg\//.test(userAgent) ? "Edge" : /Firefox\//.test(userAgent) ? "Firefox" : /Chrome\//.test(userAgent) ? "Chrome" : /Safari\//.test(userAgent) ? "Safari" : null;
  const system = /Windows/.test(userAgent) ? "Windows" : /Android/.test(userAgent) ? "Android" : /iPhone|iPad/.test(userAgent) ? "iOS" : /Mac OS/.test(userAgent) ? "macOS" : /Linux/.test(userAgent) ? "Linux" : null;
  return browser && system ? `${browser} · ${system}` : "Appareil inconnu";
}

export function SessionsCard() {
  const { data: sessions, error: loadError, reload } = useApi<OpenSession[]>("/admin/me/sessions", undefined, adminApi);
  const [error, setError] = useState("");

  async function revoke(path: string) {
    setError("");
    try {
      await adminApi<unknown>(path, { method: "DELETE" });
      reload();
    } catch (err) {
      setError(errorMessage(err));
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Sessions ouvertes</CardTitle>
        <CardDescription>Les appareils connectés à votre compte.</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        {!sessions && !loadError && <p className="text-sm text-muted-foreground">Chargement…</p>}
        {(loadError || error) && <FieldError>{loadError || error}</FieldError>}
        {sessions?.map((session) => (
          <div key={session.id} className="flex items-center justify-between gap-3 rounded-lg border p-3 text-sm">
            <div>
              <p className="font-bold">
                {deviceName(session.device)} {session.isCurrent && <Badge variant="secondary">Cet appareil</Badge>}
              </p>
              <p className="text-muted-foreground">
                {session.place ?? session.ip} · {new Date(session.lastSeenAt).toLocaleString("fr-FR", { dateStyle: "short", timeStyle: "short" })}
              </p>
            </div>
            {!session.isCurrent && (
              <Button variant="ghost" size="sm" className="text-destructive" onClick={() => revoke(`/admin/me/sessions/${session.id}`)}>
                Déconnecter
              </Button>
            )}
          </div>
        ))}
        {sessions && sessions.length > 1 && (
          <Button variant="outline" onClick={() => revoke("/admin/me/sessions")}>
            Déconnecter tous les autres appareils
          </Button>
        )}
      </CardContent>
    </Card>
  );
}
