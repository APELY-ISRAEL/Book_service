"use client";

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useOwner } from "./owner-context";

/** Topbar: the shop every page of the owner space is showing. */
export function ShopSwitcher() {
  const { shops, shop, selectShop } = useOwner();
  if (!shop) return null;

  const items = shops.map((item) => ({ value: item.id, label: item.name }));

  return (
    <Select items={items} value={shop.id} onValueChange={(id) => id && selectShop(id)}>
      <SelectTrigger className="w-40 sm:w-56" aria-label="Établissement affiché">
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

/** Banner while the selected shop is not visible to clients. */
export function ShopStatusNotice() {
  const { shop } = useOwner();
  if (shop?.status === "pending") {
    return (
      <p role="status" className="rounded-lg border bg-card p-3 text-sm">
        <strong>{shop.name}</strong> est en attente de validation : les clients ne le verront qu&apos;une fois validé par l&apos;équipe Sérénité RDV.
      </p>
    );
  }
  if (shop?.status === "suspended") {
    return (
      <p role="alert" className="rounded-lg border bg-card p-3 text-sm">
        <strong>{shop.name}</strong> est suspendu : il n&apos;est plus visible ni réservable par les clients.
      </p>
    );
  }
  return null;
}
