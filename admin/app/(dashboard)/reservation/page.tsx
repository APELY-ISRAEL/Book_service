"use client";

import { useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { FieldError } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { adminApi } from "@/lib/api";
import { formatDay, toDay, toTime } from "@/lib/dates";
import { BOOKING_STATUS_LABELS } from "@/lib/format";
import { useApi, useDebounced } from "@/lib/use-api";
import type { BookingStatus, Paginated, PlatformBooking } from "@/types/admin";

export default function ReservationPage() {
  const [status, setStatus] = useState<"all" | BookingStatus>("all");
  const [search, setSearch] = useState("");
  const [today] = useState(() => toDay(new Date()));
  const term = useDebounced(search.trim());
  const query = useMemo(() => ({ limit: "100", ...(status === "all" ? {} : { status }), ...(term ? { search: term } : {}) }), [status, term]);
  const { data, error } = useApi<Paginated<PlatformBooking>>("/admin/bookings", query, adminApi);
  const visible = data?.data;

  return (
    <>
      <div>
        <h1 className="text-2xl font-extrabold">Réservations</h1>
        <p className="text-muted-foreground">Toutes les réservations, tous établissements confondus.</p>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Tabs value={status} onValueChange={(value) => setStatus(value)}>
          <TabsList>
            <TabsTrigger value="all">Toutes</TabsTrigger>
            <TabsTrigger value="PENDING">À confirmer</TabsTrigger>
            <TabsTrigger value="ACCEPTED">Confirmées</TabsTrigger>
            <TabsTrigger value="CANCELLED">Annulées</TabsTrigger>
          </TabsList>
        </Tabs>
        <Input placeholder="Client ou établissement…" aria-label="Rechercher une réservation" value={search} onChange={(e) => setSearch(e.target.value)} className="sm:max-w-xs" />
      </div>

      {error && <FieldError>{error}</FieldError>}

      <Card className="py-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Client</TableHead>
              <TableHead>Établissement</TableHead>
              <TableHead>Quand</TableHead>
              <TableHead>Statut</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {visible?.map((booking) => (
              <TableRow key={booking.id}>
                <TableCell>
                  <p className="font-bold">{booking.clientName}</p>
                  <p className="text-xs text-muted-foreground">{booking.serviceName}</p>
                </TableCell>
                <TableCell>{booking.shopName}</TableCell>
                <TableCell>
                  {formatDay(toDay(new Date(booking.startAt)), today)} · {toTime(booking.startAt)}
                </TableCell>
                <TableCell>
                  <Badge variant={booking.status === "CANCELLED" || booking.status === "REJECTED" ? "destructive" : "secondary"}>
                    {BOOKING_STATUS_LABELS[booking.status]}
                  </Badge>
                </TableCell>
              </TableRow>
            ))}
            {visible?.length === 0 && (
              <TableRow>
                <TableCell colSpan={4} className="py-10 text-center text-muted-foreground">
                  Aucune réservation trouvée.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </Card>
    </>
  );
}
