"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, FieldContent, FieldDescription, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { SHOP } from "@/mocks/proprietaire";

export default function EtablissementPage() {
  const [shop, setShop] = useState(SHOP);
  const [saved, setSaved] = useState(false);

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    // API: PATCH /shops/:shopId
    setSaved(true);
  }

  function field(key: "name" | "address" | "postalCode" | "ville" | "pays" | "phone", label: string) {
    return (
      <Field>
        <FieldLabel htmlFor={key}>{label}</FieldLabel>
        <Input id={key} value={shop[key]} onChange={(e) => setShop({ ...shop, [key]: e.target.value })} />
      </Field>
    );
  }

  return (
    <>
      <div>
        <h1 className="text-2xl font-extrabold">Établissement</h1>
        <p className="text-muted-foreground">Les informations affichées à vos clients dans l&apos;application.</p>
      </div>

      <Card className="max-w-3xl">
        <CardHeader>
          <CardTitle>{shop.name}</CardTitle>
          <CardDescription>{shop.category}</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={save}>
            <FieldGroup>
              {field("name", "Nom de l'établissement")}
              <Field>
                <FieldLabel htmlFor="description">Présentation</FieldLabel>
                <Textarea id="description" value={shop.description} onChange={(e) => setShop({ ...shop, description: e.target.value })} />
              </Field>
              {field("address", "Adresse")}
              <div className="grid gap-4 sm:grid-cols-3">
                {field("postalCode", "Code postal")}
                {field("ville", "Ville")}
                {field("pays", "Pays")}
              </div>
              {field("phone", "Téléphone")}
              <Field orientation="horizontal">
                <FieldContent>
                  <FieldLabel htmlFor="online-booking">Réservation en ligne</FieldLabel>
                  <FieldDescription>Désactivé, vos clients ne peuvent plus réserver dans l&apos;application.</FieldDescription>
                </FieldContent>
                <Switch id="online-booking" checked={shop.onlineBooking} onCheckedChange={(onlineBooking) => setShop({ ...shop, onlineBooking })} />
              </Field>
              <div className="flex items-center justify-end gap-3">
                {saved && <span className="text-sm font-semibold text-success">Modifications enregistrées.</span>}
                <Button type="submit">Enregistrer</Button>
              </div>
            </FieldGroup>
          </form>
        </CardContent>
      </Card>
    </>
  );
}
