"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import { adminApi, errorMessage } from "@/lib/api";
import { useApi } from "@/lib/use-api";
import type { Category } from "@/types/admin";
import { toast } from "sonner";

const EMPTY = { id: "", name: "", description: "" };

/** The sectors the owners choose from when they create their shop. */
export default function CategoriesPage() {
  const { data: categories, error: loadError, reload } = useApi<Category[]>("/categories", undefined, adminApi);
  const [editing, setEditing] = useState<typeof EMPTY | null>(null);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editing) return;
    const name = editing.name.trim();
    if (name.length < 2) return setError("Donnez un nom à la catégorie.");
    setError("");
    const description = editing.description.trim();
    try {
      if (editing.id) await adminApi(`/admin/categories/${editing.id}`, { method: "PATCH", body: { name, description } });
      else await adminApi("/admin/categories", { method: "POST", body: { name, ...(description ? { description } : {}) } });
      toast.success(editing.id ? "Catégorie modifiée." : "Catégorie créée.");
      setEditing(null);
      reload();
    } catch (err) {
      setError(errorMessage(err, { 409: "Une catégorie porte déjà ce nom." }));
    }
  }

  async function remove(id: string) {
    setActionError("");
    try {
      await adminApi(`/admin/categories/${id}`, { method: "DELETE" });
      toast.success("Catégorie supprimée.");
      reload();
    } catch (err) {
      setActionError(errorMessage(err, { 409: "Des établissements utilisent encore cette catégorie." }));
    }
  }

  return (
    <>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold">Catégories</h1>
          <p className="text-muted-foreground">Les secteurs proposés aux propriétaires pour leur établissement.</p>
        </div>
        <Button
          onClick={() => {
            setError("");
            setEditing(EMPTY);
          }}
        >
          Ajouter une catégorie
        </Button>
      </div>
      {(loadError || actionError) && <FieldError>{loadError || actionError}</FieldError>}

      <Card className="py-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nom</TableHead>
              <TableHead>Description</TableHead>
              <TableHead />
            </TableRow>
          </TableHeader>
          <TableBody>
            {categories?.map((category) => (
              <TableRow key={category.id}>
                <TableCell className="font-bold">{category.name}</TableCell>
                <TableCell className="text-muted-foreground">{category.description ?? "—"}</TableCell>
                <TableCell className="text-right whitespace-nowrap">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      setError("");
                      setEditing({ id: category.id, name: category.name, description: category.description ?? "" });
                    }}
                  >
                    Modifier
                  </Button>{" "}
                  <Button size="sm" variant="ghost" className="text-destructive" onClick={() => remove(category.id)}>
                    Supprimer
                  </Button>
                </TableCell>
              </TableRow>
            ))}
            {categories?.length === 0 && (
              <TableRow>
                <TableCell colSpan={3} className="py-10 text-center text-muted-foreground">
                  Aucune catégorie : les propriétaires ne peuvent pas encore créer d&apos;établissement.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </Card>

      <Dialog open={editing !== null} onOpenChange={(open) => !open && setEditing(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editing?.id ? "Modifier la catégorie" : "Ajouter une catégorie"}</DialogTitle>
          </DialogHeader>
          {editing && (
            <form id="category" onSubmit={save} noValidate>
              <FieldGroup>
                <Field>
                  <FieldLabel htmlFor="category-name">Nom</FieldLabel>
                  <Input id="category-name" value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} />
                </Field>
                <Field>
                  <FieldLabel htmlFor="category-description">Description (facultatif)</FieldLabel>
                  <Textarea id="category-description" value={editing.description} onChange={(e) => setEditing({ ...editing, description: e.target.value })} />
                </Field>
                {error && <FieldError>{error}</FieldError>}
              </FieldGroup>
            </form>
          )}
          <DialogFooter>
            <Button type="submit" form="category">
              Enregistrer
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
