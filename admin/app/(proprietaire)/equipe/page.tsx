"use client";

import { useState, type FormEvent } from "react";
import { NoShop, useOwner } from "@/components/proprietaire/owner-context";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { api, errorMessage } from "@/lib/api";
import { useApi } from "@/lib/use-api";
import { isValidEmail } from "@/lib/validation";
import type { ApiStaffMember } from "@/types/proprietaire";
import { toast } from "sonner";

const ROLE_LABELS: Record<ApiStaffMember["role"], string> = {
  owner: "Propriétaire",
  manager: "Gérant",
  staff: "Professionnel",
};

/** Identity colors of the agenda, assigned in turn. */
const COLORS = ["#2B4C7E", "#D97706", "#0891B2", "#DB2777", "#7C3AED", "#475569"];

type AssignableRole = "staff" | "manager";

const ROLE_ITEMS: { value: AssignableRole; label: string }[] = [
  { value: "staff", label: ROLE_LABELS.staff },
  { value: "manager", label: ROLE_LABELS.manager },
];

function RoleSelect({ id, value, onChange }: { id: string; value: AssignableRole; onChange: (role: AssignableRole) => void }) {
  return (
    <Field>
      <FieldLabel htmlFor={id}>Rôle</FieldLabel>
      <Select items={ROLE_ITEMS} value={value} onValueChange={(role) => role && onChange(role)}>
        <SelectTrigger id={id} className="w-full">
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
  );
}

const EMPTY_MEMBER = { id: "", name: "", email: "", role: "staff" as AssignableRole, isOwner: false, isActive: true };
const EMPTY_INVITE = { email: "", role: "staff" as AssignableRole };

interface Invitation {
  id: string;
  email: string;
  acceptedAt: string | null;
}

export default function EquipePage() {
  const { shop } = useOwner();
  if (!shop) return <NoShop />;
  return <ShopTeam key={shop.id} shopId={shop.id} />;
}

function ShopTeam({ shopId }: { shopId: string }) {
  const { data: team, error: loadError, reload: reloadTeam } = useApi<ApiStaffMember[]>(`/shops/${shopId}/staff`);
  const { data: invitations, reload: reloadInvitations } = useApi<Invitation[]>(`/shops/${shopId}/invitations`);
  const [member, setMember] = useState<typeof EMPTY_MEMBER | null>(null);
  const [addError, setAddError] = useState("");
  const [invitation, setInvitation] = useState<typeof EMPTY_INVITE | null>(null);
  const [inviteError, setInviteError] = useState("");
  const [actionError, setActionError] = useState("");

  async function add(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!member) return;
    const email = member.email.trim();
    if (member.name.trim().length < 2) return setAddError("Saisissez le nom du professionnel.");
    if (email && !isValidEmail(email)) return setAddError("Saisissez une adresse e-mail valide, ou laissez le champ vide.");
    setAddError("");
    try {
      const color = COLORS[(team?.length ?? 0) % COLORS.length];
      const name = member.name.trim();
      if (member.id) {
        // The API refuses to assign a role to the owner.
        await api(`/staff/${member.id}`, { method: "PATCH", body: { name, email: email || null, isActive: member.isActive, ...(member.isOwner ? {} : { role: member.role }) } });
      } else {
        await api(`/shops/${shopId}/staff`, { method: "POST", body: { name, role: member.role, color, ...(email ? { email } : {}) } });
      }
      toast.success(member.id ? "Membre modifié." : "Membre ajouté à l'équipe.");
      setMember(null);
      reloadTeam();
    } catch (err) {
      setAddError(errorMessage(err, { 409: "Cette adresse e-mail est déjà utilisée dans votre équipe." }));
    }
  }

  async function invite(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!invitation) return;
    if (!isValidEmail(invitation.email)) return setInviteError("Saisissez une adresse e-mail valide.");
    setInviteError("");
    try {
      await api(`/shops/${shopId}/invitations`, { method: "POST", body: { email: invitation.email.trim(), role: invitation.role } });
      toast.success("Invitation envoyée.");
      setInvitation(null);
      reloadInvitations();
    } catch (err) {
      setInviteError(errorMessage(err, { 409: "Une invitation est déjà en attente pour cette adresse." }));
    }
  }

  async function removeMember(id: string) {
    setActionError("");
    try {
      await api(`/staff/${id}`, { method: "DELETE" });
      toast.success("Membre retiré de l'équipe.");
      reloadTeam();
    } catch (err) {
      setActionError(errorMessage(err, { 409: "Ce membre ne peut pas être retiré : désactivez-le plutôt." }));
    }
  }

  async function cancelInvitation(id: string) {
    setActionError("");
    try {
      await api(`/invitations/${id}`, { method: "DELETE" });
      toast.success("Invitation annulée.");
      reloadInvitations();
    } catch (err) {
      setActionError(errorMessage(err));
    }
  }

  const pending = (invitations ?? []).filter((invitation) => !invitation.acceptedAt);

  return (
    <>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold">Équipe</h1>
          <p className="text-muted-foreground">Les professionnels de votre établissement.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            variant="outline"
            onClick={() => {
              setInviteError("");
              setInvitation(EMPTY_INVITE);
            }}
          >
            Inviter un membre
          </Button>
          <Button
            onClick={() => {
              setAddError("");
              setMember(EMPTY_MEMBER);
            }}
          >
            Ajouter un professionnel
          </Button>
        </div>
      </div>

      {(loadError || actionError) && <p role="alert">{loadError || actionError}</p>}

      <Card className="py-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Membre</TableHead>
              <TableHead>Rôle</TableHead>
              <TableHead />
            </TableRow>
          </TableHeader>
          <TableBody>
            {team?.length === 0 && pending.length === 0 && (
              <TableRow>
                <TableCell colSpan={3} className="text-center text-muted-foreground">
                  Aucun professionnel pour le moment.
                </TableCell>
              </TableRow>
            )}
            {team?.map((member) => (
              <TableRow key={member.id}>
                <TableCell>
                  <div className="flex items-center gap-3">
                    <span className="size-3 rounded-full" style={{ backgroundColor: member.color }} aria-hidden />
                    <div>
                      <p className="font-bold">{member.name}</p>
                      <p className="text-xs text-muted-foreground">{member.email}</p>
                    </div>
                  </div>
                </TableCell>
                <TableCell>
                  <Badge variant="secondary">{ROLE_LABELS[member.role]}</Badge> {!member.isActive && <Badge variant="outline">Inactif</Badge>}
                </TableCell>
                <TableCell className="text-right whitespace-nowrap">
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => {
                      setAddError("");
                      setMember({ id: member.id, name: member.name, email: member.email ?? "", role: member.role === "manager" ? "manager" : "staff", isOwner: member.role === "owner", isActive: member.isActive });
                    }}
                  >
                    Modifier
                  </Button>
                  {member.role !== "owner" && (
                    <Button size="sm" variant="ghost" className="text-destructive" onClick={() => removeMember(member.id)}>
                      Retirer
                    </Button>
                  )}
                </TableCell>
              </TableRow>
            ))}
            {pending.map((invitation) => (
              <TableRow key={invitation.id}>
                <TableCell className="text-muted-foreground">{invitation.email}</TableCell>
                <TableCell>
                  <Badge variant="outline">Invitation envoyée</Badge>
                </TableCell>
                <TableCell className="text-right">
                  <Button size="sm" variant="ghost" className="text-destructive" onClick={() => cancelInvitation(invitation.id)}>
                    Annuler
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>

      <Dialog open={member !== null} onOpenChange={(open) => !open && setMember(null)}>
        <DialogContent className="sm:max-w-xl">
          <DialogHeader>
            <DialogTitle>{member?.id ? "Modifier ce membre" : "Ajouter un professionnel"}</DialogTitle>
            <DialogDescription>Il apparaît dans l&apos;agenda et peut être réservé, sans avoir de compte.</DialogDescription>
          </DialogHeader>
          {member && (
            <form id="add-member" onSubmit={add} noValidate>
              <FieldGroup>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field>
                    <FieldLabel htmlFor="member-name">Nom</FieldLabel>
                    <Input id="member-name" value={member.name} onChange={(e) => setMember({ ...member, name: e.target.value })} />
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="member-email">Adresse e-mail (facultatif)</FieldLabel>
                    <Input id="member-email" type="email" value={member.email} onChange={(e) => setMember({ ...member, email: e.target.value })} />
                  </Field>
                  {!member.isOwner && <RoleSelect id="member-role" value={member.role} onChange={(role) => setMember({ ...member, role })} />}
                </div>
                {member.id && (
                  <Field orientation="horizontal">
                    <Switch id="member-active" checked={member.isActive} onCheckedChange={(isActive) => setMember({ ...member, isActive })} />
                    <FieldLabel htmlFor="member-active" className="font-normal">
                      Actif : peut être réservé
                    </FieldLabel>
                  </Field>
                )}
                {addError && <FieldError>{addError}</FieldError>}
              </FieldGroup>
            </form>
          )}
          <DialogFooter>
            <Button type="submit" form="add-member">
              {member?.id ? "Enregistrer" : "Ajouter"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={invitation !== null} onOpenChange={(open) => !open && setInvitation(null)}>
        <DialogContent className="sm:max-w-xl">
          <DialogHeader>
            <DialogTitle>Inviter un membre</DialogTitle>
            <DialogDescription>Il recevra un e-mail pour créer son accès.</DialogDescription>
          </DialogHeader>
          {invitation && (
            <form id="invite-member" onSubmit={invite} noValidate>
              <FieldGroup>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field>
                    <FieldLabel htmlFor="invite-email">Adresse e-mail</FieldLabel>
                    <Input id="invite-email" type="email" value={invitation.email} onChange={(e) => setInvitation({ ...invitation, email: e.target.value })} />
                  </Field>
                  <RoleSelect id="invite-role" value={invitation.role} onChange={(role) => setInvitation({ ...invitation, role })} />
                </div>
                {inviteError && <FieldError>{inviteError}</FieldError>}
              </FieldGroup>
            </form>
          )}
          <DialogFooter>
            <Button type="submit" form="invite-member">
              Envoyer l&apos;invitation
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
