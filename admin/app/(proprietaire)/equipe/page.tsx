"use client";

import { useState, type FormEvent } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { isValidEmail } from "@/lib/validation";
import { INVITATIONS, TEAM } from "@/mocks/proprietaire";

export default function EquipePage() {
  const [invitations, setInvitations] = useState(INVITATIONS);
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");

  function invite(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!isValidEmail(email)) return setError("Saisissez une adresse e-mail valide.");
    // API: invite a team member.
    setInvitations([...invitations, { email: email.trim(), role: "Professionnel" }]);
    setEmail("");
    setError("");
  }

  return (
    <>
      <div>
        <h1 className="text-2xl font-extrabold">Équipe</h1>
        <p className="text-muted-foreground">Les professionnels de votre établissement.</p>
      </div>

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
              {TEAM.map((member) => (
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
                    <Badge variant="secondary">{member.role}</Badge>
                  </TableCell>
                </TableRow>
              ))}
              {invitations.map((invitation) => (
                <TableRow key={invitation.email}>
                  <TableCell className="text-muted-foreground">{invitation.email}</TableCell>
                  <TableCell>
                    <Badge variant="outline">Invitation envoyée</Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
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
                {error && <FieldError>{error}</FieldError>}
                <Button type="submit">Envoyer l&apos;invitation</Button>
              </FieldGroup>
            </form>
          </CardContent>
        </Card>
      </div>
    </>
  );
}
