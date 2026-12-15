"use client";

import { useMemo, useState } from "react";
import { NoShop, useOwner } from "@/components/proprietaire/owner-context";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { api, errorMessage } from "@/lib/api";
import { addDays, formatDay, parseDay, toDay, toTime } from "@/lib/dates";
import { BOOKING_STATUS_LABELS, formatMoney } from "@/lib/format";
import { useApi } from "@/lib/use-api";
import type { BookingStatus, Paginated } from "@/types/admin";
import { PAYMENT_METHOD_LABELS, type AgendaBooking, type Payment, type PaymentMethod, type ShopSettings } from "@/types/proprietaire";
import { toast } from "sonner";

type Filter = "upcoming" | "pending" | "past" | "cancelled";

export default function ReservationsPage() {
  const { shop } = useOwner();
  if (!shop) return <NoShop />;
  return <ShopReservations key={shop.id} shopId={shop.id} />;
}

function ShopReservations({ shopId }: { shopId: string }) {
  const [now] = useState(() => Date.now());
  const [range] = useState(() => {
    const today = toDay(new Date(now));
    return { from: parseDay(addDays(today, -90)).toISOString(), to: parseDay(addDays(today, 365)).toISOString() };
  });
  const [paidQuery] = useState(() => ({ source: "reservation", from: range.from, limit: "100" }));
  const { data, error: loadError, reload } = useApi<{ bookings: AgendaBooking[] }>(`/shops/${shopId}/agenda`, range);
  const { data: paid, reload: reloadPaid } = useApi<Paginated<Payment>>(`/shops/${shopId}/payments`, paidQuery);
  const { data: settings } = useApi<ShopSettings>(`/shops/${shopId}/settings`);
  const [filter, setFilter] = useState<Filter>("upcoming");
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");
  const [cashing, setCashing] = useState<AgendaBooking | null>(null);
  const [method, setMethod] = useState<PaymentMethod>("cash");
  const [moving, setMoving] = useState<AgendaBooking | null>(null);

  const currency = settings?.currency ?? "EUR";
  const paidBookings = new Set(paid?.data.map((payment) => payment.bookingId));
  const started = (booking: AgendaBooking) => new Date(booking.startAt).getTime() <= now;
  const FILTERS: Record<Filter, (booking: AgendaBooking) => boolean> = {
    upcoming: (b) => !started(b) && (b.status === "ACCEPTED" || b.status === "PENDING"),
    pending: (b) => b.status === "PENDING",
    past: (b) => b.status === "COMPLETED" || (b.status === "ACCEPTED" && started(b)),
    cancelled: (b) => b.status === "CANCELLED" || b.status === "REJECTED",
  };
  const bookings = data?.bookings ?? [];
  const visible = bookings.filter(FILTERS[filter]).filter((booking) => `${booking.customer.firstName} ${booking.customer.lastName}`.toLowerCase().includes(search.toLowerCase()));

  async function setStatus(id: string, status: BookingStatus) {
    setError("");
    try {
      await api(`/bookings/${id}/status`, { method: "PATCH", body: { status } });
      toast.success({ ACCEPTED: "Réservation confirmée.", REJECTED: "Réservation refusée.", CANCELLED: "Réservation annulée.", COMPLETED: "Rendez-vous marqué comme terminé.", PENDING: "Réservation remise en attente." }[status]);
      reload();
    } catch (err) {
      setError(errorMessage(err, { 409: "Ce changement n'est plus possible pour cette réservation." }));
    }
  }

  async function cashIn() {
    if (!cashing) return;
    setError("");
    try {
      await api(`/shops/${shopId}/payments`, { method: "POST", body: { bookingId: cashing.id, method } });
      toast.success("Paiement encaissé.");
      setCashing(null);
      reloadPaid();
    } catch (err) {
      setCashing(null);
      setError(errorMessage(err, { 409: "Cette réservation est déjà encaissée." }));
    }
  }

  const methods = (settings?.paymentMethods ?? []).map((value) => ({ value, label: PAYMENT_METHOD_LABELS[value] }));

  return (
    <>
      <div>
        <h1 className="text-2xl font-extrabold">Réservations</h1>
        <p className="text-muted-foreground">Toutes les réservations reçues, y compris celles faites en ligne.</p>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Tabs value={filter} onValueChange={(value) => setFilter(value)}>
          <TabsList>
            <TabsTrigger value="upcoming">À venir</TabsTrigger>
            <TabsTrigger value="pending">À confirmer ({bookings.filter(FILTERS.pending).length})</TabsTrigger>
            <TabsTrigger value="past">Passées</TabsTrigger>
            <TabsTrigger value="cancelled">Annulées</TabsTrigger>
          </TabsList>
        </Tabs>
        <Input placeholder="Nom du client…" aria-label="Rechercher une réservation" value={search} onChange={(e) => setSearch(e.target.value)} className="sm:max-w-xs" />
      </div>
      {(loadError || error) && <FieldError>{loadError || error}</FieldError>}

      <Card className="py-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Client</TableHead>
              <TableHead>Quand</TableHead>
              <TableHead>Avec</TableHead>
              <TableHead className="text-right">Prix</TableHead>
              <TableHead>Statut</TableHead>
              <TableHead />
            </TableRow>
          </TableHeader>
          <TableBody>
            {visible.map((booking) => (
              <TableRow key={booking.id}>
                <TableCell>
                  <p className="font-bold">
                    {booking.customer.firstName} {booking.customer.lastName}
                  </p>
                  <p className="text-xs text-muted-foreground">{booking.service.name}</p>
                </TableCell>
                <TableCell>
                  {formatDay(toDay(new Date(booking.startAt)), toDay(new Date(now)))} · {toTime(booking.startAt)}
                </TableCell>
                <TableCell>{booking.staff?.name ?? "Sans préférence"}</TableCell>
                <TableCell className="text-right">{formatMoney(booking.priceAtBooking, currency)}</TableCell>
                <TableCell>
                  <Badge variant={FILTERS.cancelled(booking) ? "destructive" : "secondary"}>{BOOKING_STATUS_LABELS[booking.status]}</Badge>
                  {paidBookings.has(booking.id) && (
                    <Badge variant="outline" className="ml-1">
                      Encaissé
                    </Badge>
                  )}
                </TableCell>
                <TableCell className="text-right whitespace-nowrap">
                  {booking.status === "PENDING" && (
                    <>
                      <Button size="sm" onClick={() => setStatus(booking.id, "ACCEPTED")}>
                        Confirmer
                      </Button>{" "}
                      <Button size="sm" variant="ghost" className="text-destructive" onClick={() => setStatus(booking.id, "REJECTED")}>
                        Refuser
                      </Button>
                    </>
                  )}
                  {booking.status === "ACCEPTED" && started(booking) && (
                    <>
                      <Button size="sm" variant="outline" onClick={() => setStatus(booking.id, "COMPLETED")}>
                        Terminer
                      </Button>{" "}
                    </>
                  )}
                  {(booking.status === "COMPLETED" || (booking.status === "ACCEPTED" && started(booking))) && !paidBookings.has(booking.id) && (
                    <Button
                      size="sm"
                      onClick={() => {
                        setMethod(settings?.paymentMethods[0] ?? "cash");
                        setCashing(booking);
                      }}
                    >
                      Encaisser
                    </Button>
                  )}
                  {(booking.status === "ACCEPTED" || booking.status === "PENDING") && !started(booking) && (
                    <>
                      {" "}
                      <Button size="sm" variant="outline" onClick={() => setMoving(booking)}>
                        Déplacer
                      </Button>{" "}
                    </>
                  )}
                  {booking.status === "ACCEPTED" && !started(booking) && (
                    <Button size="sm" variant="ghost" className="text-destructive" onClick={() => setStatus(booking.id, "CANCELLED")}>
                      Annuler
                    </Button>
                  )}
                </TableCell>
              </TableRow>
            ))}
            {data && visible.length === 0 && (
              <TableRow>
                <TableCell colSpan={6} className="py-10 text-center text-muted-foreground">
                  Aucune réservation.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </Card>

      {moving && (
        <MoveDialog
          key={moving.id}
          booking={moving}
          today={toDay(new Date(now))}
          onClose={() => setMoving(null)}
          onMoved={() => {
            setMoving(null);
            reload();
          }}
        />
      )}

      <Dialog open={cashing !== null} onOpenChange={(open) => !open && setCashing(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Encaisser cette réservation</DialogTitle>
            <DialogDescription>{cashing && `${cashing.customer.firstName} ${cashing.customer.lastName} · ${cashing.service.name} · ${formatMoney(cashing.priceAtBooking, currency)}`}</DialogDescription>
          </DialogHeader>
          <Field>
            <FieldLabel htmlFor="cash-method">Moyen de paiement</FieldLabel>
            <Select items={methods} value={method} onValueChange={(value) => value && setMethod(value)}>
              <SelectTrigger id="cash-method" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {methods.map((item) => (
                  <SelectItem key={item.value} value={item.value}>
                    {item.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
          <DialogFooter>
            <Button onClick={cashIn}>Enregistrer le paiement</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

/** New date and time of a booking, among the free slots of its service. */
function MoveDialog({ booking, today, onClose, onMoved }: { booking: AgendaBooking; today: string; onClose: () => void; onMoved: () => void }) {
  const [date, setDate] = useState(toDay(new Date(booking.startAt)));
  const query = useMemo(() => ({ serviceId: booking.serviceId, date, ...(booking.staffId ? { staffId: booking.staffId } : {}) }), [booking, date]);
  const { data, error: loadError } = useApi<{ slots: { startAt: string }[] }>("/availabilities/slots", query);
  const [error, setError] = useState("");

  async function move(startAt: string) {
    setError("");
    try {
      await api(`/bookings/${booking.id}/reschedule`, { method: "PATCH", body: { startAt } });
      toast.success("Rendez-vous déplacé.");
      onMoved();
    } catch (err) {
      setError(errorMessage(err, { 409: "Ce créneau n'est plus disponible : choisissez-en un autre." }));
    }
  }

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[90svh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Déplacer ce rendez-vous</DialogTitle>
          <DialogDescription>
            {booking.customer.firstName} {booking.customer.lastName} · {booking.service.name}. Le client sera prévenu.
          </DialogDescription>
        </DialogHeader>
        <Field>
          <FieldLabel htmlFor="move-date">Nouvelle date</FieldLabel>
          <Input id="move-date" type="date" min={today} value={date} onChange={(e) => setDate(e.target.value)} />
        </Field>
        {!data && !loadError && <p className="text-sm text-muted-foreground">Chargement…</p>}
        {data?.slots.length === 0 && <p className="text-sm text-muted-foreground">Aucun créneau libre ce jour-là.</p>}
        <div className="grid grid-cols-4 gap-2">
          {data?.slots.map((slot) => (
            <Button key={slot.startAt} size="sm" variant="outline" onClick={() => move(slot.startAt)}>
              {toTime(slot.startAt)}
            </Button>
          ))}
        </div>
        {(loadError || error) && <FieldError>{loadError || error}</FieldError>}
      </DialogContent>
    </Dialog>
  );
}
