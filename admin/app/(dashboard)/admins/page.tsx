"use client";

import { useState, type FormEvent } from "react";
import { useAdmin } from "@/components/admin/admin-context";
import { deviceName } from "@/components/admin/security-cards";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { adminApi, errorMessage } from "@/lib/api";
import { formatDate, formatWhen } from "@/lib/format";
import { ADMIN_ROLE_LABELS, type AdminRole } from "@/lib/navigation";
import { useApi } from "@/lib/use-api";
import { isValidEmail } from "@/lib/validation";
import type { Admin, TeamSession } from "@/types/admin";
import { toast } from "sonner";

const ROLE_ITEMS = [
  { value: "admin", label: ADMIN_ROLE_LABELS.admin },
  { value: "super_admin", label: ADMIN_ROLE_LABELS.super_admin },
];

const EMPTY_FORM = { firstName: "", lastName: "", email: "", role: "admin" as AdminRole };
const ALL_ADMINS = { limit: "100" };

/** Why the API refused a change: there must always remain an active Super Admin. */
const REFUSED = { 409: "Action refusée : il doit toujours rester au moins un Super Admin actif." };

export default function AdminsPage() {
  const { isSuperAdmin } = useAdmin();
  // The API answers 403 to the other roles: this only avoids showing them an empty page.
  if (!isSuperAdmin) return <p className="text-muted-foreground">Cette page est réservée au Super Admin.</p>;
  return <AdminsManager />;
}

function AdminsManager() {
  const { admin: me } = useAdmin();
  const { data, error: loadError, reload } = useApi<{ data: Admin[] }>("/admin/admins", ALL_ADMINS, adminApi);
  const [inviteOpen, setInviteOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [actionError, setActionError] = useState("");
  const [notice, setNotice] = useState("");
  /** To pass on when the email can't be delivered (no verified domain yet, spam…). */
  const [activationLink, setActivationLink] = useState("");
  const [copied, setCopied] = useState(false);
  const [toDelete, setToDelete] = useState<Admin | null>(null);
  /** Deactivating or deleting an admin closes their sessions. */
  const [sessionsVersion, setSessionsVersion] = useState(0);

  async function update(id: string, changes: { role?: AdminRole; isActive?: boolean }) {
    setActionError("");
    setNotice("");
    try {
      await adminApi<Admin>(`/admin/admins/${id}`, { method: "PATCH", body: changes });
      toast.success("Administrateur mis à jour.");
      reload();
      setSessionsVersion((version) => version + 1);
    } catch (err) {
      setActionError(errorMessage(err, REFUSED));
    }
  }

  /** Functional update: a browser autofill changes several fields at once. */
  function setField(key: "firstName" | "lastName" | "email", value: string) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function invite(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!form.firstName.trim()) return setError("Saisissez le prénom.");
    if (!form.lastName.trim()) return setError("Saisissez le nom.");
    if (!isValidEmail(form.email)) return setError("Saisissez une adresse e-mail valide, par exemple nom@domaine.fr.");
    setError("");
    setSaving(true);
    const email = form.email.trim();
    try {
      const created = await adminApi<Admin & { activationToken?: string }>("/admin/admins", {
        method: "POST",
        body: { ...form, firstName: form.firstName.trim(), lastName: form.lastName.trim(), email },
      });
      toast.success("Invitation créée.");
      setNotice(`Invitation créée pour ${email}. Le compte restera inactif tant qu'elle n'est pas acceptée.`);
      setActivationLink(created.activationToken ? `${window.location.origin}/activate?token=${encodeURIComponent(created.activationToken)}` : "");
      setCopied(false);
      setForm(EMPTY_FORM);
      setInviteOpen(false);
      reload();
    } catch (err) {
      setError(errorMessage(err, { 409: "Cet e-mail est déjà utilisé par un administrateur." }));
    }
    setSaving(false);
  }

  async function remove() {
    if (!toDelete) return;
    const { id } = toDelete;
    setToDelete(null);
    setActionError("");
    setNotice("");
    try {
      await adminApi(`/admin/admins/${id}`, { method: "DELETE" });
      toast.success("Administrateur supprimé.");
      reload();
      setSessionsVersion((version) => version + 1);
    } catch (err) {
      setActionError(errorMessage(err, REFUSED));
    }
  }

  return (
    <>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold">Administrateurs</h1>
          <p className="text-muted-foreground">L&apos;équipe qui gère la plateforme.</p>
        </div>

        <Dialog open={inviteOpen} onOpenChange={setInviteOpen}>
          <DialogTrigger render={<Button />}>Inviter un administrateur</DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Inviter un administrateur</DialogTitle>
            </DialogHeader>
            <form id="invite-admin" onSubmit={invite} noValidate>
              <FieldGroup>
                <div className="grid grid-cols-2 gap-4">
                  <Field>
                    <FieldLabel htmlFor="invite-first-name">Prénom</FieldLabel>
                    <Input id="invite-first-name" autoComplete="off" value={form.firstName} onChange={(e) => setField("firstName", e.target.value)} />
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="invite-last-name">Nom</FieldLabel>
                    <Input id="invite-last-name" autoComplete="off" value={form.lastName} onChange={(e) => setField("lastName", e.target.value)} />
                  </Field>
                </div>
                <Field>
                  <FieldLabel htmlFor="invite-email">Adresse e-mail</FieldLabel>
                  <Input id="invite-email" type="email" autoComplete="off" value={form.email} onChange={(e) => setField("email", e.target.value)} />
                </Field>
                <Field>
                  <FieldLabel htmlFor="invite-role">Rôle</FieldLabel>
                  <Select items={ROLE_ITEMS} value={form.role} onValueChange={(role) => role && setForm({ ...form, role: role as AdminRole })}>
                    <SelectTrigger id="invite-role" className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {ROLE_ITEMS.map((item) => (
                        <SelectItem key={item.value} value={item.value}>
                          {item.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </Field>
                {error && <FieldError>{error}</FieldError>}
              </FieldGroup>
            </form>
            <DialogFooter>
              <Button type="submit" form="invite-admin" disabled={saving}>
                {saving ? "Envoi…" : "Envoyer l'invitation"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {notice && (
        <p role="status" className="text-sm font-semibold text-success">
          {notice}
        </p>
      )}
      {activationLink && (
        <div className="flex flex-col gap-2 rounded-lg border bg-card p-4 text-sm">
          <p>L&apos;e-mail d&apos;invitation est parti. S&apos;il n&apos;arrive pas, envoyez ce lien vous-même. Il n&apos;est affiché qu&apos;une fois :</p>
          <code className="rounded-lg bg-muted p-3 break-all">{activationLink}</code>
          <Button
            variant="outline"
            size="sm"
            className="self-start"
            onClick={async () => {
              await navigator.clipboard.writeText(activationLink);
              setCopied(true);
            }}
          >
            {copied ? "Lien copié" : "Copier le lien"}
          </Button>
        </div>
      )}
      {(loadError || actionError) && <FieldError>{loadError || actionError}</FieldError>}
      {!data && !loadError && <p className="text-muted-foreground">Chargement…</p>}

      <Card className="py-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Administrateur</TableHead>
              <TableHead>Rôle</TableHead>
              <TableHead>Ajouté le</TableHead>
              <TableHead>Actif</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data?.data.map((admin) => {
              // The API refuses to change your own role or status.
              const isMe = admin.id === me.id;
              return (
                <TableRow key={admin.id}>
                  <TableCell>
                    <p className="font-bold">
                      {admin.firstName} {admin.lastName} {isMe && <Badge variant="secondary">Vous</Badge>}
                    </p>
                    <p className="text-xs text-muted-foreground">{admin.email}</p>
                  </TableCell>
                  <TableCell>
                    <Select items={ROLE_ITEMS} value={admin.role} disabled={isMe} onValueChange={(role) => role && update(admin.id, { role: role as AdminRole })}>
                      <SelectTrigger size="sm" className="w-40" aria-label={`Rôle de ${admin.firstName}`}>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {ROLE_ITEMS.map((item) => (
                          <SelectItem key={item.value} value={item.value}>
                            {item.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </TableCell>
                  <TableCell>{formatDate(admin.createdAt)}</TableCell>
                  <TableCell>
                    <Switch
                      checked={admin.isActive}
                      disabled={isMe}
                      onCheckedChange={(isActive) => update(admin.id, { isActive })}
                      aria-label={`Compte actif : ${admin.firstName}`}
                    />
                  </TableCell>
                  <TableCell className="text-right">
                    {!isMe && (
                      <Button variant="ghost" size="sm" className="text-destructive" onClick={() => setToDelete(admin)}>
                        Supprimer
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </Card>

      <TeamSessions key={sessionsVersion} />

      <AlertDialog open={toDelete !== null} onOpenChange={(open) => !open && setToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Supprimer cet administrateur ?</AlertDialogTitle>
            <AlertDialogDescription>
              {toDelete?.firstName} {toDelete?.lastName} perdra immédiatement son accès à la console. Cette action est définitive.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Annuler</AlertDialogCancel>
            <AlertDialogAction variant="destructive" onClick={remove}>
              Supprimer
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

/** Who is connected right now, on which device. Their actions are in the Journal. */
function TeamSessions() {
  const { data: sessions, error: loadError, reload } = useApi<TeamSession[]>("/admin/sessions", undefined, adminApi);
  const [error, setError] = useState("");

  async function revoke(id: string) {
    setError("");
    try {
      await adminApi(`/admin/sessions/${id}`, { method: "DELETE" });
      toast.success("Session fermée.");
      reload();
    } catch (err) {
      setError(errorMessage(err));
    }
  }

  return (
    <>
      <div>
        <h2 className="text-lg font-extrabold">Sessions ouvertes</h2>
        <p className="text-sm text-muted-foreground">Les administrateurs connectés. Leurs actions sont dans le Journal.</p>
      </div>
      {(loadError || error) && <FieldError>{loadError || error}</FieldError>}
      <Card className="py-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Administrateur</TableHead>
              <TableHead>Appareil</TableHead>
              <TableHead>Adresse IP</TableHead>
              <TableHead>Dernière activité</TableHead>
              <TableHead />
            </TableRow>
          </TableHeader>
          <TableBody>
            {sessions?.map((session) => (
              <TableRow key={session.id}>
                <TableCell>
                  <p className="font-bold">{session.adminName}</p>
                  <p className="text-xs text-muted-foreground">{session.adminEmail}</p>
                </TableCell>
                <TableCell>{deviceName(session.device)}</TableCell>
                <TableCell>{session.ip}</TableCell>
                <TableCell>{formatWhen(session.lastSeenAt)}</TableCell>
                <TableCell className="text-right">
                  {session.isCurrent ? (
                    <Badge variant="secondary">Cet appareil</Badge>
                  ) : (
                    <Button size="sm" variant="ghost" className="text-destructive" onClick={() => revoke(session.id)}>
                      Déconnecter
                    </Button>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>
    </>
  );
}
