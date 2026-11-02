"use client";

import { useState, type FormEvent } from "react";
import { useOwner } from "@/components/proprietaire/owner-context";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, FieldContent, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { api, errorMessage } from "@/lib/api";
import { useApi } from "@/lib/use-api";
import type { Shop } from "@/types/proprietaire";

const STATUS_LABELS: Record<Shop["status"], string> = {
  pending: "En attente de validation",
  active: "Validé",
  suspended: "Suspendu",
};

const EMPTY_FORM = {
  categoryId: "",
  name: "",
  description: "",
  address: "",
  postalCode: "",
  ville: "",
  pays: "France",
  phone: "",
  isOnlineBookingEnabled: true,
};

function formOf(shop: Shop) {
  return {
    categoryId: shop.categoryId,
    name: shop.name,
    description: shop.description ?? "",
    address: shop.address,
    postalCode: shop.postalCode,
    ville: shop.ville,
    pays: shop.pays,
    phone: shop.phone ?? "",
    isOnlineBookingEnabled: shop.isOnlineBookingEnabled,
  };
}

interface Category {
  id: string;
  name: string;
}

/** Create a shop (`shop` null) or edit the selected one. */
function ShopForm({ shop, categories, onCancel, onCreated }: { shop: Shop | null; categories: Category[]; onCancel?: () => void; onCreated?: () => void }) {
  const { reloadShops } = useOwner();
  const [form, setForm] = useState(shop ? formOf(shop) : EMPTY_FORM);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const items = categories.map((category) => ({ value: category.id, label: category.name }));

  function field(key: "name" | "address" | "postalCode" | "ville" | "pays" | "phone", label: string) {
    return (
      <Field>
        <FieldLabel htmlFor={key}>{label}</FieldLabel>
        <Input
          id={key}
          value={form[key]}
          onChange={(e) => {
            setForm({ ...form, [key]: e.target.value });
            setSaved(false);
          }}
        />
      </Field>
    );
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!form.categoryId) return setError("Choisissez une catégorie.");
    setError("");
    setSaving(true);
    const description = form.description.trim();
    const phone = form.phone.trim();
    const { isOnlineBookingEnabled, ...fields } = form;
    try {
      if (shop) {
        await api(`/shops/${shop.id}`, {
          method: "PATCH",
          body: { ...fields, isOnlineBookingEnabled, description: description || null, phone: phone || null },
        });
        await reloadShops();
        setSaved(true);
      } else {
        const created = await api<Shop>("/shops", {
          method: "POST",
          body: { ...fields, description: description || undefined, phone: phone || undefined },
        });
        await reloadShops(created.id);
        onCreated?.();
      }
    } catch (err) {
      setError(errorMessage(err));
    }
    setSaving(false);
  }

  return (
    <form onSubmit={save} noValidate>
      <FieldGroup>
        {field("name", "Nom de l'établissement")}
        <Field>
          <FieldLabel htmlFor="category">Catégorie</FieldLabel>
          <Select items={items} value={form.categoryId || null} onValueChange={(categoryId) => setForm({ ...form, categoryId: categoryId ?? "" })}>
            <SelectTrigger id="category" className="w-full">
              <SelectValue placeholder="Choisir une catégorie" />
            </SelectTrigger>
            <SelectContent>
              {items.map((item) => (
                <SelectItem key={item.value} value={item.value}>
                  {item.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {categories.length === 0 && <FieldDescription>Aucune catégorie disponible pour le moment : l&apos;équipe Sérénité RDV doit d&apos;abord en créer.</FieldDescription>}
        </Field>
        <Field>
          <FieldLabel htmlFor="description">Présentation</FieldLabel>
          <Textarea id="description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
        </Field>
        {field("address", "Adresse")}
        <div className="grid gap-4 sm:grid-cols-3">
          {field("postalCode", "Code postal")}
          {field("ville", "Ville")}
          {field("pays", "Pays")}
        </div>
        {field("phone", "Téléphone")}
        {shop && (
          <Field orientation="horizontal">
            <FieldContent>
              <FieldLabel htmlFor="online-booking">Réservation en ligne</FieldLabel>
              <FieldDescription>Désactivé, vos clients ne peuvent plus réserver dans l&apos;application.</FieldDescription>
            </FieldContent>
            <Switch id="online-booking" checked={form.isOnlineBookingEnabled} onCheckedChange={(isOnlineBookingEnabled) => setForm({ ...form, isOnlineBookingEnabled })} />
          </Field>
        )}
        {error && <FieldError>{error}</FieldError>}
        <div className="flex items-center justify-end gap-3">
          {saved && <span className="text-sm font-semibold text-success">Modifications enregistrées.</span>}
          {onCancel && (
            <Button type="button" variant="outline" onClick={onCancel}>
              Annuler
            </Button>
          )}
          <Button type="submit" disabled={saving}>
            {shop ? "Enregistrer" : "Créer l'établissement"}
          </Button>
        </div>
      </FieldGroup>
    </form>
  );
}

export default function EtablissementPage() {
  const { shop } = useOwner();
  const { data: categories, error } = useApi<Category[]>("/categories");
  const [adding, setAdding] = useState(false);

  const creating = adding || !shop;

  return (
    <>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold">Établissement</h1>
          <p className="text-muted-foreground">Les informations affichées à vos clients dans l&apos;application.</p>
        </div>
        {!creating && <Button onClick={() => setAdding(true)}>Ajouter un établissement</Button>}
      </div>

      {error && <p role="alert">{error}</p>}
      {!categories && !error && <p className="text-muted-foreground">Chargement…</p>}

      {categories && (
        <Card className="max-w-3xl">
          <CardHeader>
            <CardTitle>{creating ? "Nouvel établissement" : shop.name}</CardTitle>
            {creating ? (
              <CardDescription>Il sera visible par vos clients une fois validé par l&apos;équipe Sérénité RDV.</CardDescription>
            ) : (
              <CardDescription>
                <Badge variant={shop.status === "active" ? "secondary" : "outline"}>{STATUS_LABELS[shop.status]}</Badge>
              </CardDescription>
            )}
          </CardHeader>
          <CardContent>
            {creating ? (
              <ShopForm shop={null} categories={categories} onCancel={shop ? () => setAdding(false) : undefined} onCreated={() => setAdding(false)} />
            ) : (
              <ShopForm key={shop.id} shop={shop} categories={categories} />
            )}
          </CardContent>
        </Card>
      )}
    </>
  );
}
