import type { AdminRole } from "@/lib/navigation";

/** Same values as `BookingStatusSchema` on the API. */
export type BookingStatus = "PENDING" | "ACCEPTED" | "REJECTED" | "CANCELLED" | "COMPLETED";

/** `AdminResponse` on the API. */
export interface Admin {
  id: string;
  email: string;
  phoneNumber: string | null;
  firstName: string;
  lastName: string;
  role: AdminRole;
  isActive: boolean;
  createdAt: string;
}

/** `AdminUserResponse` on the API. */
export interface PlatformUser {
  id: string;
  name: string;
  email: string | null;
  phone: string | null;
  isActive: boolean;
  createdAt: string;
}

/** Same values as `ShopStatusSchema` on the API. */
export type ShopStatus = "pending" | "active" | "suspended";

export interface PlatformShop {
  id: string;
  name: string;
  ville: string;
  category: string;
  ownerName: string;
  plan: string;
  status: ShopStatus;
  bookingsLast30Days: number;
}

export interface PlatformBooking {
  id: string;
  clientName: string;
  shopName: string;
  serviceName: string;
  date: string;
  start: string;
  price: number;
  status: BookingStatus;
}

/** A notification shown in the bell panel (admin console and owner space). */
export interface AppNotification {
  id: string;
  title: string;
  description: string;
  when: string;
  read: boolean;
  /** Page to open when the notification is clicked. */
  href?: string;
}
