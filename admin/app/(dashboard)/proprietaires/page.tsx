"use client";

import { useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { FieldError } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { adminApi } from "@/lib/api";
import { formatDate } from "@/lib/format";
import { useApi, useDebounced } from "@/lib/use-api";
import type { Paginated, PlatformOwner } from "@/types/admin";

const PLAN_LABELS: Record<string, string> = { essentiel: "Essentiel", pro: "Pro", reseau: "Réseau" };
const SUBSCRIPTION_LABELS: Record<string, string> = { trial: "Essai", active: "Actif", past_due: "Impayé", canceled: "Annulé" };

export default function ProprietairesPage() {
  const [search, setSearch] = useState("");
  const term = useDebounced(search.trim());
  const query = useMemo(() => ({ limit: "100", ...(term ? { search: term } : {}) }), [term]);
  const { data, error } = useApi<Paginated<PlatformOwner>>("/admin/owners", query, adminApi);

  return (
    <>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold">Propriétaires</h1>
          <p className="text-muted-foreground">Les comptes professionnels, leur entreprise et leur abonnement.</p>
        </div>
        <Input placeholder="Nom ou e-mail…" aria-label="Rechercher un propriétaire" value={search} onChange={(e) => setSearch(e.target.value)} className="sm:max-w-xs" />
      </div>
      {error && <FieldError>{error}</FieldError>}

      <Card className="py-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Propriétaire</TableHead>
              <TableHead>Entreprise</TableHead>
              <TableHead className="text-right">Établissements</TableHead>
              <TableHead>Abonnement</TableHead>
              <TableHead>Inscrit le</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data?.data.map((owner) => (
              <TableRow key={owner.id}>
                <TableCell>
                  <p className="font-bold">
                    {owner.name} {!owner.isActive && <Badge variant="destructive">Inactif</Badge>}
                  </p>
                  <p className="text-xs text-muted-foreground">{owner.email ?? "—"}</p>
                </TableCell>
                <TableCell>{owner.companyName ?? "—"}</TableCell>
                <TableCell className="text-right">{owner.shopsCount}</TableCell>
                <TableCell>
                  {owner.subscription ? (
                    <>
                      {PLAN_LABELS[owner.subscription.plan] ?? owner.subscription.plan} <Badge variant={owner.subscription.status === "past_due" ? "destructive" : "secondary"}>{SUBSCRIPTION_LABELS[owner.subscription.status] ?? owner.subscription.status}</Badge>
                    </>
                  ) : (
                    "Aucun"
                  )}
                </TableCell>
                <TableCell>{formatDate(owner.createdAt)}</TableCell>
              </TableRow>
            ))}
            {data?.data.length === 0 && (
              <TableRow>
                <TableCell colSpan={5} className="py-10 text-center text-muted-foreground">
                  Aucun propriétaire trouvé.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </Card>
    </>
  );
}
