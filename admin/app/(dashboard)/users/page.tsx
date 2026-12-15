"use client";

import { useMemo, useState } from "react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { FieldError } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { adminApi, errorMessage } from "@/lib/api";
import { formatDate } from "@/lib/format";
import { useApi, useDebounced } from "@/lib/use-api";
import type { Paginated, PlatformUser } from "@/types/admin";
import { toast } from "sonner";

export default function UsersPage() {
  const [search, setSearch] = useState("");
  const term = useDebounced(search.trim());
  const query = useMemo(() => ({ limit: "100", ...(term ? { search: term } : {}) }), [term]);
  const { data, error: loadError, reload } = useApi<Paginated<PlatformUser>>("/admin/users", query, adminApi);
  const [actionError, setActionError] = useState("");
  const visible = data?.data;

  async function setActive(id: string, isActive: boolean) {
    setActionError("");
    try {
      await adminApi(`/admin/users/${id}/status`, { method: "PATCH", body: { isActive } });
      toast.success(isActive ? "Compte réactivé." : "Compte désactivé.");
      reload();
    } catch (err) {
      setActionError(errorMessage(err));
    }
  }

  async function remove(id: string) {
    setActionError("");
    try {
      await adminApi(`/admin/users/${id}`, { method: "DELETE" });
      toast.success("Compte supprimé.");
      reload();
    } catch (err) {
      setActionError(errorMessage(err, { 409: "Ce compte a encore des établissements ou des réservations : désactivez-le plutôt." }));
    }
  }

  return (
    <>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold">Utilisateurs</h1>
          <p className="text-muted-foreground">Les comptes clients et propriétaires.</p>
        </div>
        <Input placeholder="Nom ou e-mail…" aria-label="Rechercher un utilisateur" value={search} onChange={(e) => setSearch(e.target.value)} className="sm:max-w-xs" />
      </div>

      {(loadError || actionError) && <FieldError>{loadError || actionError}</FieldError>}

      <Card className="py-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Utilisateur</TableHead>
              <TableHead>Téléphone</TableHead>
              <TableHead>Inscrit le</TableHead>
              <TableHead>Actif</TableHead>
              <TableHead />
            </TableRow>
          </TableHeader>
          <TableBody>
            {visible?.map((user) => (
              <TableRow key={user.id}>
                <TableCell>
                  <p className="font-bold">{user.name}</p>
                  <p className="text-xs text-muted-foreground">{user.email ?? "—"}</p>
                </TableCell>
                <TableCell>{user.phone ?? "—"}</TableCell>
                <TableCell>{formatDate(user.createdAt)}</TableCell>
                <TableCell>
                  <Switch checked={user.isActive} onCheckedChange={(checked) => setActive(user.id, checked)} aria-label={`Compte actif : ${user.name}`} />
                </TableCell>
                <TableCell className="text-right">
                  <AlertDialog>
                    <AlertDialogTrigger render={<Button variant="ghost" size="sm" className="text-destructive" />}>Supprimer</AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Supprimer {user.name} ?</AlertDialogTitle>
                        <AlertDialogDescription>Le compte sera effacé définitivement. Préférez la désactivation en cas de doute.</AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Annuler</AlertDialogCancel>
                        <AlertDialogAction variant="destructive" onClick={() => remove(user.id)}>
                          Supprimer
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </TableCell>
              </TableRow>
            ))}
            {visible?.length === 0 && (
              <TableRow>
                <TableCell colSpan={5} className="py-10 text-center text-muted-foreground">
                  Aucun utilisateur trouvé.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </Card>
    </>
  );
}
