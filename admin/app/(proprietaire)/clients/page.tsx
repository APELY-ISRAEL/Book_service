"use client";

import { useMemo, useState } from "react";
import { NoShop, useCurrency, useOwner } from "@/components/proprietaire/owner-context";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import { api, errorMessage } from "@/lib/api";
import { formatDay, toDay, toTime } from "@/lib/dates";
import { BOOKING_STATUS_LABELS, formatMoney } from "@/lib/format";
import { useApi, useDebounced } from "@/lib/use-api";
import type { Paginated } from "@/types/admin";
import type { AgendaBooking, ShopClient } from "@/types/proprietaire";
import { toast } from "sonner";

export default function ClientsPage() {
  const { shop } = useOwner();
  if (!shop) return <NoShop />;
  return <ShopClients key={shop.id} shopId={shop.id} />;
}

function ShopClients({ shopId }: { shopId: string }) {
  const currency = useCurrency(shopId);
  const [today] = useState(() => toDay(new Date()));
  const [search, setSearch] = useState("");
  const term = useDebounced(search.trim());
  const query = useMemo(() => ({ limit: "100", ...(term ? { search: term } : {}) }), [term]);
  const { data, error: loadError, reload } = useApi<Paginated<ShopClient>>(`/shops/${shopId}/clients`, query);
  const [selected, setSelected] = useState<ShopClient | null>(null);
  const [note, setNote] = useState("");
  const [noteMessage, setNoteMessage] = useState("");
  const [noteError, setNoteError] = useState("");

  const lastVisit = (client: ShopClient) => (client.lastVisitAt ? formatDay(toDay(new Date(client.lastVisitAt)), today) : null);

  function open(client: ShopClient) {
    setSelected(client);
    setNote(client.note ?? "");
    setNoteMessage("");
    setNoteError("");
  }

  async function saveNote() {
    if (!selected) return;
    setNoteMessage("");
    setNoteError("");
    const text = note.trim();
    const path = `/shops/${shopId}/clients/${selected.userId}/note`;
    try {
      // The API refuses an empty note: emptying the field removes it.
      if (text) await api(path, { method: "PUT", body: { note: text } });
      else if (selected.note) await api(path, { method: "DELETE" });
      setNoteMessage("");
      toast.success(text ? "Note enregistrée." : "Note supprimée.");
      reload();
    } catch (err) {
      setNoteError(errorMessage(err));
    }
  }

  return (
    <>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold">Clients</h1>
          <p className="text-muted-foreground">Votre fichier client. Cliquez sur un client pour ouvrir sa fiche.</p>
        </div>
        <Input placeholder="Nom, téléphone ou e-mail…" aria-label="Rechercher un client" value={search} onChange={(e) => setSearch(e.target.value)} className="sm:max-w-xs" />
      </div>
      {loadError && <FieldError>{loadError}</FieldError>}

      <Card className="py-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Client</TableHead>
              <TableHead>Téléphone</TableHead>
              <TableHead className="text-right">Visites</TableHead>
              <TableHead>Dernière visite</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data?.data.map((client) => (
              <TableRow key={client.userId} className="cursor-pointer" onClick={() => open(client)}>
                <TableCell>
                  <button type="button" className="font-bold hover:underline" onClick={() => open(client)}>
                    {client.firstName} {client.lastName}
                  </button>
                  <p className="text-xs text-muted-foreground">{client.email ?? "—"}</p>
                </TableCell>
                <TableCell>{client.phone ?? "—"}</TableCell>
                <TableCell className="text-right">{client.visitsCount}</TableCell>
                <TableCell>{lastVisit(client) ?? "—"}</TableCell>
              </TableRow>
            ))}
            {data?.data.length === 0 && (
              <TableRow>
                <TableCell colSpan={4} className="py-10 text-center text-muted-foreground">
                  Aucun client pour le moment : ils apparaissent ici après leur première réservation.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </Card>

      <Sheet open={!!selected} onOpenChange={(isOpen) => !isOpen && setSelected(null)}>
        <SheetContent className="overflow-y-auto">
          {selected && (
            <>
              <SheetHeader>
                <SheetTitle>
                  {selected.firstName} {selected.lastName}
                </SheetTitle>
                <SheetDescription>
                  {selected.phone ?? "Pas de téléphone"} · {selected.email ?? "Pas d'e-mail"}
                </SheetDescription>
              </SheetHeader>
              <div className="flex flex-col gap-4 px-4 text-sm">
                <p>
                  <strong>{selected.visitsCount}</strong> visite{selected.visitsCount > 1 ? "s" : ""} · dernière : {lastVisit(selected) ?? "aucune"}
                </p>
                <p>
                  <strong>{formatMoney(selected.totalSpent, currency)}</strong> dépensés · {selected.cancelledCount} annulation{selected.cancelledCount > 1 ? "s" : ""}
                </p>
                <Field>
                  <FieldLabel htmlFor="note">Note interne</FieldLabel>
                  <Textarea id="note" value={note} onChange={(e) => setNote(e.target.value)} placeholder="Préférences, remarques…" />
                </Field>
                {noteError && <FieldError>{noteError}</FieldError>}
                {noteMessage && (
                  <p role="status" className="font-semibold text-success">
                    {noteMessage}
                  </p>
                )}
                <Button className="self-end" onClick={saveNote}>
                  Enregistrer la note
                </Button>
                <ClientHistory key={selected.userId} shopId={shopId} userId={selected.userId} today={today} currency={currency} />
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>
    </>
  );
}

function ClientHistory({ shopId, userId, today, currency }: { shopId: string; userId: string; today: string; currency: string }) {
  const { data } = useApi<{ bookings: AgendaBooking[] }>(`/shops/${shopId}/clients/${userId}`);
  return (
    <div className="flex flex-col gap-2">
      <p className="font-bold">Historique</p>
      {data?.bookings.length === 0 && <p className="text-muted-foreground">Aucun rendez-vous.</p>}
      {data?.bookings.map((booking) => (
        <div key={booking.id} className="flex items-center justify-between gap-2 rounded-lg border p-2">
          <div>
            <p className="font-semibold">{booking.service.name}</p>
            <p className="text-xs text-muted-foreground">
              {formatDay(toDay(new Date(booking.startAt)), today)} · {toTime(booking.startAt)} · {formatMoney(booking.priceAtBooking, currency)}
            </p>
          </div>
          <Badge variant="secondary">{BOOKING_STATUS_LABELS[booking.status]}</Badge>
        </div>
      ))}
    </div>
  );
}
