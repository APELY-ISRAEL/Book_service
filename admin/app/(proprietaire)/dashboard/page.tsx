"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Bar, BarChart, CartesianGrid, XAxis } from "recharts";
import { NoShop, useOwner } from "@/components/proprietaire/owner-context";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart";
import { FieldError } from "@/components/ui/field";
import { api } from "@/lib/api";
import { addDays, parseDay, toDay, toTime } from "@/lib/dates";
import { BOOKING_STATUS_LABELS, formatMoney } from "@/lib/format";
import { useApi } from "@/lib/use-api";
import type { AgendaBooking, PaymentSummary } from "@/types/proprietaire";

const chartConfig = { revenue: { label: "Chiffre d'affaires", color: "var(--chart-1)" } } satisfies ChartConfig;

/** `OwnerDashboardResponse` on the API. */
interface OwnerDashboard {
  currency: string;
  today: { bookings: number; pending: number; revenue: number; occupancyRate: number };
  month: { bookings: number; revenue: number; newClients: number; cancellations: number };
  averageRating: number | null;
  totalReviews: number;
}

interface SetupStatus {
  hasOpeningHours: boolean;
  hasServices: boolean;
}

const WEEKDAY = new Intl.DateTimeFormat("fr-FR", { weekday: "short", day: "numeric" });

/** Takings of each of the last 7 days. */
function useWeekRevenue(shopId: string, today: string) {
  const [week, setWeek] = useState<{ day: string; revenue: number }[]>();

  useEffect(() => {
    let stale = false;
    const days = Array.from({ length: 7 }, (_, index) => addDays(today, index - 6));
    Promise.all(
      days.map((day) =>
        api<PaymentSummary>(`/shops/${shopId}/payments/summary`, {
          query: { from: parseDay(day).toISOString(), to: parseDay(addDays(day, 1)).toISOString() },
        }),
      ),
    )
      .then((summaries) => {
        if (!stale) setWeek(summaries.map((summary, index) => ({ day: WEEKDAY.format(parseDay(days[index])), revenue: summary.total })));
      })
      .catch(() => {
        if (!stale) setWeek([]);
      });
    return () => {
      stale = true;
    };
  }, [shopId, today]);

  return week;
}

export default function DashboardPage() {
  const { shop, user } = useOwner();

  return (
    <>
      <div>
        <h1 className="text-2xl font-extrabold">Bonjour {user.firstName}</h1>
        <p className="text-muted-foreground first-letter:uppercase">{shop ? `L'activité de ${shop.name}.` : "Bienvenue sur votre espace."}</p>
      </div>
      {shop ? <ShopDashboard key={shop.id} shopId={shop.id} /> : <NoShop />}
    </>
  );
}

function ShopDashboard({ shopId }: { shopId: string }) {
  const [today] = useState(() => toDay(new Date()));
  const [range] = useState(() => ({ from: parseDay(today).toISOString(), to: parseDay(addDays(today, 1)).toISOString() }));
  const [shopQuery] = useState(() => ({ shopId }));
  const { data, error } = useApi<OwnerDashboard>("/owner/dashboard", shopQuery);
  const { data: setup } = useApi<SetupStatus>("/owner/setup-status");
  const { data: agenda } = useApi<{ bookings: AgendaBooking[] }>(`/shops/${shopId}/agenda`, range);
  const week = useWeekRevenue(shopId, today);

  const currency = data?.currency ?? "EUR";
  const planning = agenda?.bookings.filter((booking) => booking.status !== "CANCELLED" && booking.status !== "REJECTED");
  const kpis = data && [
    { label: "Rendez-vous aujourd'hui", value: String(data.today.bookings), delta: `${Math.round(data.today.occupancyRate * 100)} % de remplissage` },
    { label: "Chiffre d'affaires du jour", value: formatMoney(data.today.revenue, currency), delta: `${formatMoney(data.month.revenue, currency)} ce mois-ci` },
    { label: "Nouveaux clients · ce mois", value: String(data.month.newClients), delta: `${data.month.bookings} réservations ce mois-ci` },
    { label: "Annulations · ce mois", value: String(data.month.cancellations), delta: data.averageRating ? `Note moyenne ${data.averageRating.toFixed(1)}/5 (${data.totalReviews} avis)` : "Aucun avis pour le moment" },
  ];
  const todo = [
    ...(data && data.today.pending > 0 ? [{ title: `${data.today.pending} réservation${data.today.pending > 1 ? "s" : ""} à confirmer aujourd'hui`, description: "Répondez à vos clients.", href: "/reservations" }] : []),
    ...(setup && !setup.hasServices ? [{ title: "Ajoutez vos services", description: "Vos clients pourront les réserver.", href: "/services" }] : []),
    ...(setup && !setup.hasOpeningHours ? [{ title: "Renseignez vos horaires", description: "Sans horaires, aucun créneau n'est proposé.", href: "/agenda" }] : []),
  ];

  return (
    <>
      {error && <FieldError>{error}</FieldError>}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpis?.map((kpi) => (
          <Card key={kpi.label}>
            <CardHeader>
              <CardDescription>{kpi.label}</CardDescription>
              <CardTitle className="text-2xl font-extrabold">{kpi.value}</CardTitle>
              <p className="text-xs font-semibold text-success">{kpi.delta}</p>
            </CardHeader>
          </Card>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Chiffre d&apos;affaires</CardTitle>
            <CardDescription>7 derniers jours</CardDescription>
          </CardHeader>
          <CardContent>
            {week && (
              <ChartContainer config={chartConfig} className="h-64 w-full">
                <BarChart data={week}>
                  <CartesianGrid vertical={false} />
                  <XAxis dataKey="day" tickLine={false} axisLine={false} />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Bar dataKey="revenue" fill="var(--color-revenue)" radius={6} />
                </BarChart>
              </ChartContainer>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Planning du jour</CardTitle>
            <CardDescription>{planning ? `${planning.length} rendez-vous` : "Chargement…"}</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-2">
            {planning?.length === 0 && <p className="text-sm text-muted-foreground">Aucun rendez-vous aujourd&apos;hui.</p>}
            {planning?.map((booking) => (
              <div key={booking.id} className="flex items-center gap-3 rounded-lg border p-3 text-sm">
                <span className="w-12 font-bold">{toTime(booking.startAt)}</span>
                <div className="flex-1">
                  <p className="font-bold">
                    {booking.customer.firstName} {booking.customer.lastName}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {booking.service.name} · {booking.staff?.name ?? "Sans préférence"}
                  </p>
                </div>
                <Badge variant="secondary">{BOOKING_STATUS_LABELS[booking.status]}</Badge>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>À traiter</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-3 md:grid-cols-3">
          {todo.length === 0 && <p className="text-sm text-muted-foreground">Rien à traiter pour le moment.</p>}
          {todo.map((item) => (
            <Link key={item.title} href={item.href} className="rounded-lg border p-3 hover:bg-muted">
              <p className="text-sm font-bold">{item.title}</p>
              <p className="text-sm text-muted-foreground">{item.description}</p>
            </Link>
          ))}
        </CardContent>
      </Card>
    </>
  );
}
