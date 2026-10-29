"use client";

import { useState } from "react";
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
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatDate } from "@/lib/format";
import { USERS } from "@/mocks/admin";

export default function UsersPage() {
  const [users, setUsers] = useState(USERS);
  const [search, setSearch] = useState("");

  // API: GET /admin/users?search=
  const visible = users.filter((user) => `${user.name} ${user.email ?? ""}`.toLowerCase().includes(search.toLowerCase()));

  function setActive(id: string, isActive: boolean) {
    // API: PATCH /admin/users/:id/status { isActive }
    setUsers(users.map((user) => (user.id === id ? { ...user, isActive } : user)));
  }

  function remove(id: string) {
    // API: DELETE /admin/users/:id
    setUsers(users.filter((user) => user.id !== id));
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
            {visible.map((user) => (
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
          </TableBody>
        </Table>
      </Card>
    </>
  );
}
