"use client";

import { useState, type FormEvent } from "react";
import { ChevronLeft, ChevronRight, Trash2 } from "lucide-react";
import { WeekCalendar } from "@/components/proprietaire/week-calendar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Switch } from "@/components/ui/switch";
import { Table, TableBody, TableCell, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { addDays, formatDay, parseDay } from "@/lib/dates";
import { BOOKING_STATUS_LABELS, formatDuration, formatEuro } from "@/lib/format";
import { APPOINTMENTS, CLOSURES, HOURS, SERVICES, TEAM, TODAY, WEEK_START } from "@/mocks/proprietaire";
import type { BookingStatus } from "@/types/admin";
import type { DayOfWeek } from "@/types/proprietaire";

const DAY_LABELS: Record<DayOfWeek, string> = {
  MONDAY: "Lundi",
  TUESDAY: "Mardi",
  WEDNESDAY: "Mercredi",
  THURSDAY: "Jeudi",
  FRIDAY: "Vendredi",
  SATURDAY: "Samedi",
  SUNDAY: "Dimanche",
};

export default function AgendaPage() {
  const [appointments, setAppointments] = useState(APPOINTMENTS);
  const [weekStart, setWeekStart] = useState(WEEK_START);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [hours, setHours] = useState(HOURS);
  const [closures, setClosures] = useState(CLOSURES);
  const [closure, setClosure] = useState({ from: "", to: "", reason: "" });
  const [saved, setSaved] = useState(false);

  const days = hours.map((hour, index) => ({ ...hour, date: addDays(weekStart, index) }));
  const selected = appointments.find((appointment) => appointment.id === selectedId);
  const selectedService = SERVICES.find((service) => service.id === selected?.serviceId);

  function setStatus(id: string, status: BookingStatus) {
    // API: PATCH /bookings/:id/status { status }
    setAppointments(appointments.map((appointment) => (appointment.id === id ? { ...appointment, status } : appointment)));
    setSelectedId(null);
  }

  function updateDay(day: DayOfWeek, changes: { open?: boolean; start?: string; end?: string }) {
    setHours(hours.map((hour) => (hour.day === day ? { ...hour, ...changes } : hour)));
    setSaved(false);
  }

  function addClosure(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!closure.from) return;
    setClosures([...closures, { id: crypto.randomUUID(), from: closure.from, to: closure.to || closure.from, reason: closure.reason || "Fermeture" }]);
    setClosure({ from: "", to: "", reason: "" });
    setSaved(false);
  }

  return (
    <>
      <div>
        <h1 className="text-2xl font-extrabold">Agenda & horaires</h1>
        <p className="text-muted-foreground">Les rendez-vous de l&apos;équipe et vos horaires d&apos;ouverture.</p>
      </div>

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
            <Button variant="outline" onClick={() => setWeekStart(WEEK_START)}>
              Aujourd&apos;hui
            </Button>
            <span className="ml-2 font-bold">Semaine du {parseDay(weekStart).toLocaleDateString("fr-FR", { day: "numeric", month: "long" })}</span>
          </div>

          <WeekCalendar
            days={days}
            today={TODAY}
            appointments={appointments}
            services={SERVICES}
            team={TEAM}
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
                {saved && <span className="text-sm font-semibold text-success">Horaires enregistrés.</span>}
                {/* API: POST / PATCH /shops/:shopId/availabilities */}
                <Button onClick={() => setSaved(true)}>Enregistrer</Button>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Fermetures exceptionnelles</CardTitle>
              <CardDescription>Congés, jours fériés… aucun créneau n&apos;est proposé.</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              {closures.map((item) => (
                <div key={item.id} className="flex items-center justify-between rounded-lg border p-3 text-sm">
                  <div>
                    <p className="font-bold">{item.from === item.to ? item.from : `${item.from} → ${item.to}`}</p>
                    <p className="text-muted-foreground">{item.reason}</p>
                  </div>
                  <Button variant="ghost" size="icon" aria-label="Supprimer la fermeture" onClick={() => setClosures(closures.filter((c) => c.id !== item.id))}>
                    <Trash2 />
                  </Button>
                </div>
              ))}
              <form onSubmit={addClosure} className="grid gap-2 sm:grid-cols-2">
                <Input type="date" aria-label="Du" value={closure.from} onChange={(e) => setClosure({ ...closure, from: e.target.value })} />
                <Input type="date" aria-label="Au" value={closure.to} onChange={(e) => setClosure({ ...closure, to: e.target.value })} />
                <Input placeholder="Motif" aria-label="Motif" className="sm:col-span-2" value={closure.reason} onChange={(e) => setClosure({ ...closure, reason: e.target.value })} />
                <Button type="submit" variant="outline" className="sm:col-span-2">
                  Ajouter une fermeture
                </Button>
              </form>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* ── Détail d'un rendez-vous ── */}
      <Sheet open={!!selected} onOpenChange={(open) => !open && setSelectedId(null)}>
        <SheetContent>
          {selected && selectedService && (
            <>
              <SheetHeader>
                <SheetTitle>{selected.clientName}</SheetTitle>
                <SheetDescription>
                  {formatDay(selected.date, TODAY)} à {selected.start}
                </SheetDescription>
              </SheetHeader>
              <div className="flex flex-col gap-2 px-4 text-sm">
                <p>
                  <strong>{selectedService.name}</strong> · {formatDuration(selectedService.durationMinutes)} · {formatEuro(selectedService.price)}
                </p>
                <p>Avec {TEAM.find((member) => member.id === selected.memberId)?.name}</p>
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
