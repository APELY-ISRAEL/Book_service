"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import { formatDuration, formatEuro } from "@/lib/format";
import { SERVICES, TEAM } from "@/mocks/proprietaire";
import type { Service } from "@/types/proprietaire";

const EMPTY: Service = { id: "", name: "", description: "", price: 0, durationMinutes: 30, isActive: true, memberIds: [] };

export default function ServicesPage() {
  const [services, setServices] = useState(SERVICES);
  const [editing, setEditing] = useState<Service | null>(null);
  const [error, setError] = useState("");

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editing) return;
    if (editing.name.trim().length < 2 || editing.memberIds.length === 0) {
      return setError("Donnez un nom au service et choisissez au moins un professionnel.");
    }
    // API: POST /shops/:shopId/services or PATCH /services/:id
    setServices(
      editing.id
        ? services.map((service) => (service.id === editing.id ? editing : service))
        : [...services, { ...editing, id: crypto.randomUUID() }],
    );
    setEditing(null);
    setError("");
  }

  function toggleMember(memberId: string, checked: boolean) {
    if (!editing) return;
    const memberIds = checked ? [...editing.memberIds, memberId] : editing.memberIds.filter((id) => id !== memberId);
    setEditing({ ...editing, memberIds });
  }

  return (
    <>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold">Services & tarifs</h1>
          <p className="text-muted-foreground">Ce que vos clients peuvent réserver en ligne.</p>
        </div>
        <Button onClick={() => setEditing(EMPTY)}>Ajouter un service</Button>
      </div>

      <Card className="py-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Service</TableHead>
              <TableHead>Durée</TableHead>
              <TableHead>Prix</TableHead>
              <TableHead>Équipe</TableHead>
              <TableHead>En ligne</TableHead>
              <TableHead />
            </TableRow>
          </TableHeader>
          <TableBody>
            {services.map((service) => (
              <TableRow key={service.id}>
                <TableCell>
                  <p className="font-bold">{service.name}</p>
                  <p className="text-xs text-muted-foreground">{service.description}</p>
                </TableCell>
                <TableCell>{formatDuration(service.durationMinutes)}</TableCell>
                <TableCell>{formatEuro(service.price)}</TableCell>
                <TableCell>{TEAM.filter((member) => service.memberIds.includes(member.id)).map((member) => member.name).join(", ")}</TableCell>
                <TableCell>
                  {/* API: PATCH /services/:id { isActive } */}
                  <Switch
                    checked={service.isActive}
                    onCheckedChange={(isActive) => setServices(services.map((item) => (item.id === service.id ? { ...item, isActive } : item)))}
                    aria-label={`${service.name} en ligne`}
                  />
                </TableCell>
                <TableCell className="text-right">
                  <Button variant="ghost" size="sm" onClick={() => setEditing(service)}>
                    Modifier
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>

      <Dialog open={!!editing} onOpenChange={(open) => !open && setEditing(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editing?.id ? "Modifier le service" : "Ajouter un service"}</DialogTitle>
          </DialogHeader>
          {editing && (
            <form id="service-form" onSubmit={save} noValidate>
              <FieldGroup>
                <Field>
                  <FieldLabel htmlFor="name">Nom</FieldLabel>
                  <Input id="name" value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} />
                </Field>
                <Field>
                  <FieldLabel htmlFor="description">Description</FieldLabel>
                  <Textarea id="description" value={editing.description} onChange={(e) => setEditing({ ...editing, description: e.target.value })} />
                </Field>
                <div className="grid grid-cols-2 gap-4">
                  <Field>
                    <FieldLabel htmlFor="duration">Durée (min)</FieldLabel>
                    <Input id="duration" type="number" min={5} step={5} value={editing.durationMinutes} onChange={(e) => setEditing({ ...editing, durationMinutes: Number(e.target.value) })} />
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="price">Prix (€)</FieldLabel>
                    <Input id="price" type="number" min={0} value={editing.price} onChange={(e) => setEditing({ ...editing, price: Number(e.target.value) })} />
                  </Field>
                </div>
                <Field>
                  <FieldLabel>Professionnels</FieldLabel>
                  {TEAM.map((member) => (
                    <Field key={member.id} orientation="horizontal">
                      <Checkbox id={`member-${member.id}`} checked={editing.memberIds.includes(member.id)} onCheckedChange={(checked) => toggleMember(member.id, checked)} />
                      <FieldLabel htmlFor={`member-${member.id}`} className="font-normal">
                        {member.name}
                      </FieldLabel>
                    </Field>
                  ))}
                </Field>
                {error && <FieldError>{error}</FieldError>}
              </FieldGroup>
            </form>
          )}
          <DialogFooter>
            <Button type="submit" form="service-form">
              Enregistrer
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
