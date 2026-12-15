"use client";

import { useState, type FormEvent } from "react";
import { PasswordInput } from "@/components/auth/password-input";
import { useAdmin } from "@/components/admin/admin-context";
import { SessionsCard, TwoFactorCard } from "@/components/admin/security-cards";
import { AvatarUpload } from "@/components/avatar-upload";
import { isValidPhone, PhoneInput } from "@/components/phone-input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, FieldContent, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { adminApi, errorMessage } from "@/lib/api";
import { initials } from "@/lib/format";
import { isStrongPassword, STRONG_PASSWORD_HINT } from "@/lib/validation";
import { useApi } from "@/lib/use-api";
import type { Admin, PlatformSettings } from "@/types/admin";
import { toast } from "sonner";
import { DisplayPreferencesCard } from "@/components/display-preferences-card";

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
  const { admin, isSuperAdmin, setAdmin } = useAdmin();
  const [profile, setProfile] = useState({
    firstName: admin.firstName,
    lastName: admin.lastName,
    phoneNumber: admin.phoneNumber ?? "",
  });
  const [passwords, setPasswords] = useState({ current: "", next: "" });
  const { data: platform } = useApi<PlatformSettings>("/admin/settings", undefined, adminApi);
  // Success messages appear as a green toast.
  const setMessage = (text: string) => {
    if (text) toast.success(text);
  };
  const [profileError, setProfileError] = useState("");
  const [error, setError] = useState("");

  async function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    setProfileError("");
    const { firstName, lastName, phoneNumber } = profile;
    if (phoneNumber && !isValidPhone(phoneNumber)) return setProfileError("Ce numéro de téléphone n'est pas valide pour le pays choisi.");
    try {
      const updated = await adminApi<Admin>("/admin/me", {
        method: "PATCH",
        body: { firstName: firstName.trim(), lastName: lastName.trim(), ...(phoneNumber ? { phoneNumber } : {}) },
      });
      setAdmin(updated);
      setMessage("Profil enregistré.");
    } catch (err) {
      setProfileError(errorMessage(err, { 409: "Ce numéro de téléphone est déjà utilisé." }));
    }
  }

  async function savePassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    if (!passwords.current || !isStrongPassword(passwords.next)) return setError(STRONG_PASSWORD_HINT);
    setError("");
    try {
      await adminApi("/admin/me/password", {
        method: "PATCH",
        body: { currentPassword: passwords.current, newPassword: passwords.next },
        checksCredentials: true,
      });
      setPasswords({ current: "", next: "" });
      setMessage("Mot de passe modifié.");
    } catch (err) {
      setError(errorMessage(err, { 401: "Le mot de passe actuel est incorrect." }));
    }
  }

  return (
    <>
      <div>
        <h1 className="text-2xl font-extrabold">Paramètres</h1>
        <p className="text-muted-foreground">Votre compte administrateur et la configuration de la plateforme.</p>
      </div>
      <Tabs defaultValue="compte">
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
                  <AvatarUpload space="admin" initials={initials(`${profile.firstName} ${profile.lastName}`)} url={admin.avatarUrl} onChange={(avatarUrl) => setAdmin({ ...admin, avatarUrl })} />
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
                    <Input id="email" type="email" value={admin.email} disabled />
                    <FieldDescription>Elle sert à vous connecter et à tracer vos actions : non modifiable ici.</FieldDescription>
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="phone">Téléphone</FieldLabel>
                    <PhoneInput id="phone" value={profile.phoneNumber} onChange={(phoneNumber) => setProfile({ ...profile, phoneNumber })} />
                  </Field>
                  {profileError && <FieldError>{profileError}</FieldError>}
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
          <DisplayPreferencesCard />
        </TabsContent>

        {/* ── Sécurité ── */}
        <TabsContent value="securite" className="grid gap-4 lg:grid-cols-2">
          <TwoFactorCard />
          <SessionsCard />
        </TabsContent>

        {/* ── Plateforme (Super Admin) ── */}
        {isSuperAdmin && (
          <TabsContent value="plateforme">
            {platform && <PlatformCard initial={platform} onSaved={setMessage} />}
          </TabsContent>
        )}
      </Tabs>
    </>
  );
}

/** Editable by the Super Admin only (the API refuses the others). */
function PlatformCard({ initial, onSaved }: { initial: PlatformSettings; onSaved: (message: string) => void }) {
  const [platform, setPlatform] = useState(initial);
  const [error, setError] = useState("");
  const timezones = TIMEZONES.some((item) => item.value === platform.timezone) ? TIMEZONES : [...TIMEZONES, { value: platform.timezone, label: platform.timezone }];

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    try {
      const { name, supportEmail, timezone, language, maintenance } = platform;
      await adminApi("/admin/settings", { method: "PATCH", body: { name: name.trim(), supportEmail: supportEmail.trim(), timezone, language, maintenance } });
      onSaved("Paramètres de la plateforme enregistrés.");
    } catch (err) {
      setError(errorMessage(err));
    }
  }

  return (
    <Card className="max-w-3xl">
      <CardHeader>
        <CardTitle>Plateforme</CardTitle>
        <CardDescription>S&apos;applique à tous les établissements. Réservé au Super Admin.</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={save} noValidate>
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
                <Select items={timezones} value={platform.timezone} onValueChange={(timezone) => timezone && setPlatform({ ...platform, timezone })}>
                  <SelectTrigger id="timezone" className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {timezones.map((item) => (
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
            {error && <FieldError>{error}</FieldError>}
            <Button type="submit" className="self-end">
              Enregistrer
            </Button>
          </FieldGroup>
        </form>
      </CardContent>
    </Card>
  );
}
