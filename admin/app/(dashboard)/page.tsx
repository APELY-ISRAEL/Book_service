"use client";

import { Bar, BarChart, CartesianGrid, XAxis } from "recharts";
import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart";
import { FieldError } from "@/components/ui/field";
import { adminApi, errorMessage } from "@/lib/api";
import { AUDIT_ACTION_LABELS, BOOKING_STATUS_LABELS, formatWhen } from "@/lib/format";
import { useApi } from "@/lib/use-api";
import type { AuditLog, BookingStatus, Paginated, PlatformShop, PlatformStats, ReportedReview } from "@/types/admin";
import { toast } from "sonner";

const chartConfig = { count: { label: "Réservations", color: "var(--chart-1)" } } satisfies ChartConfig;

const PENDING_SHOPS = { status: "pending", limit: "5" };
const REPORTED = { limit: "5" };
const PAST_DUE = { status: "past_due", limit: "1" };
const LATEST = { limit: "6" };

export default function OverviewPage() {
  const { data: stats, error } = useApi<PlatformStats>("/admin/stats", undefined, adminApi);
  const { data: pending } = useApi<Paginated<PlatformShop>>("/admin/shops", PENDING_SHOPS, adminApi);
  const { data: reviews, reload: reloadReviews } = useApi<Paginated<ReportedReview>>("/admin/avis", REPORTED, adminApi);
  const { data: pastDue } = useApi<Paginated<unknown>>("/admin/subscriptions", PAST_DUE, adminApi);
  const { data: logs, reload: reloadLogs } = useApi<Paginated<AuditLog>>("/admin/audit-logs", LATEST, adminApi);
  const [actionError, setActionError] = useState("");

  async function moderate(id: string, decision: "kept" | "removed") {
    setActionError("");
    try {
      await adminApi(`/admin/avis/${id}/moderation`, { method: "PATCH", body: { decision } });
      toast.success(decision === "kept" ? "Avis conservé." : "Avis retiré.");
      reloadReviews();
      reloadLogs();
    } catch (err) {
      setActionError(errorMessage(err));
    }
  }

  const kpis = stats && [
    { label: "Utilisateurs inscrits", value: stats.totalUsers, delta: `+${stats.recentSignups} sur 7 jours` },
    { label: "Établissements", value: stats.totalShops, delta: `${pending?.total ?? 0} à valider` },
    { label: "Réservations aujourd'hui", value: stats.bookingsToday, delta: `${stats.bookingsByStatus.PENDING} à confirmer au total` },
    { label: "Réservations au total", value: stats.totalBookings, delta: `${stats.bookingsByStatus.COMPLETED} terminées` },
  ];
  const chart = stats && (Object.keys(BOOKING_STATUS_LABELS) as BookingStatus[]).map((status) => ({ status: BOOKING_STATUS_LABELS[status], count: stats.bookingsByStatus[status] }));
  const nothingToWatch = pending?.total === 0 && reviews?.total === 0 && pastDue?.total === 0;

  return (
    <>
      <div>
        <h1 className="text-2xl font-extrabold">Vue d&apos;ensemble</h1>
        <p className="text-muted-foreground">L&apos;activité de tous les établissements de la plateforme.</p>
      </div>
      {error && <FieldError>{error}</FieldError>}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpis?.map((kpi) => (
          <Card key={kpi.label}>
            <CardHeader>
              <CardDescription>{kpi.label}</CardDescription>
              <CardTitle className="text-2xl font-extrabold">{kpi.value.toLocaleString("fr-FR")}</CardTitle>
              <p className="text-xs font-semibold text-success">{kpi.delta}</p>
            </CardHeader>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Réservations par statut</CardTitle>
          <CardDescription>Depuis l&apos;ouverture de la plateforme</CardDescription>
        </CardHeader>
        <CardContent>
          {chart && (
            <ChartContainer config={chartConfig} className="h-64 w-full">
              <BarChart data={chart}>
                <CartesianGrid vertical={false} />
                <XAxis dataKey="status" tickLine={false} axisLine={false} />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Bar dataKey="count" fill="var(--color-count)" radius={6} />
              </BarChart>
            </ChartContainer>
          )}
        </CardContent>
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>À surveiller</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            {nothingToWatch && <p className="text-sm text-muted-foreground">Rien à traiter pour le moment.</p>}
            {pending?.data.map((shop) => (
              <Link key={shop.id} href="/etablissements" className="rounded-lg border p-3 hover:bg-muted">
                <p className="text-sm font-bold">{shop.name} à valider</p>
                <p className="text-sm text-muted-foreground">
                  {shop.ville} · {shop.ownerName}
                </p>
              </Link>
            ))}
            {pastDue && pastDue.total > 0 && (
              <div className="rounded-lg border p-3">
                <p className="text-sm font-bold">
                  {pastDue.total} abonnement{pastDue.total > 1 ? "s" : ""} impayé{pastDue.total > 1 ? "s" : ""}
                </p>
              </div>
            )}
            {reviews?.data.map((review) => (
              <div key={review.id} className="flex flex-col gap-2 rounded-lg border p-3">
                <p className="text-sm font-bold">
                  Avis signalé · {review.shopName} · {review.rating}/5
                </p>
                <p className="text-sm text-muted-foreground">
                  {review.customerName} : {review.comment ?? "sans commentaire"}
                  {review.reportReason && ` (motif : ${review.reportReason})`}
                </p>
                <div className="flex gap-2">
                  <Button size="sm" variant="outline" onClick={() => moderate(review.id, "kept")}>
                    Garder
                  </Button>
                  <Button size="sm" variant="ghost" className="text-destructive" onClick={() => moderate(review.id, "removed")}>
                    Retirer
                  </Button>
                </div>
              </div>
            ))}
            {actionError && <FieldError>{actionError}</FieldError>}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Activité récente</CardTitle>
            <CardDescription>Les dernières actions de l&apos;équipe.</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            {logs?.data.length === 0 && <p className="text-sm text-muted-foreground">Aucune action pour le moment.</p>}
            {logs?.data.map((log) => (
              <div key={log.id} className="flex gap-3 text-sm">
                <span className="w-28 shrink-0 text-muted-foreground">{formatWhen(log.createdAt)}</span>
                <span>
                  {AUDIT_ACTION_LABELS[log.action] ?? log.action}
                  {log.adminName && ` · ${log.adminName}`}
                </span>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </>
  );
}
