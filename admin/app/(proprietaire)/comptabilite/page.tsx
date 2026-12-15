"use client";

import { useMemo, useState, type FormEvent } from "react";
import { ChevronLeft, ChevronRight, Pencil, Plus, Trash2 } from "lucide-react";
import { NoShop, useOwner } from "@/components/proprietaire/owner-context";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableFooter, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { api, errorMessage } from "@/lib/api";
import { addDays, parseDay, toDay, toTime } from "@/lib/dates";
import { formatMoney } from "@/lib/format";
import { useApi } from "@/lib/use-api";
import type { Paginated } from "@/types/admin";
import { PAYMENT_METHOD_LABELS, type ApiStaffMember, type Payment, type PaymentMethod, type PaymentSummary, type ShopSettings } from "@/types/proprietaire";
import { toast } from "sonner";

const NONE = "none";
const EMPTY_FORM = { clientName: "", time: "", serviceId: NONE, memberId: NONE, amount: "", method: "cash" as PaymentMethod };

export default function ComptabilitePage() {
  const { shop } = useOwner();
  if (!shop) return <NoShop />;
  return <ShopAccounting key={shop.id} shopId={shop.id} />;
}

function ShopAccounting({ shopId }: { shopId: string }) {
  const [today] = useState(() => toDay(new Date()));
  const [day, setDay] = useState(today);
  const range = useMemo(() => ({ from: parseDay(day).toISOString(), to: parseDay(addDays(day, 1)).toISOString() }), [day]);
  const listQuery = useMemo(() => ({ ...range, limit: "100" }), [range]);
  const { data: payments, error: loadError, reload: reloadPayments } = useApi<Paginated<Payment>>(`/shops/${shopId}/payments`, listQuery);
  const { data: summary, reload: reloadSummary } = useApi<PaymentSummary>(`/shops/${shopId}/payments/summary`, range);
  const { data: services } = useApi<{ id: string; name: string; price: number }[]>(`/me/shops/${shopId}/services`);
  const { data: staff } = useApi<ApiStaffMember[]>(`/shops/${shopId}/staff`);
  const { data: settings } = useApi<ShopSettings>(`/shops/${shopId}/settings`);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");

  const currency = summary?.currency ?? settings?.currency ?? "EUR";
  const dayEntries = [...(payments?.data ?? [])].sort((a, b) => a.paidAt.localeCompare(b.paidAt));
  const total = summary?.total ?? 0;
  const walkIns = dayEntries.filter((entry) => entry.source === "walk-in").length;
  const methodItems = (settings?.paymentMethods ?? []).map((value) => ({ value, label: PAYMENT_METHOD_LABELS[value] }));
  const serviceItems = [{ value: NONE, label: "Autre" }, ...(services ?? []).map((service) => ({ value: service.id, label: service.name }))];
  const memberItems = [{ value: NONE, label: "Non précisé" }, ...(staff ?? []).map((member) => ({ value: member.id, label: member.name }))];
  const byMethod = (Object.keys(PAYMENT_METHOD_LABELS) as PaymentMethod[]).map((method) => ({ label: PAYMENT_METHOD_LABELS[method], amount: summary?.byMethod[method] ?? 0 }));

  function reload() {
    reloadPayments();
    reloadSummary();
  }

  function openDialog() {
    const now = new Date();
    setForm({
      ...EMPTY_FORM,
      time: `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`,
      method: settings?.paymentMethods[0] ?? "cash",
    });
    setEditingId(null);
    setError("");
    setDialogOpen(true);
  }

  function openEdit(entry: Payment) {
    setForm({
      clientName: entry.clientName,
      time: toTime(entry.paidAt),
      serviceId: entry.serviceId ?? NONE,
      memberId: entry.staffId ?? NONE,
      amount: String(entry.amount),
      method: entry.method,
    });
    setEditingId(entry.id);
    setError("");
    setDialogOpen(true);
  }

  function chooseService(serviceId: string) {
    // The price is pre-filled from the service and can still be changed (discount, extra…).
    const service = services?.find((item) => item.id === serviceId);
    setForm({ ...form, serviceId, amount: service ? String(service.price) : form.amount });
  }

  async function addEntry(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const amount = Number(form.amount.replace(",", "."));
    if (!form.time || Number.isNaN(amount) || amount <= 0) return setError("Indiquez l'heure et un montant valide.");
    const clientName = form.clientName.trim();
    if (clientName.length === 1) return setError("Le nom du client contient au moins 2 caractères.");
    setError("");
    const [hours, minutes] = form.time.split(":").map(Number);
    const paidAt = parseDay(day);
    paidAt.setHours(hours, minutes);
    try {
      const fields = { clientName: clientName || "Client de passage", amount, method: form.method, paidAt: paidAt.toISOString() };
      const serviceId = form.serviceId === NONE ? null : form.serviceId;
      const staffId = form.memberId === NONE ? null : form.memberId;
      if (editingId) {
        await api(`/payments/${editingId}`, { method: "PATCH", body: { ...fields, serviceId, staffId } });
      } else {
        await api(`/shops/${shopId}/payments`, { method: "POST", body: { ...fields, ...(serviceId ? { serviceId } : {}), ...(staffId ? { staffId } : {}) } });
      }
      toast.success(editingId ? "Passage modifié." : "Passage enregistré.");
      setDialogOpen(false);
      reload();
    } catch (err) {
      setError(errorMessage(err, { 400: "Ce moyen de paiement n'est pas accepté : vérifiez les paramètres." }));
    }
  }

  async function removeEntry(id: string) {
    setActionError("");
    try {
      await api(`/payments/${id}`, { method: "DELETE" });
      toast.success("Passage supprimé.");
      reload();
    } catch (err) {
      setActionError(errorMessage(err));
    }
  }

  return (
    <>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold">Comptabilité</h1>
          <p className="text-muted-foreground">Les comptes de la journée : tous les passages encaissés, avec ou sans réservation.</p>
        </div>
        <Button onClick={openDialog}>
          <Plus />
          Ajouter un passage
        </Button>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Button variant="outline" size="icon" aria-label="Jour précédent" onClick={() => setDay(addDays(day, -1))}>
          <ChevronLeft />
        </Button>
        <Button variant="outline" size="icon" aria-label="Jour suivant" onClick={() => setDay(addDays(day, 1))}>
          <ChevronRight />
        </Button>
        <Button variant="outline" onClick={() => setDay(today)}>
          Aujourd&apos;hui
        </Button>
        <span className="ml-2 font-bold first-letter:uppercase">
          {parseDay(day).toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
        </span>
      </div>

      {(loadError || actionError) && <FieldError>{loadError || actionError}</FieldError>}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { label: "Total encaissé", value: formatMoney(total, currency) },
          { label: "Passages", value: String(summary?.count ?? 0) },
          { label: "Dont sans réservation", value: String(walkIns) },
          { label: "Panier moyen", value: summary?.count ? formatMoney(summary.averageTicket, currency) : "—" },
        ].map((kpi) => (
          <Card key={kpi.label}>
            <CardHeader>
              <CardDescription>{kpi.label}</CardDescription>
              <CardTitle className="text-2xl font-extrabold">{kpi.value}</CardTitle>
            </CardHeader>
          </Card>
        ))}
      </div>

      <div className="grid gap-4 xl:grid-cols-[2fr_1fr]">
        <Card className="py-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Heure</TableHead>
                <TableHead>Client</TableHead>
                <TableHead>Prestation</TableHead>
                <TableHead>Paiement</TableHead>
                <TableHead className="text-right">Montant</TableHead>
                <TableHead />
              </TableRow>
            </TableHeader>
            <TableBody>
              {dayEntries.map((entry) => (
                <TableRow key={entry.id}>
                  <TableCell className="font-bold">{toTime(entry.paidAt)}</TableCell>
                  <TableCell>
                    <p className="font-semibold">{entry.clientName}</p>
                    <Badge variant={entry.source === "walk-in" ? "outline" : "secondary"}>
                      {entry.source === "walk-in" ? "Sans réservation" : "Réservation"}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <p>{services?.find((service) => service.id === entry.serviceId)?.name ?? "—"}</p>
                    <p className="text-xs text-muted-foreground">{staff?.find((member) => member.id === entry.staffId)?.name}</p>
                  </TableCell>
                  <TableCell>{PAYMENT_METHOD_LABELS[entry.method]}</TableCell>
                  <TableCell className="text-right font-bold">{formatMoney(entry.amount, currency)}</TableCell>
                  <TableCell className="text-right">
                    {entry.source === "walk-in" && (
                      <>
                        <Button variant="ghost" size="icon" aria-label="Modifier ce passage" onClick={() => openEdit(entry)}>
                          <Pencil />
                        </Button>
                        <Button variant="ghost" size="icon" aria-label="Supprimer ce passage" onClick={() => removeEntry(entry.id)}>
                          <Trash2 />
                        </Button>
                      </>
                    )}
                  </TableCell>
                </TableRow>
              ))}
              {dayEntries.length === 0 && (
                <TableRow>
                  <TableCell colSpan={6} className="py-10 text-center text-muted-foreground">
                    Aucun passage enregistré ce jour-là.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
            <TableFooter>
              <TableRow>
                <TableCell colSpan={4} className="font-bold">
                  Total de la journée
                </TableCell>
                <TableCell className="text-right font-extrabold">{formatMoney(total, currency)}</TableCell>
                <TableCell />
              </TableRow>
            </TableFooter>
          </Table>
        </Card>

        <div className="flex flex-col gap-4">
          <Card>
            <CardHeader>
              <CardTitle>Par moyen de paiement</CardTitle>
              <CardDescription>Pour vérifier la caisse en fin de journée.</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-2 text-sm">
              {byMethod.map((item) => (
                <div key={item.label} className="flex justify-between">
                  <span>{item.label}</span>
                  <span className="font-bold">{formatMoney(item.amount, currency)}</span>
                </div>
              ))}
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Par professionnel</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-2 text-sm">
              {summary?.byStaff.length === 0 && <p className="text-muted-foreground">Aucun passage ce jour-là.</p>}
              {summary?.byStaff.map((item) => (
                <div key={item.staffId ?? "none"} className="flex justify-between">
                  <span>
                    {item.name ?? "Non précisé"} · {item.count} passage{item.count > 1 ? "s" : ""}
                  </span>
                  <span className="font-bold">{formatMoney(item.total, currency)}</span>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingId ? "Modifier ce passage" : "Ajouter un passage"}</DialogTitle>
            <DialogDescription>Pour un client venu sans réservation.</DialogDescription>
          </DialogHeader>
          <form id="cash-entry" onSubmit={addEntry} noValidate>
            <FieldGroup>
              <div className="grid grid-cols-2 gap-4">
                <Field>
                  <FieldLabel htmlFor="client">Client (facultatif)</FieldLabel>
                  <Input id="client" placeholder="Client de passage" value={form.clientName} onChange={(e) => setForm({ ...form, clientName: e.target.value })} />
                </Field>
                <Field>
                  <FieldLabel htmlFor="time">Heure</FieldLabel>
                  <Input id="time" type="time" value={form.time} onChange={(e) => setForm({ ...form, time: e.target.value })} />
                </Field>
              </div>
              <Field>
                <FieldLabel htmlFor="service">Prestation</FieldLabel>
                <Select items={serviceItems} value={form.serviceId} onValueChange={(value) => value && chooseService(value)}>
                  <SelectTrigger id="service" className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {serviceItems.map((item) => (
                      <SelectItem key={item.value} value={item.value}>
                        {item.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>
              <div className="grid grid-cols-2 gap-4">
                <Field>
                  <FieldLabel htmlFor="member">Professionnel</FieldLabel>
                  <Select items={memberItems} value={form.memberId} onValueChange={(value) => value && setForm({ ...form, memberId: value })}>
                    <SelectTrigger id="member" className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {memberItems.map((item) => (
                        <SelectItem key={item.value} value={item.value}>
                          {item.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </Field>
                <Field>
                  <FieldLabel htmlFor="amount">Montant ({currency})</FieldLabel>
                  <Input id="amount" inputMode="decimal" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} />
                </Field>
              </div>
              <Field>
                <FieldLabel htmlFor="method">Moyen de paiement</FieldLabel>
                <Select items={methodItems} value={form.method} onValueChange={(value) => value && setForm({ ...form, method: value as PaymentMethod })}>
                  <SelectTrigger id="method" className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {methodItems.map((item) => (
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
            <Button type="submit" form="cash-entry">
              Enregistrer
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
