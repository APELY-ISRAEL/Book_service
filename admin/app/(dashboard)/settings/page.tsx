"use client";

import { useState, type FormEvent } from "react";
import { PasswordInput } from "@/components/auth/password-input";
import { AvatarUpload } from "@/components/avatar-upload";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, FieldContent, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { initials } from "@/lib/format";
import { isStrongPassword, STRONG_PASSWORD_HINT } from "@/lib/validation";
import { ADMIN_SESSIONS, CURRENT_ADMIN, PLATFORM_SETTINGS } from "@/mocks/admin";

const TIMEZONES = [
  { value: "Europe/Paris", label: "Europe/Paris (UTC+1/+2)" },
  { value: "Africa/Lome", label: "Africa/Lomé (UTC)" },
  { value: "UTC", label: "UTC" },
];
const LANGUAGES = [
  { value: "fr", label: "Français" },
  { value: "en", label: "English" },
];

export default function SettingsPage() {
  const isSuperAdmin = CURRENT_ADMIN.role === "super_admin";
  const [profile, setProfile] = useState({
    firstName: CURRENT_ADMIN.firstName,
    lastName: CURRENT_ADMIN.lastName,
    email: CURRENT_ADMIN.email,
    phoneNumber: CURRENT_ADMIN.phoneNumber ?? "",
  });
  const [passwords, setPasswords] = useState({ current: "", next: "" });
  const [twoFactor, setTwoFactor] = useState(true);
  const [sessions, setSessions] = useState(ADMIN_SESSIONS);
  const [platform, setPlatform] = useState(PLATFORM_SETTINGS);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    // API: PATCH /admin/me { firstName, lastName, email, phoneNumber }
    setMessage("Profil enregistré.");
  }

  function savePassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!passwords.current || !isStrongPassword(passwords.next)) return setError(STRONG_PASSWORD_HINT);
    // API: PATCH /admin/me/password { currentPassword, newPassword }
    setError("");
    setPasswords({ current: "", next: "" });
    setMessage("Mot de passe modifié.");
  }

  function savePlatform(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    // API: platform settings (route to come).
    setMessage("Paramètres de la plateforme enregistrés.");
  }

  return (
    <>
      <div>
        <h1 className="text-2xl font-extrabold">Paramètres</h1>
        <p className="text-muted-foreground">Votre compte administrateur et la configuration de la plateforme.</p>
      </div>
      {message && (
        <p role="status" className="text-sm font-semibold text-success">
          {message}
        </p>
      )}

      <Tabs defaultValue="compte" onValueChange={() => setMessage("")}>
        <TabsList>
          <TabsTrigger value="compte">Compte</TabsTrigger>
          <TabsTrigger value="securite">Sécurité</TabsTrigger>
          {isSuperAdmin && <TabsTrigger value="plateforme">Plateforme</TabsTrigger>}
        </TabsList>

        {/* ── Compte ── */}
        <TabsContent value="compte" className="grid gap-4 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Profil</CardTitle>
              <CardDescription>Visible par les autres administrateurs.</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={saveProfile}>
                <FieldGroup>
                  <AvatarUpload initials={initials(`${profile.firstName} ${profile.lastName}`)} />
                  <div className="grid grid-cols-2 gap-4">
                    <Field>
                      <FieldLabel htmlFor="first-name">Prénom</FieldLabel>
                      <Input id="first-name" value={profile.firstName} onChange={(e) => setProfile({ ...profile, firstName: e.target.value })} />
                    </Field>
                    <Field>
                      <FieldLabel htmlFor="last-name">Nom</FieldLabel>
                      <Input id="last-name" value={profile.lastName} onChange={(e) => setProfile({ ...profile, lastName: e.target.value })} />
                    </Field>
                  </div>
                  <Field>
                    <FieldLabel htmlFor="email">Adresse e-mail</FieldLabel>
                    <Input id="email" type="email" value={profile.email} onChange={(e) => setProfile({ ...profile, email: e.target.value })} />
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="phone">Téléphone</FieldLabel>
                    <Input id="phone" type="tel" placeholder="+33 6 12 34 56 78" value={profile.phoneNumber} onChange={(e) => setProfile({ ...profile, phoneNumber: e.target.value })} />
                  </Field>
                  <Button type="submit" className="self-end">
                    Enregistrer
                  </Button>
                </FieldGroup>
              </form>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Mot de passe</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={savePassword} noValidate>
                <FieldGroup>
                  <Field>
                    <FieldLabel htmlFor="current-password">Mot de passe actuel</FieldLabel>
                    <PasswordInput id="current-password" autoComplete="current-password" value={passwords.current} onChange={(e) => setPasswords({ ...passwords, current: e.target.value })} />
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="new-password">Nouveau mot de passe</FieldLabel>
                    <PasswordInput id="new-password" autoComplete="new-password" value={passwords.next} onChange={(e) => setPasswords({ ...passwords, next: e.target.value })} />
                    <FieldDescription>{STRONG_PASSWORD_HINT}</FieldDescription>
                  </Field>
                  {error && <FieldError>{error}</FieldError>}
                  <Button type="submit" className="self-end">
                    Changer le mot de passe
                  </Button>
                </FieldGroup>
              </form>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ── Sécurité ── */}
        <TabsContent value="securite" className="grid gap-4 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Double authentification</CardTitle>
              <CardDescription>Un code est demandé à chaque nouvelle connexion.</CardDescription>
            </CardHeader>
            <CardContent>
              {/* API: two-factor authentication (route to come). */}
              <Field orientation="horizontal">
                <FieldContent>
                  <FieldLabel htmlFor="two-factor">Activer la double authentification</FieldLabel>
                  <FieldDescription>Fortement recommandée pour les comptes administrateurs.</FieldDescription>
                </FieldContent>
                <Switch id="two-factor" checked={twoFactor} onCheckedChange={setTwoFactor} />
              </Field>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Sessions ouvertes</CardTitle>
              <CardDescription>Les appareils connectés à votre compte.</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-3">
              {sessions.map((session) => (
                <div key={session.id} className="flex items-center justify-between gap-3 rounded-lg border p-3 text-sm">
                  <div>
                    <p className="font-bold">
                      {session.device} {session.current && <Badge variant="secondary">Cet appareil</Badge>}
                    </p>
                    <p className="text-muted-foreground">
                      {session.place} · {session.when}
                    </p>
                  </div>
                  {!session.current && (
                    // API: revoke a session (route to come).
                    <Button variant="ghost" size="sm" className="text-destructive" onClick={() => setSessions(sessions.filter((s) => s.id !== session.id))}>
                      Déconnecter
                    </Button>
                  )}
                </div>
              ))}
              {sessions.length > 1 && (
                <Button variant="outline" onClick={() => setSessions(sessions.filter((session) => session.current))}>
                  Déconnecter tous les autres appareils
                </Button>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* ── Plateforme (Super Admin) ── */}
        {isSuperAdmin && (
          <TabsContent value="plateforme">
            <Card className="max-w-3xl">
              <CardHeader>
                <CardTitle>Plateforme</CardTitle>
                <CardDescription>S&apos;applique à tous les établissements. Réservé au Super Admin.</CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={savePlatform}>
                  <FieldGroup>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <Field>
                        <FieldLabel htmlFor="platform-name">Nom de la plateforme</FieldLabel>
                        <Input id="platform-name" value={platform.name} onChange={(e) => setPlatform({ ...platform, name: e.target.value })} />
                      </Field>
                      <Field>
                        <FieldLabel htmlFor="support-email">E-mail du support</FieldLabel>
                        <Input id="support-email" type="email" value={platform.supportEmail} onChange={(e) => setPlatform({ ...platform, supportEmail: e.target.value })} />
                      </Field>
                      <Field>
                        <FieldLabel htmlFor="timezone">Fuseau horaire par défaut</FieldLabel>
                        <Select items={TIMEZONES} value={platform.timezone} onValueChange={(timezone) => timezone && setPlatform({ ...platform, timezone })}>
                          <SelectTrigger id="timezone" className="w-full">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {TIMEZONES.map((item) => (
                              <SelectItem key={item.value} value={item.value}>
                                {item.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </Field>
                      <Field>
                        <FieldLabel htmlFor="language">Langue par défaut</FieldLabel>
                        <Select items={LANGUAGES} value={platform.language} onValueChange={(language) => language && setPlatform({ ...platform, language })}>
                          <SelectTrigger id="language" className="w-full">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {LANGUAGES.map((item) => (
                              <SelectItem key={item.value} value={item.value}>
                                {item.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </Field>
                    </div>
                    <Field orientation="horizontal">
                      <FieldContent>
                        <FieldLabel htmlFor="maintenance">Mode maintenance</FieldLabel>
                        <FieldDescription>Les réservations sont suspendues sur toute la plateforme.</FieldDescription>
                      </FieldContent>
                      <Switch id="maintenance" checked={platform.maintenance} onCheckedChange={(maintenance) => setPlatform({ ...platform, maintenance })} />
                    </Field>
                    {platform.maintenance && (
                      <p role="alert" className="rounded-lg bg-warning-soft p-3 text-sm font-semibold text-warning">
                        Dès l&apos;enregistrement, plus aucun client ne pourra réserver. Pensez à prévenir les établissements.
                      </p>
                    )}
                    <Button type="submit" className="self-end">
                      Enregistrer
                    </Button>
                  </FieldGroup>
                </form>
              </CardContent>
            </Card>
          </TabsContent>
        )}
      </Tabs>
    </>
  );
}
