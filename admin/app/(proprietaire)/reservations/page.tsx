"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { formatDay } from "@/lib/dates";
import { BOOKING_STATUS_LABELS, formatEuro } from "@/lib/format";
import { APPOINTMENTS, SERVICES, TEAM, TODAY } from "@/mocks/proprietaire";
import type { BookingStatus } from "@/types/admin";
import type { Appointment } from "@/types/proprietaire";

type Filter = "upcoming" | "pending" | "past" | "cancelled";

const FILTERS: Record<Filter, (appointment: Appointment) => boolean> = {
  upcoming: (a) => a.date >= TODAY && (a.status === "ACCEPTED" || a.status === "PENDING"),
  pending: (a) => a.status === "PENDING",
  past: (a) => a.status === "COMPLETED",
  cancelled: (a) => a.status === "CANCELLED" || a.status === "REJECTED",
};

export default function ReservationsPage() {
  const [appointments, setAppointments] = useState(APPOINTMENTS);
  const [filter, setFilter] = useState<Filter>("upcoming");
  const [search, setSearch] = useState("");

  const visible = appointments
    .filter(FILTERS[filter])
    .filter((appointment) => appointment.clientName.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => `${a.date}${a.start}`.localeCompare(`${b.date}${b.start}`));

  function setStatus(id: string, status: BookingStatus) {
    // API: PATCH /bookings/:id/status { status }
    setAppointments(appointments.map((appointment) => (appointment.id === id ? { ...appointment, status } : appointment)));
  }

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
            <TabsTrigger value="pending">À confirmer ({appointments.filter(FILTERS.pending).length})</TabsTrigger>
            <TabsTrigger value="past">Passées</TabsTrigger>
            <TabsTrigger value="cancelled">Annulées</TabsTrigger>
          </TabsList>
        </Tabs>
        <Input placeholder="Nom du client…" aria-label="Rechercher une réservation" value={search} onChange={(e) => setSearch(e.target.value)} className="sm:max-w-xs" />
      </div>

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
            {visible.map((appointment) => {
              const service = SERVICES.find((item) => item.id === appointment.serviceId);
              return (
                <TableRow key={appointment.id}>
                  <TableCell>
                    <p className="font-bold">{appointment.clientName}</p>
                    <p className="text-xs text-muted-foreground">{service?.name}</p>
                  </TableCell>
                  <TableCell>
                    {formatDay(appointment.date, TODAY)} · {appointment.start}
                  </TableCell>
                  <TableCell>{TEAM.find((member) => member.id === appointment.memberId)?.name}</TableCell>
                  <TableCell className="text-right">{service && formatEuro(service.price)}</TableCell>
                  <TableCell>
                    <Badge variant={FILTERS.cancelled(appointment) ? "destructive" : "secondary"}>{BOOKING_STATUS_LABELS[appointment.status]}</Badge>
                  </TableCell>
                  <TableCell className="text-right whitespace-nowrap">
                    {appointment.status === "PENDING" && (
                      <>
                        <Button size="sm" onClick={() => setStatus(appointment.id, "ACCEPTED")}>
                          Confirmer
                        </Button>{" "}
                        <Button size="sm" variant="ghost" className="text-destructive" onClick={() => setStatus(appointment.id, "REJECTED")}>
                          Refuser
                        </Button>
                      </>
                    )}
                    {appointment.status === "ACCEPTED" && (
                      <Button size="sm" variant="ghost" className="text-destructive" onClick={() => setStatus(appointment.id, "CANCELLED")}>
                        Annuler
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              );
            })}
            {visible.length === 0 && (
              <TableRow>
                <TableCell colSpan={6} className="py-10 text-center text-muted-foreground">
                  Aucune réservation.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </Card>
    </>
  );
}
