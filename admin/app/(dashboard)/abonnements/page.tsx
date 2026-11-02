"use client";

import { useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { FieldError } from "@/components/ui/field";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { adminApi } from "@/lib/api";
import { formatDate } from "@/lib/format";
import { useApi } from "@/lib/use-api";
import type { Paginated } from "@/types/admin";

type Status = "trial" | "active" | "past_due" | "canceled";

interface OwnerSubscription {
  id: string;
  ownerName: string;
  ownerEmail: string;
  plan: string;
  status: Status;
  trialEndsAt: string | null;
  currentPeriodEnd: string | null;
}

const PLAN_LABELS: Record<string, string> = { essentiel: "Essentiel", pro: "Pro", reseau: "Réseau" };
const STATUS_LABELS: Record<Status, string> = { trial: "Essai", active: "Actif", past_due: "Impayé", canceled: "Annulé" };

/** Read only: the owners manage their own subscription. */
export default function AbonnementsPage() {
  const [status, setStatus] = useState<"all" | Status>("all");
  const query = useMemo(() => ({ limit: "100", ...(status === "all" ? {} : { status }) }), [status]);
  const { data, error } = useApi<Paginated<OwnerSubscription>>("/admin/subscriptions", query, adminApi);

  return (
    <>
      <div>
        <h1 className="text-2xl font-extrabold">Abonnements</h1>
        <p className="text-muted-foreground">L&apos;abonnement de chaque propriétaire.</p>
      </div>

      <Tabs value={status} onValueChange={(value) => setStatus(value)}>
        <TabsList className="max-w-full justify-start overflow-x-auto">
          <TabsTrigger value="all">Tous</TabsTrigger>
          <TabsTrigger value="trial">Essai</TabsTrigger>
          <TabsTrigger value="active">Actifs</TabsTrigger>
          <TabsTrigger value="past_due">Impayés</TabsTrigger>
          <TabsTrigger value="canceled">Annulés</TabsTrigger>
        </TabsList>
      </Tabs>
      {error && <FieldError>{error}</FieldError>}

      <Card className="py-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Propriétaire</TableHead>
              <TableHead>Plan</TableHead>
              <TableHead>Statut</TableHead>
              <TableHead>Échéance</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data?.data.map((subscription) => {
              const end = subscription.status === "trial" ? subscription.trialEndsAt : subscription.currentPeriodEnd;
              return (
                <TableRow key={subscription.id}>
                  <TableCell>
                    <p className="font-bold">{subscription.ownerName}</p>
                    <p className="text-xs text-muted-foreground">{subscription.ownerEmail}</p>
                  </TableCell>
                  <TableCell>{PLAN_LABELS[subscription.plan] ?? subscription.plan}</TableCell>
                  <TableCell>
                    <Badge variant={subscription.status === "past_due" || subscription.status === "canceled" ? "destructive" : "secondary"}>{STATUS_LABELS[subscription.status]}</Badge>
                  </TableCell>
                  <TableCell>{end ? formatDate(end) : "—"}</TableCell>
                </TableRow>
              );
            })}
            {data?.data.length === 0 && (
              <TableRow>
                <TableCell colSpan={4} className="py-10 text-center text-muted-foreground">
                  Aucun abonnement ici.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </Card>
    </>
  );
}
