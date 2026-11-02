"use client";

import { Notifications } from "@/components/notifications";
import { api } from "@/lib/api";
import { formatWhen } from "@/lib/format";
import { useApi } from "@/lib/use-api";

interface ApiNotification {
  id: string;
  bookingId: string | null;
  title: string;
  message: string;
  link: string | null;
  isRead: boolean;
  createdAt: string;
}

const LATEST = { limit: "30" };

export function OwnerNotifications() {
  const { data, reload } = useApi<{ data: ApiNotification[] }>("/me/notifications", LATEST);

  async function markRead(id?: string) {
    await api("/me/notifications/read", { method: "POST", body: id ? { ids: [id] } : {} }).catch(() => {});
    reload();
  }

  async function remove(id: string) {
    await api(`/me/notifications/${id}`, { method: "DELETE" }).catch(() => {});
    reload();
  }

  const items = (data?.data ?? []).map((notification) => ({
    id: notification.id,
    title: notification.title,
    description: notification.message,
    when: formatWhen(notification.createdAt),
    read: notification.isRead,
    href: notification.link ?? (notification.bookingId ? "/reservations" : undefined),
  }));

  return <Notifications items={items} onRead={markRead} onDelete={remove} />;
}
