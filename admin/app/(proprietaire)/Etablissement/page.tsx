"use client";

import { useState, type FormEvent } from "react";
import { isValidPhone, PhoneInput } from "@/components/phone-input";
import { useOwner } from "@/components/proprietaire/owner-context";
import { PhotoManager } from "@/components/proprietaire/photo-manager";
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
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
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

/** Create a shop (`shop` null, in a dialog) or edit the selected one. */
function ShopForm({ shop, categories, onCreated }: { shop: Shop | null; categories: Category[]; onCreated?: () => void }) {
  const { reloadShops } = useOwner();
  const [form, setForm] = useState(shop ? formOf(shop) : EMPTY_FORM);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const items = categories.map((category) => ({ value: category.id, label: category.name }));
  // The creation dialog opens above the edit form: each field keeps its own id.
  const idOf = (key: string) => (shop ? key : `new-${key}`);

  function field(key: "name" | "address" | "postalCode" | "ville" | "pays", label: string) {
    return (
      <Field>
        <FieldLabel htmlFor={idOf(key)}>{label}</FieldLabel>
        <Input
          id={idOf(key)}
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
    if (form.name.trim().length < 2) return setError("Donnez un nom à l'établissement.");
    if (!form.categoryId) return setError("Choisissez une catégorie.");
    if (!form.address.trim() || !form.postalCode.trim() || !form.ville.trim() || !form.pays.trim()) return setError("Renseignez l'adresse, le code postal, la ville et le pays.");
    if (form.phone && !isValidPhone(form.phone)) return setError("Ce numéro de téléphone n'est pas valide pour le pays choisi.");
    setError("");
    setSaving(true);
    const description = form.description.trim();
    const { isOnlineBookingEnabled, phone, ...fields } = form;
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
        <div className="grid gap-4 sm:grid-cols-2">
          {field("name", "Nom de l'établissement")}
          <Field>
            <FieldLabel htmlFor={idOf("category")}>Catégorie</FieldLabel>
            <Select items={items} value={form.categoryId || null} onValueChange={(categoryId) => setForm({ ...form, categoryId: categoryId ?? "" })}>
              <SelectTrigger id={idOf("category")} className="w-full">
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
        </div>
        <Field>
          <FieldLabel htmlFor={idOf("description")}>Présentation</FieldLabel>
          <Textarea id={idOf("description")} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          {field("address", "Adresse")}
          {field("postalCode", "Code postal")}
          {field("ville", "Ville")}
          {field("pays", "Pays")}
          <Field>
            <FieldLabel htmlFor={idOf("phone")}>Téléphone</FieldLabel>
            <PhoneInput
              id={idOf("phone")}
              value={form.phone}
              onChange={(phone) => {
                setForm({ ...form, phone });
                setSaved(false);
              }}
            />
          </Field>
        </div>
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
          <Button type="submit" disabled={saving}>
            {shop ? "Enregistrer" : "Créer l'établissement"}
          </Button>
        </div>
      </FieldGroup>
    </form>
  );
}

export default function EtablissementPage() {
  const { shop, reloadShops } = useOwner();
  const { data: categories, error } = useApi<Category[]>("/categories");
  const [adding, setAdding] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  async function removeShop() {
    if (!shop) return;
    setDeleteError("");
    try {
      await api(`/shops/${shop.id}`, { method: "DELETE" });
      await reloadShops();
    } catch (err) {
      setDeleteError(errorMessage(err, { 409: "Cet établissement a déjà des réservations : il ne peut pas être supprimé, pour garder le suivi." }));
    }
  }

  return (
    <>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold">Établissement</h1>
          <p className="text-muted-foreground">Les informations affichées à vos clients dans l&apos;application.</p>
        </div>
        <Button disabled={!categories} onClick={() => setAdding(true)}>
          Ajouter un établissement
        </Button>
      </div>

      {error && <p role="alert">{error}</p>}
      {!categories && !error && <p className="text-muted-foreground">Chargement…</p>}

      {categories && !shop && <p className="rounded-xl border bg-card p-6 text-muted-foreground">Vous n&apos;avez pas encore d&apos;établissement. Ajoutez-en un pour commencer.</p>}

      {categories && shop && (
        <Card className="max-w-3xl">
          <CardHeader>
            <CardTitle>{shop.name}</CardTitle>
            <CardDescription>
              <Badge variant={shop.status === "active" ? "secondary" : "outline"}>{STATUS_LABELS[shop.status]}</Badge>
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ShopForm key={shop.id} shop={shop} categories={categories} />
          </CardContent>
        </Card>
      )}

      {categories && shop && (
        <Card className="max-w-3xl">
          <CardHeader>
            <CardTitle>Photos</CardTitle>
            <CardDescription>L&apos;étoile désigne la photo principale, montrée en premier à vos clients.</CardDescription>
          </CardHeader>
          <CardContent>
            <PhotoManager key={shop.id} base={`/shops/${shop.id}/photos`} hasPrimary />
          </CardContent>
        </Card>
      )}

      {categories && shop && (
        <div className="flex max-w-3xl flex-col items-start gap-2">
          <AlertDialog>
            <AlertDialogTrigger render={<Button variant="ghost" size="sm" className="text-destructive" />}>Supprimer cet établissement</AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Supprimer {shop.name} ?</AlertDialogTitle>
                <AlertDialogDescription>Possible seulement s&apos;il n&apos;a encore aucune réservation. Cette action est définitive.</AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Annuler</AlertDialogCancel>
                <AlertDialogAction variant="destructive" onClick={removeShop}>
                  Supprimer
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
          {deleteError && <FieldError>{deleteError}</FieldError>}
        </div>
      )}

      <Dialog open={adding} onOpenChange={setAdding}>
        <DialogContent className="max-h-[90svh] overflow-y-auto sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>Ajouter un établissement</DialogTitle>
            <DialogDescription>Il sera visible par vos clients une fois validé par l&apos;équipe Sérénité RDV.</DialogDescription>
          </DialogHeader>
          {categories && <ShopForm shop={null} categories={categories} onCreated={() => setAdding(false)} />}
        </DialogContent>
      </Dialog>
    </>
  );
}
