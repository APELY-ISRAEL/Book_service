"use client";

import { useMemo, useState } from "react";
import { useAdmin } from "@/components/admin/admin-context";
import { Card } from "@/components/ui/card";
import { FieldError } from "@/components/ui/field";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { adminApi } from "@/lib/api";
import { AUDIT_ACTION_LABELS, formatWhen } from "@/lib/format";
import { useApi } from "@/lib/use-api";
import type { Admin, AuditLog, Paginated } from "@/types/admin";

const EVERYONE = "all";
const ALL_ADMINS = { limit: "100" };

/** Only the Super Admin can list the team, so only they can filter by person. */
function AdminFilter({ value, onChange }: { value: string; onChange: (id: string) => void }) {
  const { data } = useApi<Paginated<Admin>>("/admin/admins", ALL_ADMINS, adminApi);
  const items = [{ value: EVERYONE, label: "Toute l'équipe" }, ...(data?.data ?? []).map((admin) => ({ value: admin.id, label: `${admin.firstName} ${admin.lastName}` }))];
  return (
    <Select items={items} value={value} onValueChange={(id) => id && onChange(id)}>
      <SelectTrigger className="w-full sm:w-64" aria-label="Filtrer par administrateur">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {items.map((item) => (
          <SelectItem key={item.value} value={item.value}>
            {item.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

/** Who did what in the console. */
export default function JournalPage() {
  const { isSuperAdmin } = useAdmin();
  const [adminId, setAdminId] = useState(EVERYONE);
  const query = useMemo(() => ({ limit: "100", ...(adminId === EVERYONE ? {} : { adminId }) }), [adminId]);
  const { data, error } = useApi<Paginated<AuditLog>>("/admin/audit-logs", query, adminApi);

  return (
    <>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold">Journal</h1>
          <p className="text-muted-foreground">Qui a fait quoi dans la console, pour le suivi.</p>
        </div>
        {isSuperAdmin && <AdminFilter value={adminId} onChange={setAdminId} />}
      </div>
      {error && <FieldError>{error}</FieldError>}

      <Card className="py-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Quand</TableHead>
              <TableHead>Action</TableHead>
              <TableHead>Concerne</TableHead>
              <TableHead>Par</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data?.data.map((log) => (
              <TableRow key={log.id}>
                <TableCell className="text-muted-foreground">{formatWhen(log.createdAt)}</TableCell>
                <TableCell className="font-semibold">{AUDIT_ACTION_LABELS[log.action] ?? log.action}</TableCell>
                <TableCell>{log.details.name ?? "—"}</TableCell>
                <TableCell>{log.adminName ?? "Compte supprimé"}</TableCell>
              </TableRow>
            ))}
            {data?.data.length === 0 && (
              <TableRow>
                <TableCell colSpan={4} className="py-10 text-center text-muted-foreground">
                  Aucune action pour le moment.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </Card>
    </>
  );
}
