"use client";

import { useMemo, useState, type FormEvent } from "react";
import { ChevronLeft, ChevronRight, Trash2 } from "lucide-react";
import { NoShop, useCurrency, useOwner } from "@/components/proprietaire/owner-context";
import { WeekCalendar } from "@/components/proprietaire/week-calendar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Switch } from "@/components/ui/switch";
import { Table, TableBody, TableCell, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { api, errorMessage } from "@/lib/api";
import { addDays, formatDay, mondayOf, parseDay, toDay } from "@/lib/dates";
import { BOOKING_STATUS_LABELS, formatDuration, formatMoney } from "@/lib/format";
import { useApi } from "@/lib/use-api";
import type { BookingStatus } from "@/types/admin";
import type { AgendaBooking, ApiStaffMember, Appointment, DayHours, DayOfWeek } from "@/types/proprietaire";
import { toast } from "sonner";

const DAY_LABELS: Record<DayOfWeek, string> = {
  MONDAY: "Lundi",
  TUESDAY: "Mardi",
  WEDNESDAY: "Mercredi",
  THURSDAY: "Jeudi",
  FRIDAY: "Vendredi",
  SATURDAY: "Samedi",
  SUNDAY: "Dimanche",
};
const WEEK = Object.keys(DAY_LABELS) as DayOfWeek[];

/** Lane of the bookings with no professional chosen. */
const NO_PREFERENCE = { id: "no-preference", name: "Sans préférence", color: "#64748B" };

interface Availability {
  id: string;
  staffId: string | null;
  dayOfWeek: DayOfWeek;
  startTime: string;
  endTime: string;
  specificDate: string | null;
  isActive: boolean;
}

interface Closure {
  id: string;
  fromDate: string;
  toDate: string;
  reason: string | null;
}

function toAppointment(booking: AgendaBooking): Appointment {
  const start = new Date(booking.startAt);
  return {
    id: booking.id,
    date: toDay(start),
    start: `${String(start.getHours()).padStart(2, "0")}:${String(start.getMinutes()).padStart(2, "0")}`,
    serviceId: booking.service.id,
    memberId: booking.staff?.id ?? NO_PREFERENCE.id,
    clientName: `${booking.customer.firstName} ${booking.customer.lastName}`,
    status: booking.status,
  };
}

/** Opening hours of the whole shop, one line per day. */
function toHours(availabilities: Availability[]): DayHours[] {
  return WEEK.map((day) => {
    const window = weeklyWindows(availabilities, day)[0];
    return {
      day,
      open: !!window?.isActive,
      start: window?.startTime.slice(0, 5) ?? "09:00",
      end: window?.endTime.slice(0, 5) ?? "18:00",
    };
  });
}

function weeklyWindows(availabilities: Availability[], day: DayOfWeek) {
  return availabilities.filter((item) => !item.staffId && !item.specificDate && item.dayOfWeek === day);
}

export default function AgendaPage() {
  const { shop } = useOwner();
  if (!shop) return <NoShop />;
  return <ShopAgenda key={shop.id} shopId={shop.id} />;
}

const EMPTY_CLOSURE = { from: "", to: "", reason: "" };

function ShopAgenda({ shopId }: { shopId: string }) {
  const currency = useCurrency(shopId);
  const today = useMemo(() => toDay(new Date()), []);
  const [weekStart, setWeekStart] = useState(() => mondayOf(today));
  const range = useMemo(
    () => ({ from: parseDay(weekStart).toISOString(), to: parseDay(addDays(weekStart, 7)).toISOString() }),
    [weekStart],
  );
  const { data: agenda, error: agendaError, reload: reloadAgenda } = useApi<{ bookings: AgendaBooking[] }>(`/shops/${shopId}/agenda`, range);
  const { data: staff } = useApi<ApiStaffMember[]>(`/shops/${shopId}/staff`);
  const { data: availabilities, reload: reloadHours } = useApi<Availability[]>(`/shops/${shopId}/availabilities`);
  const { data: closures, reload: reloadClosures } = useApi<Closure[]>(`/shops/${shopId}/closures`);

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [editedHours, setEditedHours] = useState<DayHours[] | null>(null);
  const [closure, setClosure] = useState<typeof EMPTY_CLOSURE | null>(null);
  const [closureError, setClosureError] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const hours = editedHours ?? toHours(availabilities ?? []);
  const bookings = useMemo(() => agenda?.bookings ?? [], [agenda]);
  const appointments = useMemo(() => bookings.map(toAppointment), [bookings]);
  const services = useMemo(() => bookings.map((booking) => booking.service), [bookings]);
  // Bookings keep their professional even after they left the team.
  const team = useMemo(() => {
    const members = new Map((staff ?? []).map((member) => [member.id, { id: member.id, name: member.name, color: member.color }]));
    for (const booking of bookings) {
      if (booking.staff) members.set(booking.staff.id, booking.staff);
      else members.set(NO_PREFERENCE.id, NO_PREFERENCE);
    }
    return [...members.values()];
  }, [staff, bookings]);

  const days = hours.map((hour, index) => ({ ...hour, date: addDays(weekStart, index) }));
  const selected = appointments.find((appointment) => appointment.id === selectedId);
  const selectedBooking = bookings.find((booking) => booking.id === selectedId);

  async function setStatus(id: string, status: BookingStatus) {
    setError("");
    try {
      await api(`/bookings/${id}/status`, { method: "PATCH", body: { status } });
      toast.success({ ACCEPTED: "Réservation confirmée.", REJECTED: "Réservation refusée.", CANCELLED: "Réservation annulée.", COMPLETED: "Rendez-vous marqué comme terminé.", PENDING: "Réservation remise en attente." }[status]);
      reloadAgenda();
      setSelectedId(null);
    } catch (err) {
      setError(errorMessage(err, { 409: "Ce changement n'est pas possible pour ce rendez-vous pour le moment." }));
    }
  }

  function updateDay(day: DayOfWeek, changes: { open?: boolean; start?: string; end?: string }) {
    setEditedHours(hours.map((hour) => (hour.day === day ? { ...hour, ...changes } : hour)));
  }

  /** Only the days that changed are written: their other windows are replaced by this one. */
  async function saveHours() {
    if (!availabilities) return;
    setError("");
    setSaving(true);
    const before = toHours(availabilities);
    try {
      for (const hour of hours) {
        const previous = before.find((item) => item.day === hour.day);
        const unchanged = previous?.open === hour.open && (!hour.open || (previous.start === hour.start && previous.end === hour.end));
        if (unchanged) continue;

        const [first, ...others] = weeklyWindows(availabilities, hour.day);
        for (const other of hour.open ? others : [first, ...others].filter(Boolean)) {
          await api(`/availabilities/${other.id}`, { method: "DELETE" });
        }
        if (!hour.open) continue;
        const times = { startTime: hour.start, endTime: hour.end };
        if (first) await api(`/availabilities/${first.id}`, { method: "PATCH", body: { ...times, isActive: true } });
        else await api(`/shops/${shopId}/availabilities`, { method: "POST", body: { ...times, dayOfWeek: hour.day } });
      }
            toast.success("Horaires enregistrés.");
    } catch (err) {
      setError(errorMessage(err, { 400: "Vérifiez les horaires : la fermeture doit être après l'ouverture." }));
    }
    reloadHours();
    setSaving(false);
  }

  async function addClosure(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!closure) return;
    if (!closure.from) return setClosureError("Choisissez la date de début.");
    setClosureError("");
    try {
      await api(`/shops/${shopId}/closures`, {
        method: "POST",
        body: { fromDate: closure.from, toDate: closure.to || closure.from, reason: closure.reason.trim() || undefined },
      });
      toast.success("Fermeture ajoutée.");
      setClosure(null);
      reloadClosures();
    } catch (err) {
      setClosureError(errorMessage(err, { 400: "Vérifiez les dates : la fin ne peut pas être avant le début." }));
    }
  }

  async function removeClosure(id: string) {
    setError("");
    try {
      await api(`/closures/${id}`, { method: "DELETE" });
      toast.success("Fermeture supprimée.");
      reloadClosures();
    } catch (err) {
      setError(errorMessage(err));
    }
  }

  return (
    <>
      <div>
        <h1 className="text-2xl font-extrabold">Agenda & horaires</h1>
        <p className="text-muted-foreground">Les rendez-vous de l&apos;équipe et vos horaires d&apos;ouverture.</p>
      </div>

      {(agendaError || error) && <p role="alert">{agendaError || error}</p>}

      <Tabs defaultValue="agenda">
        <TabsList>
          <TabsTrigger value="agenda">Agenda</TabsTrigger>
          <TabsTrigger value="horaires">Horaires & fermetures</TabsTrigger>
        </TabsList>

        {/* ── Agenda : grille de la semaine ── */}
        <TabsContent value="agenda" className="flex flex-col gap-4">
          <div className="flex items-center gap-2">
            <Button variant="outline" size="icon" aria-label="Semaine précédente" onClick={() => setWeekStart(addDays(weekStart, -7))}>
              <ChevronLeft />
            </Button>
            <Button variant="outline" size="icon" aria-label="Semaine suivante" onClick={() => setWeekStart(addDays(weekStart, 7))}>
              <ChevronRight />
            </Button>
            <Button variant="outline" onClick={() => setWeekStart(mondayOf(today))}>
              Aujourd&apos;hui
            </Button>
            <span className="ml-2 font-bold">Semaine du {parseDay(weekStart).toLocaleDateString("fr-FR", { day: "numeric", month: "long" })}</span>
          </div>

          <WeekCalendar
            days={days}
            today={today}
            appointments={appointments}
            services={services}
            team={team}
            onSelect={(appointment) => setSelectedId(appointment.id)}
          />
        </TabsContent>

        {/* ── Horaires & fermetures ── */}
        <TabsContent value="horaires" className="grid gap-4 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Horaires de la semaine</CardTitle>
              <CardDescription>Vos clients ne peuvent réserver que pendant ces horaires.</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <Table>
                <TableBody>
                  {hours.map((hour) => (
                    <TableRow key={hour.day}>
                      <TableCell className="font-semibold">{DAY_LABELS[hour.day]}</TableCell>
                      <TableCell>
                        <Switch checked={hour.open} onCheckedChange={(open) => updateDay(hour.day, { open })} aria-label={`Ouvert le ${DAY_LABELS[hour.day]}`} />
                      </TableCell>
                      <TableCell>
                        {hour.open ? (
                          <div className="flex items-center gap-2">
                            <Input type="time" className="w-28" aria-label="Ouverture" value={hour.start} onChange={(e) => updateDay(hour.day, { start: e.target.value })} />
                            <Input type="time" className="w-28" aria-label="Fermeture" value={hour.end} onChange={(e) => updateDay(hour.day, { end: e.target.value })} />
                          </div>
                        ) : (
                          <span className="text-muted-foreground">Fermé</span>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              <div className="flex items-center justify-end gap-3">
                <Button onClick={saveHours} disabled={saving || !availabilities}>
                  Enregistrer
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Fermetures exceptionnelles</CardTitle>
              <CardDescription>Congés, jours fériés… aucun créneau n&apos;est proposé.</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              {closures?.map((item) => (
                <div key={item.id} className="flex items-center justify-between rounded-lg border p-3 text-sm">
                  <div>
                    <p className="font-bold">{item.fromDate === item.toDate ? item.fromDate : `${item.fromDate} → ${item.toDate}`}</p>
                    <p className="text-muted-foreground">{item.reason ?? "Fermeture"}</p>
                  </div>
                  <Button variant="ghost" size="icon" aria-label="Supprimer la fermeture" onClick={() => removeClosure(item.id)}>
                    <Trash2 />
                  </Button>
                </div>
              ))}
              <Button
                variant="outline"
                onClick={() => {
                  setClosureError("");
                  setClosure(EMPTY_CLOSURE);
                }}
              >
                Ajouter une fermeture
              </Button>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* ── Détail d'un rendez-vous ── */}
      <Dialog open={closure !== null} onOpenChange={(open) => !open && setClosure(null)}>
        <DialogContent className="sm:max-w-xl">
          <DialogHeader>
            <DialogTitle>Ajouter une fermeture</DialogTitle>
            <DialogDescription>Aucun créneau n&apos;est proposé pendant cette période.</DialogDescription>
          </DialogHeader>
          {closure && (
            <form id="add-closure" onSubmit={addClosure} noValidate>
              <FieldGroup>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field>
                    <FieldLabel htmlFor="closure-from">Du</FieldLabel>
                    <Input id="closure-from" type="date" value={closure.from} onChange={(e) => setClosure({ ...closure, from: e.target.value })} />
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="closure-to">Au (facultatif)</FieldLabel>
                    <Input id="closure-to" type="date" value={closure.to} onChange={(e) => setClosure({ ...closure, to: e.target.value })} />
                  </Field>
                </div>
                <Field>
                  <FieldLabel htmlFor="closure-reason">Motif (facultatif)</FieldLabel>
                  <Input id="closure-reason" value={closure.reason} onChange={(e) => setClosure({ ...closure, reason: e.target.value })} />
                </Field>
                {closureError && <FieldError>{closureError}</FieldError>}
              </FieldGroup>
            </form>
          )}
          <DialogFooter>
            <Button type="submit" form="add-closure">
              Ajouter
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Sheet open={!!selected} onOpenChange={(open) => !open && setSelectedId(null)}>
        <SheetContent>
          {selected && selectedBooking && (
            <>
              <SheetHeader>
                <SheetTitle>{selected.clientName}</SheetTitle>
                <SheetDescription>
                  {formatDay(selected.date, today)} à {selected.start}
                </SheetDescription>
              </SheetHeader>
              <div className="flex flex-col gap-2 px-4 text-sm">
                <p>
                  <strong>{selectedBooking.service.name}</strong> · {formatDuration(selectedBooking.service.durationMinutes)} · {formatMoney(selectedBooking.priceAtBooking, currency)}
                </p>
                <p>Avec {selectedBooking.staff?.name ?? NO_PREFERENCE.name}</p>
                <Badge variant="secondary">{BOOKING_STATUS_LABELS[selected.status]}</Badge>
              </div>
              <SheetFooter>
                {selected.status === "PENDING" && <Button onClick={() => setStatus(selected.id, "ACCEPTED")}>Confirmer</Button>}
                {selected.status === "ACCEPTED" && <Button onClick={() => setStatus(selected.id, "COMPLETED")}>Marquer comme terminé</Button>}
                {(selected.status === "PENDING" || selected.status === "ACCEPTED") && (
                  <Button variant="destructive" onClick={() => setStatus(selected.id, "CANCELLED")}>
                    Annuler le rendez-vous
                  </Button>
                )}
              </SheetFooter>
            </>
          )}
        </SheetContent>
      </Sheet>
    </>
  );
}
