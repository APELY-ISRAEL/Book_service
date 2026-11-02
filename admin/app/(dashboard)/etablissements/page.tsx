"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { SHOPS } from "@/mocks/admin";
import type { ShopStatus } from "@/types/admin";

const STATUS_LABELS: Record<ShopStatus, string> = { pending: "En attente", active: "Actif", suspended: "Suspendu" };
const STATUS_VARIANTS = { pending: "outline", active: "secondary", suspended: "destructive" } as const;

export default function EtablissementsPage() {
  const [shops, setShops] = useState(SHOPS);
  const [status, setStatus] = useState<"all" | ShopStatus>("all");
  const [search, setSearch] = useState("");

  // API: GET /shops?search= (filters done server side).
  const visible = shops.filter(
    (shop) =>
      (status === "all" || shop.status === status) &&
      `${shop.name} ${shop.ville} ${shop.ownerName}`.toLowerCase().includes(search.toLowerCase()),
  );

  const pendingCount = shops.filter((shop) => shop.status === "pending").length;

  function setShopStatus(id: string, next: ShopStatus) {
    // API: PATCH /admin/shops/:id/status { status }
    setShops(shops.map((shop) => (shop.id === id ? { ...shop, status: next } : shop)));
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

      <Card className="py-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Établissement</TableHead>
              <TableHead>Secteur</TableHead>
              <TableHead>Plan</TableHead>
              <TableHead>Statut</TableHead>
              <TableHead className="text-right">Réservations · 30 j</TableHead>
              <TableHead />
            </TableRow>
          </TableHeader>
          <TableBody>
            {visible.map((shop) => (
              <TableRow key={shop.id}>
                <TableCell>
                  <p className="font-bold">{shop.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {shop.ville} · {shop.ownerName}
                  </p>
                </TableCell>
                <TableCell>{shop.category}</TableCell>
                <TableCell>{shop.plan}</TableCell>
                <TableCell>
                  <Badge variant={STATUS_VARIANTS[shop.status]}>{STATUS_LABELS[shop.status]}</Badge>
                </TableCell>
                <TableCell className="text-right">{shop.bookingsLast30Days}</TableCell>
                <TableCell className="text-right">
                  <div className="flex justify-end gap-2">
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
            {visible.length === 0 && (
              <TableRow>
                <TableCell colSpan={6} className="py-10 text-center text-muted-foreground">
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
