"use client";

import { Bar, BarChart, CartesianGrid, XAxis } from "recharts";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart";
import { BOOKING_STATUS_LABELS } from "@/lib/format";
import { APPOINTMENTS, KPIS, OWNER, REVENUE, SERVICES, TEAM, TODAY, TODO } from "@/mocks/proprietaire";

const chartConfig = { revenue: { label: "Chiffre d'affaires (€)", color: "var(--chart-1)" } } satisfies ChartConfig;

export default function DashboardPage() {
  const today = APPOINTMENTS.filter((appointment) => appointment.date === TODAY);

  return (
    <>
      <div>
        <h1 className="text-2xl font-extrabold">Bonjour {OWNER.firstName}</h1>
        <p className="text-muted-foreground">Mardi 13 octobre 2026 · l&apos;activité de votre établissement.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {KPIS.map((kpi) => (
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
            <ChartContainer config={chartConfig} className="h-64 w-full">
              <BarChart data={REVENUE}>
                <CartesianGrid vertical={false} />
                <XAxis dataKey="day" tickLine={false} axisLine={false} />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Bar dataKey="revenue" fill="var(--color-revenue)" radius={6} />
              </BarChart>
            </ChartContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Planning du jour</CardTitle>
            <CardDescription>{today.length} rendez-vous</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-2">
            {today.map((appointment) => (
              <div key={appointment.id} className="flex items-center gap-3 rounded-lg border p-3 text-sm">
                <span className="w-12 font-bold">{appointment.start}</span>
                <div className="flex-1">
                  <p className="font-bold">{appointment.clientName}</p>
                  <p className="text-xs text-muted-foreground">
                    {SERVICES.find((service) => service.id === appointment.serviceId)?.name} ·{" "}
                    {TEAM.find((member) => member.id === appointment.memberId)?.name}
                  </p>
                </div>
                <Badge variant="secondary">{BOOKING_STATUS_LABELS[appointment.status]}</Badge>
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
          {TODO.map((item) => (
            <div key={item.title} className="rounded-lg border p-3">
              <p className="text-sm font-bold">{item.title}</p>
              <p className="text-sm text-muted-foreground">{item.description}</p>
            </div>
          ))}
        </CardContent>
      </Card>
    </>
  );
}
