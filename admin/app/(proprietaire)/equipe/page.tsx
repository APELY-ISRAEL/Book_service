"use client";

import { useState, type FormEvent } from "react";
import { NoShop, useOwner } from "@/components/proprietaire/owner-context";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { api, errorMessage } from "@/lib/api";
import { useApi } from "@/lib/use-api";
import { isValidEmail } from "@/lib/validation";
import type { ApiStaffMember } from "@/types/proprietaire";

const ROLE_LABELS: Record<ApiStaffMember["role"], string> = {
  owner: "Propriétaire",
  manager: "Gérant",
  staff: "Professionnel",
};

/** Identity colors of the agenda, assigned in turn. */
const COLORS = ["#0B8A78", "#D97706", "#2563EB", "#DB2777", "#7C3AED", "#65A30D"];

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
  const [name, setName] = useState("");
  const [addError, setAddError] = useState("");
  const [email, setEmail] = useState("");
  const [inviteError, setInviteError] = useState("");

  async function add(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (name.trim().length < 2) return setAddError("Saisissez le nom du professionnel.");
    setAddError("");
    try {
      const color = COLORS[(team?.length ?? 0) % COLORS.length];
      await api(`/shops/${shopId}/staff`, { method: "POST", body: { name: name.trim(), color } });
      setName("");
      reloadTeam();
    } catch (err) {
      setAddError(errorMessage(err));
    }
  }

  async function invite(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!isValidEmail(email)) return setInviteError("Saisissez une adresse e-mail valide.");
    setInviteError("");
    try {
      await api(`/shops/${shopId}/invitations`, { method: "POST", body: { email: email.trim() } });
      setEmail("");
      reloadInvitations();
    } catch (err) {
      setInviteError(errorMessage(err, { 409: "Une invitation est déjà en attente pour cette adresse." }));
    }
  }

  const pending = (invitations ?? []).filter((invitation) => !invitation.acceptedAt);

  return (
    <>
      <div>
        <h1 className="text-2xl font-extrabold">Équipe</h1>
        <p className="text-muted-foreground">Les professionnels de votre établissement.</p>
      </div>

      {loadError && <p role="alert">{loadError}</p>}

      <div className="grid gap-4 lg:grid-cols-[2fr_1fr]">
        <Card className="py-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Membre</TableHead>
                <TableHead>Rôle</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {team?.length === 0 && pending.length === 0 && (
                <TableRow>
                  <TableCell colSpan={2} className="text-center text-muted-foreground">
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
                    <Badge variant="secondary">{ROLE_LABELS[member.role]}</Badge>
                  </TableCell>
                </TableRow>
              ))}
              {pending.map((invitation) => (
                <TableRow key={invitation.id}>
                  <TableCell className="text-muted-foreground">{invitation.email}</TableCell>
                  <TableCell>
                    <Badge variant="outline">Invitation envoyée</Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>

        <div className="flex flex-col gap-4">
          <Card>
            <CardHeader>
              <CardTitle>Ajouter un professionnel</CardTitle>
              <CardDescription>Il apparaît dans l&apos;agenda et peut être réservé, sans avoir de compte.</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={add} noValidate>
                <FieldGroup>
                  <Field>
                    <FieldLabel htmlFor="member-name">Nom</FieldLabel>
                    <Input id="member-name" value={name} onChange={(e) => setName(e.target.value)} />
                  </Field>
                  {addError && <FieldError>{addError}</FieldError>}
                  <Button type="submit">Ajouter</Button>
                </FieldGroup>
              </form>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Inviter un membre</CardTitle>
              <CardDescription>Il recevra un e-mail pour créer son accès.</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={invite} noValidate>
                <FieldGroup>
                  <Field>
                    <FieldLabel htmlFor="invite-email">Adresse e-mail</FieldLabel>
                    <Input id="invite-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
                  </Field>
                  {inviteError && <FieldError>{inviteError}</FieldError>}
                  <Button type="submit">Envoyer l&apos;invitation</Button>
                </FieldGroup>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  );
}
