"use client";

import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import { formatDay } from "@/lib/dates";
import { CLIENTS, TODAY } from "@/mocks/proprietaire";

export default function ClientsPage() {
  const [clients, setClients] = useState(CLIENTS);
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = clients.find((client) => client.id === selectedId);

  const visible = clients.filter((client) => `${client.name} ${client.phone} ${client.email}`.toLowerCase().includes(search.toLowerCase()));

  function saveNote(note: string) {
    setClients(clients.map((client) => (client.id === selectedId ? { ...client, note } : client)));
  }

  return (
    <>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold">Clients</h1>
          <p className="text-muted-foreground">Votre fichier client. Cliquez sur un client pour ouvrir sa fiche.</p>
        </div>
        <Input placeholder="Nom, téléphone ou e-mail…" aria-label="Rechercher un client" value={search} onChange={(e) => setSearch(e.target.value)} className="sm:max-w-xs" />
      </div>

      <Card className="py-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Client</TableHead>
              <TableHead>Téléphone</TableHead>
              <TableHead className="text-right">Visites</TableHead>
              <TableHead>Dernière visite</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {visible.map((client) => (
              <TableRow key={client.id} className="cursor-pointer" onClick={() => setSelectedId(client.id)}>
                <TableCell>
                  <button type="button" className="font-bold hover:underline" onClick={() => setSelectedId(client.id)}>
                    {client.name}
                  </button>
                  <p className="text-xs text-muted-foreground">{client.email}</p>
                </TableCell>
                <TableCell>{client.phone}</TableCell>
                <TableCell className="text-right">{client.visits}</TableCell>
                <TableCell>{client.lastVisit ? formatDay(client.lastVisit, TODAY) : "—"}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>

      <Sheet open={!!selected} onOpenChange={(open) => !open && setSelectedId(null)}>
        <SheetContent>
          {selected && (
            <>
              <SheetHeader>
                <SheetTitle>{selected.name}</SheetTitle>
                <SheetDescription>
                  {selected.phone} · {selected.email}
                </SheetDescription>
              </SheetHeader>
              <div className="flex flex-col gap-4 px-4 text-sm">
                <p>
                  <strong>{selected.visits}</strong> visite{selected.visits > 1 ? "s" : ""} · dernière :{" "}
                  {selected.lastVisit ? formatDay(selected.lastVisit, TODAY) : "aucune"}
                </p>
                <Field>
                  <FieldLabel htmlFor="note">Note interne</FieldLabel>
                  {/* API: save the note on the client card. */}
                  <Textarea id="note" value={selected.note} onChange={(e) => saveNote(e.target.value)} placeholder="Préférences, remarques…" />
                </Field>
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>
    </>
  );
}
