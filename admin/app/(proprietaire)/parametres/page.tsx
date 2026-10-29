"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { PasswordInput } from "@/components/auth/password-input";
import { AvatarUpload } from "@/components/avatar-upload";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Field, FieldContent, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { initials } from "@/lib/format";
import { OWNER, OWNER_SETTINGS } from "@/mocks/proprietaire";

type Option = { value: string; label: string };

const CANCELLATION: Option[] = [
  { value: "any", label: "À tout moment" },
  { value: "12h", label: "Jusqu'à 12 h avant" },
  { value: "24h", label: "Jusqu'à 24 h avant" },
  { value: "48h", label: "Jusqu'à 48 h avant" },
];
const MIN_NOTICE: Option[] = [
  { value: "none", label: "Aucun préavis" },
  { value: "1h", label: "1 heure" },
  { value: "2h", label: "2 heures" },
  { value: "24h", label: "24 heures" },
];
const HORIZON: Option[] = [
  { value: "14d", label: "14 jours" },
  { value: "30d", label: "30 jours" },
  { value: "60d", label: "60 jours" },
  { value: "90d", label: "90 jours" },
];
const HOURS: Option[] = ["17:00", "18:00", "19:00", "20:00", "21:00"].map((time) => ({ value: time, label: time.replace(":", "h") }));
const CURRENCIES: Option[] = [
  { value: "EUR", label: "Euro (€)" },
  { value: "XOF", label: "Franc CFA (FCFA)" },
];
const PAYMENT_METHODS: Option[] = [
  { value: "cash", label: "Espèces" },
  { value: "card", label: "Carte" },
  { value: "mobile", label: "Mobile Money" },
  { value: "transfer", label: "Virement" },
];
const NOTIFICATION_EVENTS = [
  { key: "newBooking", label: "Nouvelle réservation" },
  { key: "cancellation", label: "Annulation d'un client" },
  { key: "reminderSent", label: "Rappels envoyés" },
  { key: "review", label: "Nouvel avis" },
] as const;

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

export default function ParametresPage() {
  const router = useRouter();
  const [profile, setProfile] = useState(OWNER);
  const [passwords, setPasswords] = useState({ current: "", next: "" });
  const [booking, setBooking] = useState(OWNER_SETTINGS.booking);
  const [reminders, setReminders] = useState(OWNER_SETTINGS.reminders);
  const [notifications, setNotifications] = useState(OWNER_SETTINGS.notifications);
  const [accounting, setAccounting] = useState(OWNER_SETTINGS.accounting);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  function saved(text: string) {
    return (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      setMessage(text);
    };
  }

  function savePassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!passwords.current || passwords.next.length < 6) return setError("Saisissez votre mot de passe actuel et un nouveau de 6 caractères minimum.");
    // API: PATCH /me/password
    setError("");
    setPasswords({ current: "", next: "" });
    setMessage("Mot de passe modifié.");
  }

  function toggleMethod(method: string, checked: boolean) {
    setAccounting({ ...accounting, methods: checked ? [...accounting.methods, method] : accounting.methods.filter((item) => item !== method) });
  }

  return (
    <>
      <div>
        <h1 className="text-2xl font-extrabold">Paramètres</h1>
        <p className="text-muted-foreground">Votre compte et le fonctionnement de votre établissement.</p>
      </div>
      {message && (
        <p role="status" className="text-sm font-semibold text-success">
          {message}
        </p>
      )}

      <Tabs defaultValue="compte" onValueChange={() => setMessage("")}>
        <TabsList>
          <TabsTrigger value="compte">Compte</TabsTrigger>
          <TabsTrigger value="reservations">Réservations</TabsTrigger>
          <TabsTrigger value="notifications">Notifications</TabsTrigger>
          <TabsTrigger value="comptabilite">Comptabilité</TabsTrigger>
        </TabsList>

        {/* ── Compte ── */}
        <TabsContent value="compte" className="grid gap-4 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Profil</CardTitle>
            </CardHeader>
            <CardContent>
              {/* API: PATCH /me */}
              <form onSubmit={saved("Profil enregistré.")}>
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
                    <Input id="phone" type="tel" value={profile.phone} onChange={(e) => setProfile({ ...profile, phone: e.target.value })} />
                  </Field>
                  <Button type="submit" className="self-end">
                    Enregistrer
                  </Button>
                </FieldGroup>
              </form>
            </CardContent>
          </Card>

          <div className="flex flex-col gap-4">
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
              <CardContent className="flex flex-wrap gap-2">
                {/* API: POST /auth/logout { refreshToken } */}
                <Button variant="outline" onClick={() => router.push("/connexion")}>
                  Se déconnecter
                </Button>
                <AlertDialog>
                  <AlertDialogTrigger render={<Button variant="destructive" />}>Supprimer mon compte</AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Supprimer votre compte ?</AlertDialogTitle>
                      <AlertDialogDescription>
                        Votre compte et votre établissement seront supprimés définitivement. Vos clients ne pourront plus réserver.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Annuler</AlertDialogCancel>
                      {/* API: DELETE /me */}
                      <AlertDialogAction variant="destructive" onClick={() => router.push("/connexion")}>
                        Supprimer définitivement
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* ── Réservations ── */}
        <TabsContent value="reservations">
          {/* API: shop booking settings (route to come). */}
          <form onSubmit={saved("Règles de réservation enregistrées.")} className="grid gap-4 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Règles de réservation</CardTitle>
                <CardDescription>Appliquées quand un client réserve dans l&apos;application.</CardDescription>
              </CardHeader>
              <CardContent>
                <FieldGroup>
                  <SelectRow id="cancellation" label="Annulation par le client" description="Délai pendant lequel il peut annuler lui-même." options={CANCELLATION} value={booking.cancellation} onChange={(cancellation) => setBooking({ ...booking, cancellation })} />
                  <SelectRow id="min-notice" label="Préavis minimum" description="Délai minimum entre la réservation et le rendez-vous." options={MIN_NOTICE} value={booking.minNotice} onChange={(minNotice) => setBooking({ ...booking, minNotice })} />
                  <SelectRow id="horizon" label="Réservation à l'avance" description="Jusqu'à quand les créneaux sont proposés." options={HORIZON} value={booking.horizon} onChange={(horizon) => setBooking({ ...booking, horizon })} />
                  <SwitchRow id="auto-confirm" label="Confirmation automatique" description="Chaque réservation est confirmée sans validation de votre part." checked={booking.autoConfirm} onChange={(autoConfirm) => setBooking({ ...booking, autoConfirm })} />
                  <SwitchRow id="pay-on-site" label="Paiement sur place" description="Le client règle à l'établissement." checked={booking.payOnSite} onChange={(payOnSite) => setBooking({ ...booking, payOnSite })} />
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
                  <SwitchRow id="day-before" label="Rappel la veille" description="Envoyé à chaque client ayant un rendez-vous le lendemain." checked={reminders.dayBefore} onChange={(dayBefore) => setReminders({ ...reminders, dayBefore })} />
                  {reminders.dayBefore && (
                    <>
                      <SelectRow id="reminder-at" label="Heure d'envoi" description="Heure du rappel de la veille." options={HOURS} value={reminders.at} onChange={(at) => setReminders({ ...reminders, at })} />
                      <SwitchRow id="sms" label="Ajouter un SMS" description="En plus de la notification dans l'application." checked={reminders.sms} onChange={(sms) => setReminders({ ...reminders, sms })} />
                    </>
                  )}
                  <Button type="submit" className="self-end">
                    Enregistrer
                  </Button>
                </FieldGroup>
              </CardContent>
            </Card>
          </form>
        </TabsContent>

        {/* ── Notifications ── */}
        <TabsContent value="notifications">
          <Card className="max-w-3xl">
            <CardHeader>
              <CardTitle>Mes notifications</CardTitle>
              <CardDescription>Choisissez ce qui vous est signalé, et comment.</CardDescription>
            </CardHeader>
            <CardContent>
              {/* API: notification preferences (route to come). */}
              <form onSubmit={saved("Préférences de notifications enregistrées.")} className="flex flex-col gap-4">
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
                              onCheckedChange={(checked) =>
                                setNotifications({ ...notifications, [event.key]: { ...notifications[event.key], [channel]: checked } })
                              }
                            />
                          </TableCell>
                        ))}
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
                <Button type="submit" className="self-end">
                  Enregistrer
                </Button>
              </form>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ── Comptabilité ── */}
        <TabsContent value="comptabilite">
          <Card className="max-w-3xl">
            <CardHeader>
              <CardTitle>Comptabilité</CardTitle>
              <CardDescription>Utilisé par la page Comptabilité pour la caisse du jour.</CardDescription>
            </CardHeader>
            <CardContent>
              {/* API: shop accounting settings (route to come). */}
              <form onSubmit={saved("Paramètres de comptabilité enregistrés.")}>
                <FieldGroup>
                  <SelectRow id="currency" label="Devise" description="Utilisée pour les prix et les totaux." options={CURRENCIES} value={accounting.currency} onChange={(currency) => setAccounting({ ...accounting, currency })} />
                  <Field>
                    <FieldLabel>Moyens de paiement acceptés</FieldLabel>
                    <div className="flex flex-wrap gap-4">
                      {PAYMENT_METHODS.map((method) => (
                        <Field key={method.value} orientation="horizontal" className="w-auto">
                          <Checkbox id={`method-${method.value}`} checked={accounting.methods.includes(method.value)} onCheckedChange={(checked) => toggleMethod(method.value, checked)} />
                          <FieldLabel htmlFor={`method-${method.value}`} className="font-normal">
                            {method.label}
                          </FieldLabel>
                        </Field>
                      ))}
                    </div>
                  </Field>
                  <SwitchRow id="auto-close" label="Clôture automatique" description="La journée est clôturée toute seule à l'heure choisie." checked={accounting.autoClose} onChange={(autoClose) => setAccounting({ ...accounting, autoClose })} />
                  {accounting.autoClose && (
                    <SelectRow id="close-at" label="Heure de clôture" description="Plus aucun passage ne peut être ajouté après." options={HOURS} value={accounting.closeAt} onChange={(closeAt) => setAccounting({ ...accounting, closeAt })} />
                  )}
                  <Button type="submit" className="self-end">
                    Enregistrer
                  </Button>
                </FieldGroup>
              </form>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </>
  );
}
