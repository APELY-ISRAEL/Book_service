"use client";

import { useState, type FormEvent } from "react";
import { PasswordInput } from "@/components/auth/password-input";
import { AvatarUpload } from "@/components/avatar-upload";
import { isValidPhone, PhoneInput } from "@/components/phone-input";
import { logoutOwner, NoShop, useOwner } from "@/components/proprietaire/owner-context";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Field, FieldContent, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { api, clearSession, errorMessage, leaveTo } from "@/lib/api";
import { initials } from "@/lib/format";
import { useApi } from "@/lib/use-api";
import { isStrongPassword, isValidEmail, STRONG_PASSWORD_HINT } from "@/lib/validation";
import { PAYMENT_METHOD_LABELS, type OwnerUser, type PaymentMethod, type ShopSettings } from "@/types/proprietaire";
import { toast } from "sonner";
import { DisplayPreferencesCard } from "@/components/display-preferences-card";

type Option = { value: string; label: string };

const hours = (value: number) => (value === 0 ? "" : value === 1 ? "1 heure" : `${value} heures`);
const CANCELLATION: Option[] = [
  { value: "0", label: "À tout moment" },
  ...[12, 24, 48].map((value) => ({ value: String(value), label: `Jusqu'à ${value} h avant` })),
];
const MIN_NOTICE: Option[] = [{ value: "0", label: "Aucun préavis" }, ...[1, 2, 24].map((value) => ({ value: String(value), label: hours(value) }))];
const HORIZON: Option[] = [14, 30, 60, 90].map((value) => ({ value: String(value), label: `${value} jours` }));
const TIMES: Option[] = ["17:00", "18:00", "19:00", "20:00", "21:00"].map((time) => ({ value: time, label: time.replace(":", "h") }));
const CURRENCIES: Option[] = [
  { value: "EUR", label: "Euro (€)" },
  { value: "XOF", label: "Franc CFA (FCFA)" },
];
const PAYMENT_METHODS = (Object.keys(PAYMENT_METHOD_LABELS) as PaymentMethod[]).map((value) => ({ value, label: PAYMENT_METHOD_LABELS[value] }));
const NOTIFICATION_EVENTS = [
  { key: "newBooking", label: "Nouvelle réservation", app: true, email: true },
  { key: "cancellation", label: "Annulation d'un client", app: true, email: true },
  { key: "reminderSent", label: "Rappels envoyés", app: true, email: false },
  { key: "review", label: "Nouvel avis", app: true, email: false },
] as const;

/** The saved value stays selectable when it isn't one of the usual choices (set through the API). */
function withCurrent(options: Option[], value: string, label: string) {
  return options.some((option) => option.value === value) ? options : [...options, { value, label }];
}

/** Label + description on the left, a select on the right. */
function SelectRow({ id, label, description, options, value, onChange }: { id: string; label: string; description: string; options: Option[]; value: string; onChange: (value: string) => void }) {
  return (
    <Field orientation="horizontal">
      <FieldContent>
        <FieldLabel htmlFor={id}>{label}</FieldLabel>
        <FieldDescription>{description}</FieldDescription>
      </FieldContent>
      <Select items={options} value={value} onValueChange={(next) => next && onChange(next)}>
        <SelectTrigger id={id} className="w-48">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {options.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </Field>
  );
}

/** Label + description on the left, a switch on the right. */
function SwitchRow({ id, label, description, checked, onChange }: { id: string; label: string; description: string; checked: boolean; onChange: (checked: boolean) => void }) {
  return (
    <Field orientation="horizontal">
      <FieldContent>
        <FieldLabel htmlFor={id}>{label}</FieldLabel>
        <FieldDescription>{description}</FieldDescription>
      </FieldContent>
      <Switch id={id} checked={checked} onCheckedChange={onChange} />
    </Field>
  );
}

interface OwnerProfile {
  companyName: string | null;
  taxId: string | null;
  billingAddress: string | null;
  billingEmail: string | null;
}

export default function ParametresPage() {
  const { shop } = useOwner();
  // Success messages appear as a green toast.
  const setMessage = (text: string) => {
    if (text) toast.success(text);
  };

  return (
    <>
      <div>
        <h1 className="text-2xl font-extrabold">Paramètres</h1>
        <p className="text-muted-foreground">Votre compte et le fonctionnement de {shop ? shop.name : "votre établissement"}.</p>
      </div>
      <Tabs defaultValue="compte" className="min-w-0">
        <TabsList className="max-w-full justify-start overflow-x-auto">
          <TabsTrigger value="compte">Compte</TabsTrigger>
          <TabsTrigger value="reservations">Réservations</TabsTrigger>
          <TabsTrigger value="notifications">Notifications</TabsTrigger>
          <TabsTrigger value="comptabilite">Comptabilité</TabsTrigger>
        </TabsList>

        <AccountTab onSaved={setMessage} />
        {shop ? (
          <ShopSettingsTabs key={shop.id} shopId={shop.id} onSaved={setMessage} />
        ) : (
          ["reservations", "notifications", "comptabilite"].map((tab) => (
            <TabsContent key={tab} value={tab}>
              <NoShop />
            </TabsContent>
          ))
        )}
      </Tabs>
    </>
  );
}

function AccountTab({ onSaved }: { onSaved: (message: string) => void }) {
  const { user, setUser } = useOwner();
  const { data: company } = useApi<OwnerProfile>("/me/owner-profile");
  const [profile, setProfile] = useState({ firstName: user.firstName, lastName: user.lastName, phone: user.phone ?? "" });
  const [passwords, setPasswords] = useState({ current: "", next: "" });
  const [profileError, setProfileError] = useState("");
  const [error, setError] = useState("");
  const [deactivating, setDeactivating] = useState(false);
  const [deactivatePassword, setDeactivatePassword] = useState("");
  const [deactivateError, setDeactivateError] = useState("");

  async function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onSaved("");
    const { firstName, lastName, phone } = profile;
    if (!firstName.trim() || !lastName.trim()) return setProfileError("Saisissez votre prénom et votre nom.");
    if (!isValidPhone(phone)) return setProfileError("Ce numéro de téléphone n'est pas valide pour le pays choisi.");
    setProfileError("");
    try {
      setUser(await api<OwnerUser>("/me", { method: "PATCH", body: { firstName: firstName.trim(), lastName: lastName.trim(), phone } }));
      onSaved("Profil enregistré.");
    } catch (err) {
      setProfileError(errorMessage(err, { 409: "Ce numéro de téléphone est déjà utilisé." }));
    }
  }

  async function savePassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onSaved("");
    if (!passwords.current || !isStrongPassword(passwords.next)) return setError(STRONG_PASSWORD_HINT);
    setError("");
    try {
      await api("/me/password", { method: "PATCH", body: { currentPassword: passwords.current, newPassword: passwords.next }, checksCredentials: true });
      setPasswords({ current: "", next: "" });
      onSaved("Mot de passe modifié.");
    } catch (err) {
      setError(errorMessage(err, { 400: "Le mot de passe actuel est incorrect.", 401: "Le mot de passe actuel est incorrect." }));
    }
  }

  async function deactivate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!deactivatePassword) return setDeactivateError("Saisissez votre mot de passe pour confirmer.");
    setDeactivateError("");
    try {
      await api("/me/deactivate", { method: "POST", body: { password: deactivatePassword }, checksCredentials: true });
      clearSession();
      leaveTo("/connexion");
    } catch (err) {
      setDeactivateError(errorMessage(err, { 401: "Le mot de passe est incorrect.", 409: "Vous avez encore des rendez-vous à venir : annulez-les ou honorez-les d'abord." }));
    }
  }

  return (
    <TabsContent value="compte" className="grid gap-4 lg:grid-cols-2">
      <div className="flex flex-col gap-4">
        <Card>
          <CardHeader>
            <CardTitle>Profil</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={saveProfile} noValidate>
              <FieldGroup>
                <AvatarUpload space="owner" initials={initials(`${profile.firstName} ${profile.lastName}`)} url={user.avatarUrl} onChange={(avatarUrl) => setUser({ ...user, avatarUrl })} />
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field>
                    <FieldLabel htmlFor="first-name">Prénom</FieldLabel>
                    <Input id="first-name" value={profile.firstName} onChange={(e) => setProfile({ ...profile, firstName: e.target.value })} />
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="last-name">Nom</FieldLabel>
                    <Input id="last-name" value={profile.lastName} onChange={(e) => setProfile({ ...profile, lastName: e.target.value })} />
                  </Field>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field>
                    <FieldLabel htmlFor="email">Adresse e-mail</FieldLabel>
                    <Input id="email" type="email" value={user.email ?? ""} disabled />
                    <FieldDescription>Elle sert à vous connecter : non modifiable ici.</FieldDescription>
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="phone">Téléphone</FieldLabel>
                    <PhoneInput id="phone" value={profile.phone} onChange={(phone) => setProfile({ ...profile, phone })} />
                  </Field>
                </div>
                {profileError && <FieldError>{profileError}</FieldError>}
                <Button type="submit" className="self-end">
                  Enregistrer
                </Button>
              </FieldGroup>
            </form>
          </CardContent>
        </Card>
        {company && <CompanyCard initial={company} onSaved={onSaved} />}
        <DisplayPreferencesCard />
      </div>

      <div className="flex flex-col gap-4">
        <Card>
          <CardHeader>
            <CardTitle>Mot de passe</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={savePassword} noValidate>
              <FieldGroup>
                <Field>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Field>
                      <FieldLabel htmlFor="current-password">Mot de passe actuel</FieldLabel>
                      <PasswordInput id="current-password" autoComplete="current-password" value={passwords.current} onChange={(e) => setPasswords({ ...passwords, current: e.target.value })} />
                    </Field>
                    <Field>
                      <FieldLabel htmlFor="new-password">Nouveau mot de passe</FieldLabel>
                      <PasswordInput id="new-password" autoComplete="new-password" value={passwords.next} onChange={(e) => setPasswords({ ...passwords, next: e.target.value })} />
                    </Field>
                  </div>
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

        <Card>
          <CardHeader>
            <CardTitle>Session et compte</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            <div className="flex flex-wrap gap-2">
              <Button variant="outline" onClick={logoutOwner}>
                Se déconnecter
              </Button>
              <Button
                variant="destructive"
                onClick={() => {
                  setDeactivatePassword("");
                  setDeactivateError("");
                  setDeactivating(true);
                }}
              >
                Désactiver mon compte
              </Button>
            </div>
            <p className="text-sm text-muted-foreground">Votre historique est conservé pour le suivi. Seule l&apos;équipe Sérénité RDV peut réactiver le compte.</p>
          </CardContent>
        </Card>
      </div>

      <Dialog open={deactivating} onOpenChange={setDeactivating}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Désactiver votre compte ?</DialogTitle>
            <DialogDescription>Vos établissements seront suspendus et vous ne pourrez plus vous connecter. Vos réservations et vos comptes restent conservés.</DialogDescription>
          </DialogHeader>
          <form id="deactivate-account" onSubmit={deactivate} noValidate>
            <FieldGroup>
              <Field>
                <FieldLabel htmlFor="deactivate-password">Mot de passe</FieldLabel>
                <PasswordInput id="deactivate-password" autoComplete="current-password" value={deactivatePassword} onChange={(e) => setDeactivatePassword(e.target.value)} />
              </Field>
              {deactivateError && <FieldError>{deactivateError}</FieldError>}
            </FieldGroup>
          </form>
          <DialogFooter>
            <Button type="submit" form="deactivate-account" variant="destructive">
              Désactiver définitivement
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </TabsContent>
  );
}

function CompanyCard({ initial, onSaved }: { initial: OwnerProfile; onSaved: (message: string) => void }) {
  const [form, setForm] = useState({
    companyName: initial.companyName ?? "",
    taxId: initial.taxId ?? "",
    billingAddress: initial.billingAddress ?? "",
    billingEmail: initial.billingEmail ?? "",
  });
  const [error, setError] = useState("");

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onSaved("");
    const billingEmail = form.billingEmail.trim();
    if (billingEmail && !isValidEmail(billingEmail)) return setError("Saisissez une adresse e-mail de facturation valide.");
    setError("");
    try {
      await api("/me/owner-profile", {
        method: "PATCH",
        body: {
          companyName: form.companyName.trim() || null,
          taxId: form.taxId.trim() || null,
          billingAddress: form.billingAddress.trim() || null,
          billingEmail: billingEmail || null,
        },
      });
      onSaved("Informations de l'entreprise enregistrées.");
    } catch (err) {
      setError(errorMessage(err));
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Entreprise</CardTitle>
        <CardDescription>Utilisé pour la facturation de votre abonnement.</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={save} noValidate>
          <FieldGroup>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field>
                <FieldLabel htmlFor="company-name">Raison sociale</FieldLabel>
                <Input id="company-name" value={form.companyName} onChange={(e) => setForm({ ...form, companyName: e.target.value })} />
              </Field>
              <Field>
                <FieldLabel htmlFor="tax-id">SIRET, NIF…</FieldLabel>
                <Input id="tax-id" value={form.taxId} onChange={(e) => setForm({ ...form, taxId: e.target.value })} />
              </Field>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field>
                <FieldLabel htmlFor="billing-address">Adresse de facturation</FieldLabel>
                <Input id="billing-address" value={form.billingAddress} onChange={(e) => setForm({ ...form, billingAddress: e.target.value })} />
              </Field>
              <Field>
                <FieldLabel htmlFor="billing-email">E-mail de facturation</FieldLabel>
                <Input id="billing-email" type="email" value={form.billingEmail} onChange={(e) => setForm({ ...form, billingEmail: e.target.value })} />
              </Field>
            </div>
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

const CHANNELS = [
  { channel: "email", label: "E-mails", description: "Recevoir les notifications par e-mail." },
  { channel: "sms", label: "SMS", description: "Recevoir les messages importants par SMS." },
] as const;

/** Channels of the account, whatever the shop (`/me/notification-preferences`). */
function ChannelsCard({ onSaved }: { onSaved: (message: string) => void }) {
  const { data, error: loadError, reload } = useApi<{ channel: string; enabled: boolean }[]>("/me/notification-preferences");
  const [error, setError] = useState("");

  async function toggle(channel: string, enabled: boolean) {
    onSaved("");
    setError("");
    try {
      await api("/me/notification-preferences", { method: "PATCH", body: { preferences: [{ channel, enabled }] } });
      reload();
      onSaved("Préférences enregistrées.");
    } catch (err) {
      setError(errorMessage(err));
    }
  }

  return (
    <Card className="max-w-3xl">
      <CardHeader>
        <CardTitle>Canaux</CardTitle>
        <CardDescription>Par quels moyens vous joindre.</CardDescription>
      </CardHeader>
      <CardContent>
        <FieldGroup>
          {data &&
            CHANNELS.map(({ channel, label, description }) => (
              <SwitchRow key={channel} id={`channel-${channel}`} label={label} description={description} checked={data.find((item) => item.channel === channel)?.enabled ?? true} onChange={(enabled) => toggle(channel, enabled)} />
            ))}
          {(loadError || error) && <FieldError>{loadError || error}</FieldError>}
        </FieldGroup>
      </CardContent>
    </Card>
  );
}

/** Settings of the selected shop: loaded once, then one form per tab. */
function ShopSettingsTabs({ shopId, onSaved }: { shopId: string; onSaved: (message: string) => void }) {
  const { data, error } = useApi<ShopSettings>(`/shops/${shopId}/settings`);
  if (!data) {
    return (
      <>
        {["reservations", "notifications", "comptabilite"].map((tab) => (
          <TabsContent key={tab} value={tab}>
            {error ? <FieldError>{error}</FieldError> : <p className="text-muted-foreground">Chargement…</p>}
          </TabsContent>
        ))}
      </>
    );
  }
  return <ShopSettingsForms shopId={shopId} initial={data} onSaved={onSaved} />;
}

function ShopSettingsForms({ shopId, initial, onSaved }: { shopId: string; initial: ShopSettings; onSaved: (message: string) => void }) {
  // The database returns "18:00:00".
  const [settings, setSettings] = useState({ ...initial, reminderTime: initial.reminderTime.slice(0, 5), closeAt: initial.closeAt.slice(0, 5) });
  const [notifications, setNotifications] = useState(() =>
    Object.fromEntries(NOTIFICATION_EVENTS.map(({ key, app, email }) => [key, initial.ownerNotifications[key] ?? { app, email }])),
  );
  const [error, setError] = useState("");
  const update = (changes: Partial<ShopSettings>) => setSettings({ ...settings, ...changes });

  async function save(event: FormEvent<HTMLFormElement>, body: Partial<ShopSettings>, text: string) {
    event.preventDefault();
    onSaved("");
    setError("");
    try {
      await api(`/shops/${shopId}/settings`, { method: "PATCH", body });
      onSaved(text);
    } catch (err) {
      setError(errorMessage(err));
    }
  }

  function toggleMethod(method: PaymentMethod, checked: boolean) {
    update({ paymentMethods: checked ? [...settings.paymentMethods, method] : settings.paymentMethods.filter((item) => item !== method) });
  }

  const saveBooking = (event: FormEvent<HTMLFormElement>) => {
    const { cancellationDelayHours, minNoticeHours, bookingHorizonDays, autoConfirm, payOnSite, reminderDayBefore, reminderTime, reminderSms } = settings;
    return save(event, { cancellationDelayHours, minNoticeHours, bookingHorizonDays, autoConfirm, payOnSite, reminderDayBefore, reminderTime, reminderSms }, "Règles de réservation enregistrées.");
  };
  const saveAccounting = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (settings.paymentMethods.length === 0) return setError("Choisissez au moins un moyen de paiement.");
    const { currency, paymentMethods, autoClose, closeAt } = settings;
    return save(event, { currency, paymentMethods, autoClose, closeAt }, "Paramètres de comptabilité enregistrés.");
  };

  return (
    <>
      <TabsContent value="reservations">
        <form onSubmit={saveBooking} className="grid gap-4 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Règles de réservation</CardTitle>
              <CardDescription>Appliquées quand un client réserve dans l&apos;application.</CardDescription>
            </CardHeader>
            <CardContent>
              <FieldGroup>
                <SelectRow id="cancellation" label="Annulation par le client" description="Délai pendant lequel il peut annuler lui-même." options={withCurrent(CANCELLATION, String(settings.cancellationDelayHours), `Jusqu'à ${settings.cancellationDelayHours} h avant`)} value={String(settings.cancellationDelayHours)} onChange={(value) => update({ cancellationDelayHours: Number(value) })} />
                <SelectRow id="min-notice" label="Préavis minimum" description="Délai minimum entre la réservation et le rendez-vous." options={withCurrent(MIN_NOTICE, String(settings.minNoticeHours), hours(settings.minNoticeHours))} value={String(settings.minNoticeHours)} onChange={(value) => update({ minNoticeHours: Number(value) })} />
                <SelectRow id="horizon" label="Réservation à l'avance" description="Jusqu'à quand les créneaux sont proposés." options={withCurrent(HORIZON, String(settings.bookingHorizonDays), `${settings.bookingHorizonDays} jours`)} value={String(settings.bookingHorizonDays)} onChange={(value) => update({ bookingHorizonDays: Number(value) })} />
                <SwitchRow id="auto-confirm" label="Confirmation automatique" description="Chaque réservation est confirmée sans validation de votre part." checked={settings.autoConfirm} onChange={(autoConfirm) => update({ autoConfirm })} />
                <SwitchRow id="pay-on-site" label="Paiement sur place" description="Le client règle à l'établissement." checked={settings.payOnSite} onChange={(payOnSite) => update({ payOnSite })} />
              </FieldGroup>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Rappels aux clients</CardTitle>
              <CardDescription>Moins d&apos;oublis, moins de rendez-vous manqués.</CardDescription>
            </CardHeader>
            <CardContent>
              <FieldGroup>
                <SwitchRow id="day-before" label="Rappel la veille" description="Envoyé à chaque client ayant un rendez-vous le lendemain." checked={settings.reminderDayBefore} onChange={(reminderDayBefore) => update({ reminderDayBefore })} />
                {settings.reminderDayBefore && (
                  <>
                    <SelectRow id="reminder-at" label="Heure d'envoi" description="Heure du rappel de la veille." options={withCurrent(TIMES, settings.reminderTime, settings.reminderTime.replace(":", "h"))} value={settings.reminderTime} onChange={(reminderTime) => update({ reminderTime })} />
                    <SwitchRow id="sms" label="Ajouter un SMS" description="En plus de la notification dans l'application." checked={settings.reminderSms} onChange={(reminderSms) => update({ reminderSms })} />
                  </>
                )}
                {error && <FieldError>{error}</FieldError>}
                <Button type="submit" className="self-end">
                  Enregistrer
                </Button>
              </FieldGroup>
            </CardContent>
          </Card>
        </form>
      </TabsContent>

      <TabsContent value="notifications" className="flex flex-col gap-4">
        <ChannelsCard onSaved={onSaved} />
        <Card className="max-w-3xl">
          <CardHeader>
            <CardTitle>Mes notifications</CardTitle>
            <CardDescription>Choisissez ce qui vous est signalé, et comment.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={(event) => save(event, { ownerNotifications: notifications }, "Préférences de notifications enregistrées.")} className="flex flex-col gap-4">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Événement</TableHead>
                    <TableHead className="text-center">Application</TableHead>
                    <TableHead className="text-center">E-mail</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {NOTIFICATION_EVENTS.map((event) => (
                    <TableRow key={event.key}>
                      <TableCell className="font-semibold">{event.label}</TableCell>
                      {(["app", "email"] as const).map((channel) => (
                        <TableCell key={channel} className="text-center">
                          <Checkbox
                            aria-label={`${event.label} : ${channel === "app" ? "application" : "e-mail"}`}
                            checked={notifications[event.key][channel]}
                            onCheckedChange={(checked) => setNotifications({ ...notifications, [event.key]: { ...notifications[event.key], [channel]: checked } })}
                          />
                        </TableCell>
                      ))}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              {error && <FieldError>{error}</FieldError>}
              <Button type="submit" className="self-end">
                Enregistrer
              </Button>
            </form>
          </CardContent>
        </Card>
      </TabsContent>

      <TabsContent value="comptabilite">
        <Card className="max-w-3xl">
          <CardHeader>
            <CardTitle>Comptabilité</CardTitle>
            <CardDescription>Utilisé par la page Comptabilité pour la caisse du jour.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={saveAccounting} noValidate>
              <FieldGroup>
                <SelectRow id="currency" label="Devise" description="Utilisée pour les prix et les totaux." options={withCurrent(CURRENCIES, settings.currency, settings.currency)} value={settings.currency} onChange={(currency) => update({ currency })} />
                <Field>
                  <FieldLabel>Moyens de paiement acceptés</FieldLabel>
                  <div className="flex flex-wrap gap-4">
                    {PAYMENT_METHODS.map((method) => (
                      <Field key={method.value} orientation="horizontal" className="w-auto">
                        <Checkbox id={`method-${method.value}`} checked={settings.paymentMethods.includes(method.value)} onCheckedChange={(checked) => toggleMethod(method.value, checked)} />
                        <FieldLabel htmlFor={`method-${method.value}`} className="font-normal">
                          {method.label}
                        </FieldLabel>
                      </Field>
                    ))}
                  </div>
                </Field>
                <SwitchRow id="auto-close" label="Clôture automatique" description="La journée est clôturée toute seule à l'heure choisie." checked={settings.autoClose} onChange={(autoClose) => update({ autoClose })} />
                {settings.autoClose && (
                  <SelectRow id="close-at" label="Heure de clôture" description="Heure de fin de la journée de caisse." options={withCurrent(TIMES, settings.closeAt, settings.closeAt.replace(":", "h"))} value={settings.closeAt} onChange={(closeAt) => update({ closeAt })} />
                )}
                {error && <FieldError>{error}</FieldError>}
                <Button type="submit" className="self-end">
                  Enregistrer
                </Button>
              </FieldGroup>
            </form>
          </CardContent>
        </Card>
      </TabsContent>
    </>
  );
}
