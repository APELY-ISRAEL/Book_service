"use client";

import { useState, type FormEvent } from "react";
import { NoShop, useCurrency, useOwner } from "@/components/proprietaire/owner-context";
import { PhotoManager } from "@/components/proprietaire/photo-manager";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { api, errorMessage } from "@/lib/api";
import { formatDuration, formatMoney } from "@/lib/format";
import { useApi } from "@/lib/use-api";
import type { ApiStaffMember, Service } from "@/types/proprietaire";
import { toast } from "sonner";

type ApiService = Omit<Service, "description" | "memberIds"> & { description: string | null };

const EMPTY: Service = { id: "", name: "", description: "", price: 0, durationMinutes: 30, isActive: true, memberIds: [] };

export default function ServicesPage() {
  const { shop } = useOwner();
  if (!shop) return <NoShop />;
  return <ShopServices key={shop.id} shopId={shop.id} />;
}

function ShopServices({ shopId }: { shopId: string }) {
  const currency = useCurrency(shopId);
  const { data: apiServices, error: loadError, reload } = useApi<ApiService[]>(`/me/shops/${shopId}/services`);
  const { data: staff, reload: reloadStaff } = useApi<ApiStaffMember[]>(`/shops/${shopId}/staff`);
  const [editing, setEditing] = useState<Service | null>(null);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  // Staff members carry the services they perform.
  const services: Service[] | undefined = apiServices?.map((service) => ({
    ...service,
    description: service.description ?? "",
    memberIds: (staff ?? []).filter((member) => member.serviceIds?.includes(service.id)).map((member) => member.id),
  }));

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editing) return;
    if (editing.name.trim().length < 2) return setError("Donnez un nom au service.");
    setError("");
    setSaving(true);
    const description = editing.description.trim();
    const fields = { name: editing.name.trim(), price: editing.price, durationMinutes: editing.durationMinutes };
    try {
      const saved = editing.id
        ? await api<ApiService>(`/services/${editing.id}`, { method: "PATCH", body: { ...fields, description: description || null } })
        : await api<ApiService>(`/shops/${shopId}/services`, { method: "POST", body: { ...fields, description: description || undefined } });
      await api(`/services/${saved.id}/staff`, { method: "PUT", body: { staffIds: editing.memberIds } });
      toast.success(editing.id ? "Service modifié." : "Service créé.");
      reload();
      reloadStaff();
      setEditing(null);
    } catch (err) {
      setError(errorMessage(err));
    }
    setSaving(false);
  }

  async function setOnline(service: Service, isActive: boolean) {
    setError("");
    try {
      await api(`/services/${service.id}`, { method: "PATCH", body: { isActive } });
      toast.success(isActive ? "Service mis en ligne." : "Service retiré de la vente en ligne.");
      reload();
    } catch (err) {
      setError(errorMessage(err));
    }
  }

  async function remove(id: string) {
    setError("");
    try {
      await api(`/services/${id}`, { method: "DELETE" });
      toast.success("Service supprimé.");
      reload();
    } catch (err) {
      setError(errorMessage(err, { 409: "Ce service a déjà des réservations : retirez-le plutôt de la vente en ligne." }));
    }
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
        <Button
          onClick={() => {
            setError("");
            setEditing(EMPTY);
          }}
        >
          Ajouter un service
        </Button>
      </div>

      {(loadError || (error && !editing)) && <p role="alert">{loadError || error}</p>}
      {!services && !loadError && <p className="text-muted-foreground">Chargement…</p>}

      {services && (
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
              {services.length === 0 && (
                <TableRow>
                  <TableCell colSpan={6} className="text-center text-muted-foreground">
                    Aucun service pour le moment.
                  </TableCell>
                </TableRow>
              )}
              {services.map((service) => (
                <TableRow key={service.id}>
                  <TableCell>
                    <p className="font-bold">{service.name}</p>
                    <p className="text-xs text-muted-foreground">{service.description}</p>
                  </TableCell>
                  <TableCell>{formatDuration(service.durationMinutes)}</TableCell>
                  <TableCell>{formatMoney(service.price, currency)}</TableCell>
                  <TableCell>{(staff ?? []).filter((member) => service.memberIds.includes(member.id)).map((member) => member.name).join(", ")}</TableCell>
                  <TableCell>
                    <Switch checked={service.isActive} onCheckedChange={(isActive) => setOnline(service, isActive)} aria-label={`${service.name} en ligne`} />
                  </TableCell>
                  <TableCell className="text-right">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setError("");
                        setEditing(service);
                      }}
                    >
                      Modifier
                    </Button>
                    <Button variant="ghost" size="sm" className="text-destructive" onClick={() => remove(service.id)}>
                      Supprimer
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      )}

      <Dialog open={!!editing} onOpenChange={(open) => !open && setEditing(null)}>
        <DialogContent className="max-h-[90svh] overflow-y-auto sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>{editing?.id ? "Modifier le service" : "Ajouter un service"}</DialogTitle>
          </DialogHeader>
          {editing && (
            <form id="service-form" onSubmit={save} noValidate>
              <FieldGroup>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field>
                    <FieldLabel htmlFor="name">Nom</FieldLabel>
                    <Input id="name" value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} />
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="description">Description</FieldLabel>
                    <Input id="description" value={editing.description} onChange={(e) => setEditing({ ...editing, description: e.target.value })} />
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="duration">Durée (min)</FieldLabel>
                    <Input id="duration" type="number" min={5} step={5} value={editing.durationMinutes} onChange={(e) => setEditing({ ...editing, durationMinutes: Number(e.target.value) })} />
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="price">Prix ({currency})</FieldLabel>
                    <Input id="price" type="number" min={0} value={editing.price} onChange={(e) => setEditing({ ...editing, price: Number(e.target.value) })} />
                  </Field>
                </div>
                <Field>
                  <FieldLabel>Professionnels</FieldLabel>
                  {(staff ?? []).length === 0 && <FieldDescription>Ajoutez d&apos;abord vos professionnels depuis la page Équipe.</FieldDescription>}
                  <div className="grid gap-2 sm:grid-cols-2">
                    {(staff ?? []).map((member) => (
                      <Field key={member.id} orientation="horizontal">
                        <Checkbox id={`member-${member.id}`} checked={editing.memberIds.includes(member.id)} onCheckedChange={(checked) => toggleMember(member.id, checked)} />
                        <FieldLabel htmlFor={`member-${member.id}`} className="font-normal">
                          {member.name}
                        </FieldLabel>
                      </Field>
                    ))}
                  </div>
                </Field>
                {error && <FieldError>{error}</FieldError>}
              </FieldGroup>
            </form>
          )}
          {editing?.id ? (
            <Field>
              <FieldLabel>Photos</FieldLabel>
              <PhotoManager base={`/services/${editing.id}/photos`} />
            </Field>
          ) : (
            <p className="text-sm text-muted-foreground">Vous pourrez ajouter des photos une fois le service créé.</p>
          )}
          <DialogFooter>
            <Button type="submit" form="service-form" disabled={saving}>
              Enregistrer
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
