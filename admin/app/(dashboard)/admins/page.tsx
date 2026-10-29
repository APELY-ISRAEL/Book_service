"use client";

import { useState, type FormEvent } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatDate } from "@/lib/format";
import { ADMIN_ROLE_LABELS, type AdminRole } from "@/lib/navigation";
import { isValidEmail } from "@/lib/validation";
import { ADMINS, CURRENT_ADMIN } from "@/mocks/admin";

const ROLE_ITEMS = [
  { value: "admin", label: ADMIN_ROLE_LABELS.admin },
  { value: "super_admin", label: ADMIN_ROLE_LABELS.super_admin },
];

export default function AdminsPage() {
  const [admins, setAdmins] = useState(ADMINS);
  const [inviteOpen, setInviteOpen] = useState(false);
  const [form, setForm] = useState({ firstName: "", lastName: "", email: "", role: "admin" as AdminRole });
  const [error, setError] = useState("");

  if (CURRENT_ADMIN.role !== "super_admin") {
    return <p className="text-muted-foreground">Cette page est réservée au Super Admin.</p>;
  }

  function update(id: string, changes: { role?: AdminRole; isActive?: boolean }) {
    // API: PATCH /admin/admins/:id
    setAdmins(admins.map((admin) => (admin.id === id ? { ...admin, ...changes } : admin)));
  }

  function invite(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!form.firstName || !form.lastName || !isValidEmail(form.email)) return setError("Remplissez le prénom, le nom et une adresse e-mail valide.");
    // API: POST /admin/admins — sends the activation email (/activate?token=…).
    setAdmins([...admins, { ...form, id: crypto.randomUUID(), phoneNumber: null, isActive: true, createdAt: new Date().toISOString() }]);
    setForm({ firstName: "", lastName: "", email: "", role: "admin" });
    setError("");
    setInviteOpen(false);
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
                    <FieldLabel htmlFor="first-name">Prénom</FieldLabel>
                    <Input id="first-name" value={form.firstName} onChange={(e) => setForm({ ...form, firstName: e.target.value })} />
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="last-name">Nom</FieldLabel>
                    <Input id="last-name" value={form.lastName} onChange={(e) => setForm({ ...form, lastName: e.target.value })} />
                  </Field>
                </div>
                <Field>
                  <FieldLabel htmlFor="invite-email">Adresse e-mail</FieldLabel>
                  <Input id="invite-email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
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
              <Button type="submit" form="invite-admin">
                Envoyer l&apos;invitation
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <Card className="py-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Administrateur</TableHead>
              <TableHead>Rôle</TableHead>
              <TableHead>Ajouté le</TableHead>
              <TableHead>Actif</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {admins.map((admin) => {
              // The API refuses to change your own role or status.
              const isMe = admin.id === CURRENT_ADMIN.id;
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
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </Card>
    </>
  );
}
