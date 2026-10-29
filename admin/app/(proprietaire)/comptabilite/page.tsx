"use client";

import { useState, type FormEvent } from "react";
import { ChevronLeft, ChevronRight, Lock, Plus, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableFooter, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { addDays, parseDay } from "@/lib/dates";
import { formatEuro } from "@/lib/format";
import { CASH_ENTRIES, SERVICES, TEAM, TODAY } from "@/mocks/proprietaire";
import type { CashEntry, PaymentMethod } from "@/types/proprietaire";

const METHOD_LABELS: Record<PaymentMethod, string> = {
  cash: "Espèces",
  card: "Carte",
  mobile: "Mobile Money",
  transfer: "Virement",
};

const METHOD_ITEMS = Object.entries(METHOD_LABELS).map(([value, label]) => ({ value, label }));
const SERVICE_ITEMS = SERVICES.map((service) => ({ value: service.id, label: service.name }));
const MEMBER_ITEMS = TEAM.map((member) => ({ value: member.id, label: member.name }));

const EMPTY_FORM = { clientName: "", time: "", serviceId: SERVICES[0].id, memberId: TEAM[0].id, amount: String(SERVICES[0].price), method: "cash" as PaymentMethod };

export default function ComptabilitePage() {
  const [entries, setEntries] = useState(CASH_ENTRIES);
  const [day, setDay] = useState(TODAY);
  const [closedDays, setClosedDays] = useState<string[]>([]);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [error, setError] = useState("");

  const dayEntries = entries.filter((entry) => entry.date === day).sort((a, b) => a.time.localeCompare(b.time));
  const total = dayEntries.reduce((sum, entry) => sum + entry.amount, 0);
  const walkIns = dayEntries.filter((entry) => entry.source === "walk-in").length;
  const isClosed = closedDays.includes(day);

  const byMethod = METHOD_ITEMS.map((item) => ({
    label: item.label,
    amount: dayEntries.filter((entry) => entry.method === item.value).reduce((sum, entry) => sum + entry.amount, 0),
  }));
  const byMember = TEAM.map((member) => {
    const memberEntries = dayEntries.filter((entry) => entry.memberId === member.id);
    return { name: member.name, count: memberEntries.length, amount: memberEntries.reduce((sum, entry) => sum + entry.amount, 0) };
  });

  function openDialog() {
    const now = new Date();
    setForm({ ...EMPTY_FORM, time: `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}` });
    setError("");
    setDialogOpen(true);
  }

  function chooseService(serviceId: string) {
    // The price is pre-filled from the service and can still be changed (discount, extra…).
    const service = SERVICES.find((item) => item.id === serviceId);
    setForm({ ...form, serviceId, amount: String(service?.price ?? "") });
  }

  function addEntry(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const amount = Number(form.amount.replace(",", "."));
    if (!form.time || Number.isNaN(amount) || amount <= 0) return setError("Indiquez l'heure et un montant valide.");
    // API: record a walk-in payment for the shop.
    const entry: CashEntry = {
      id: crypto.randomUUID(),
      date: day,
      time: form.time,
      clientName: form.clientName.trim() || "Client de passage",
      serviceId: form.serviceId,
      memberId: form.memberId,
      amount,
      method: form.method,
      source: "walk-in",
    };
    setEntries([...entries, entry]);
    setDialogOpen(false);
  }

  return (
    <>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold">Comptabilité</h1>
          <p className="text-muted-foreground">Les comptes de la journée : tous les passages encaissés, avec ou sans réservation.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" disabled={isClosed} onClick={() => setClosedDays([...closedDays, day])}>
            <Lock />
            Clôturer la journée
          </Button>
          <Button disabled={isClosed} onClick={openDialog}>
            <Plus />
            Ajouter un passage
          </Button>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Button variant="outline" size="icon" aria-label="Jour précédent" onClick={() => setDay(addDays(day, -1))}>
          <ChevronLeft />
        </Button>
        <Button variant="outline" size="icon" aria-label="Jour suivant" onClick={() => setDay(addDays(day, 1))}>
          <ChevronRight />
        </Button>
        <Button variant="outline" onClick={() => setDay(TODAY)}>
          Aujourd&apos;hui
        </Button>
        <span className="ml-2 font-bold first-letter:uppercase">
          {parseDay(day).toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
        </span>
        {isClosed && <Badge variant="secondary">Journée clôturée</Badge>}
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { label: "Total encaissé", value: formatEuro(total) },
          { label: "Passages", value: String(dayEntries.length) },
          { label: "Dont sans réservation", value: String(walkIns) },
          { label: "Panier moyen", value: dayEntries.length ? formatEuro(total / dayEntries.length) : "—" },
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
                  <TableCell className="font-bold">{entry.time}</TableCell>
                  <TableCell>
                    <p className="font-semibold">{entry.clientName}</p>
                    <Badge variant={entry.source === "walk-in" ? "outline" : "secondary"}>
                      {entry.source === "walk-in" ? "Sans réservation" : "Réservation"}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <p>{SERVICES.find((service) => service.id === entry.serviceId)?.name}</p>
                    <p className="text-xs text-muted-foreground">{TEAM.find((member) => member.id === entry.memberId)?.name}</p>
                  </TableCell>
                  <TableCell>{METHOD_LABELS[entry.method]}</TableCell>
                  <TableCell className="text-right font-bold">{formatEuro(entry.amount)}</TableCell>
                  <TableCell className="text-right">
                    {entry.source === "walk-in" && !isClosed && (
                      <Button variant="ghost" size="icon" aria-label="Supprimer ce passage" onClick={() => setEntries(entries.filter((item) => item.id !== entry.id))}>
                        <Trash2 />
                      </Button>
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
                <TableCell className="text-right font-extrabold">{formatEuro(total)}</TableCell>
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
                  <span className="font-bold">{formatEuro(item.amount)}</span>
                </div>
              ))}
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Par professionnel</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-2 text-sm">
              {byMember.map((item) => (
                <div key={item.name} className="flex justify-between">
                  <span>
                    {item.name} · {item.count} passage{item.count > 1 ? "s" : ""}
                  </span>
                  <span className="font-bold">{formatEuro(item.amount)}</span>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Ajouter un passage</DialogTitle>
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
                <Select items={SERVICE_ITEMS} value={form.serviceId} onValueChange={(value) => value && chooseService(value)}>
                  <SelectTrigger id="service" className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {SERVICE_ITEMS.map((item) => (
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
                  <Select items={MEMBER_ITEMS} value={form.memberId} onValueChange={(value) => value && setForm({ ...form, memberId: value })}>
                    <SelectTrigger id="member" className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {MEMBER_ITEMS.map((item) => (
                        <SelectItem key={item.value} value={item.value}>
                          {item.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </Field>
                <Field>
                  <FieldLabel htmlFor="amount">Montant (€)</FieldLabel>
                  <Input id="amount" inputMode="decimal" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} />
                </Field>
              </div>
              <Field>
                <FieldLabel htmlFor="method">Moyen de paiement</FieldLabel>
                <Select items={METHOD_ITEMS} value={form.method} onValueChange={(value) => value && setForm({ ...form, method: value as PaymentMethod })}>
                  <SelectTrigger id="method" className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {METHOD_ITEMS.map((item) => (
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
