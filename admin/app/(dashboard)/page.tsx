"use client";

import { Area, AreaChart, CartesianGrid, XAxis } from "recharts";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart";
import { ACTIVITY, KPIS, MRR, WATCH } from "@/mocks/admin";

const chartConfig = { mrr: { label: "MRR (€)", color: "var(--chart-1)" } } satisfies ChartConfig;

export default function OverviewPage() {
  return (
    <>
      <div>
        <h1 className="text-2xl font-extrabold">Vue d&apos;ensemble</h1>
        <p className="text-muted-foreground">Octobre 2026 · tous les établissements de la plateforme.</p>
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

      <Card>
        <CardHeader>
          <CardTitle>Revenu mensuel récurrent</CardTitle>
          <CardDescription>6 derniers mois</CardDescription>
        </CardHeader>
        <CardContent>
          <ChartContainer config={chartConfig} className="h-64 w-full">
            <AreaChart data={MRR}>
              <CartesianGrid vertical={false} />
              <XAxis dataKey="month" tickLine={false} axisLine={false} />
              <ChartTooltip content={<ChartTooltipContent />} />
              <Area dataKey="mrr" type="monotone" fill="var(--color-mrr)" fillOpacity={0.15} stroke="var(--color-mrr)" />
            </AreaChart>
          </ChartContainer>
        </CardContent>
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>À surveiller</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            {WATCH.map((item) => (
              <div key={item.title} className="rounded-lg border p-3">
                <p className="text-sm font-bold">{item.title}</p>
                <p className="text-sm text-muted-foreground">{item.description}</p>
              </div>
            ))}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Activité récente</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            {ACTIVITY.map((item) => (
              <div key={item.text} className="flex gap-3 text-sm">
                <span className="w-24 shrink-0 text-muted-foreground">{item.when}</span>
                <span>{item.text}</span>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </>
  );
}
