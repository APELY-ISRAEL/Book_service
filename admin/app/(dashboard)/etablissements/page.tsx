"use client";

import { useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { FieldError } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { adminApi, errorMessage } from "@/lib/api";
import { useApi, useDebounced } from "@/lib/use-api";
import type { Paginated, PlatformShop, ShopStatus } from "@/types/admin";
import { toast } from "sonner";

const STATUS_LABELS: Record<ShopStatus, string> = { pending: "En attente", active: "Actif", suspended: "Suspendu" };
const STATUS_VARIANTS = { pending: "outline", active: "secondary", suspended: "destructive" } as const;

const PENDING_COUNT = { status: "pending", limit: "1" };

export default function EtablissementsPage() {
  const [status, setStatus] = useState<"all" | ShopStatus>("all");
  const [search, setSearch] = useState("");
  const term = useDebounced(search.trim());
  const query = useMemo(() => ({ limit: "100", ...(status === "all" ? {} : { status }), ...(term ? { search: term } : {}) }), [status, term]);
  const { data, error: loadError, reload } = useApi<Paginated<PlatformShop>>("/admin/shops", query, adminApi);
  const { data: pending, reload: reloadPending } = useApi<Paginated<unknown>>("/admin/shops", PENDING_COUNT, adminApi);
  const [actionError, setActionError] = useState("");
  const visible = data?.data;
  const pendingCount = pending?.total ?? 0;

  async function setShopStatus(id: string, next: ShopStatus) {
    setActionError("");
    try {
      await adminApi(`/admin/shops/${id}/status`, { method: "PATCH", body: { status: next } });
      toast.success({ active: "Établissement validé.", suspended: "Établissement suspendu.", pending: "Établissement remis en attente." }[next]);
      reload();
      reloadPending();
    } catch (err) {
      setActionError(errorMessage(err));
    }
  }

  async function setVerified(id: string, isVerified: boolean) {
    setActionError("");
    try {
      await adminApi(`/admin/shops/${id}/verification`, { method: "PATCH", body: { isVerified } });
      toast.success(isVerified ? "Badge « vérifié » ajouté." : "Badge « vérifié » retiré.");
      reload();
    } catch (err) {
      setActionError(errorMessage(err));
    }
  }

  return (
    <>
      <div>
        <h1 className="text-2xl font-extrabold">Établissements</h1>
        <p className="text-muted-foreground">Tous les établissements inscrits sur la plateforme.</p>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Tabs value={status} onValueChange={(value) => setStatus(value)}>
          <TabsList>
            <TabsTrigger value="all">Tous</TabsTrigger>
            <TabsTrigger value="pending">En attente{pendingCount > 0 && ` (${pendingCount})`}</TabsTrigger>
            <TabsTrigger value="active">Actifs</TabsTrigger>
            <TabsTrigger value="suspended">Suspendus</TabsTrigger>
          </TabsList>
        </Tabs>
        <Input placeholder="Rechercher…" aria-label="Rechercher un établissement" value={search} onChange={(e) => setSearch(e.target.value)} className="sm:max-w-xs" />
      </div>

      {(loadError || actionError) && <FieldError>{loadError || actionError}</FieldError>}

      <Card className="py-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Établissement</TableHead>
              <TableHead>Secteur</TableHead>
              <TableHead>Statut</TableHead>
              <TableHead className="text-right">Réservations</TableHead>
              <TableHead />
            </TableRow>
          </TableHeader>
          <TableBody>
            {visible?.map((shop) => (
              <TableRow key={shop.id}>
                <TableCell>
                  <p className="font-bold">
                    {shop.name} {shop.isVerified && <Badge variant="secondary">Vérifié</Badge>}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {shop.ville} · {shop.ownerName}
                  </p>
                </TableCell>
                <TableCell>{shop.categoryName}</TableCell>
                <TableCell>
                  <Badge variant={STATUS_VARIANTS[shop.status]}>{STATUS_LABELS[shop.status]}</Badge>
                </TableCell>
                <TableCell className="text-right">{shop.bookingsCount}</TableCell>
                <TableCell className="text-right">
                  <div className="flex justify-end gap-2">
                    {shop.status === "active" && (
                      <Button variant="ghost" size="sm" onClick={() => setVerified(shop.id, !shop.isVerified)}>
                        {shop.isVerified ? "Retirer le badge" : "Vérifier"}
                      </Button>
                    )}
                    {shop.status === "pending" && (
                      <Button size="sm" onClick={() => setShopStatus(shop.id, "active")}>
                        Valider
                      </Button>
                    )}
                    <Button variant="outline" size="sm" onClick={() => setShopStatus(shop.id, shop.status === "suspended" ? "active" : "suspended")}>
                      {shop.status === "suspended" ? "Réactiver" : "Suspendre"}
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
            {visible?.length === 0 && (
              <TableRow>
                <TableCell colSpan={5} className="py-10 text-center text-muted-foreground">
                  Aucun établissement trouvé.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </Card>
    </>
  );
}
