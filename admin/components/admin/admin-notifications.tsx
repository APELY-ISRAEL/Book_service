"use client";

import { useState } from "react";
import { Notifications } from "@/components/notifications";
import { adminApi } from "@/lib/api";
import { useApi } from "@/lib/use-api";
import type { AppNotification, Paginated } from "@/types/admin";

const PENDING_SHOPS = { status: "pending", limit: "1" };
const REPORTED_REVIEWS = { limit: "1" };
const PAST_DUE = { status: "past_due", limit: "1" };

function plural(count: number, one: string, many: string) {
  return `${count} ${count > 1 ? many : one}`;
}

/** The API has no notifications for admins: the bell lists what is waiting for them. */
export function AdminNotifications() {
  const shops = useApi<Paginated<unknown>>("/admin/shops", PENDING_SHOPS, adminApi).data?.total ?? 0;
  const reviews = useApi<Paginated<unknown>>("/admin/avis", REPORTED_REVIEWS, adminApi).data?.total ?? 0;
  const subscriptions = useApi<Paginated<unknown>>("/admin/subscriptions", PAST_DUE, adminApi).data?.total ?? 0;
  const [seen, setSeen] = useState<string[]>([]);

  const items: AppNotification[] = [
    { id: `shops-${shops}`, count: shops, title: plural(shops, "établissement à valider", "établissements à valider"), href: "/etablissements" },
    { id: `reviews-${reviews}`, count: reviews, title: plural(reviews, "avis signalé", "avis signalés"), href: "/" },
    { id: `subscriptions-${subscriptions}`, count: subscriptions, title: plural(subscriptions, "abonnement impayé", "abonnements impayés"), href: "/" },
  ]
    .filter((item) => item.count > 0)
    .map(({ id, title, href }) => ({ id, title, href, description: "En attente de traitement.", when: "Maintenant", read: seen.includes(id) }));

  return <Notifications items={items} onRead={(id) => setSeen(id ? [...seen, id] : items.map((item) => item.id))} />;
}
