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
  twoFactorEnabled: boolean;
  avatarUrl?: string | null;
  createdAt: string;
}

/** `AdminSessionResponse` on the API. */
export interface OpenSession {
  id: string;
  device: string;
  ip: string;
  place: string | null;
  lastSeenAt: string;
  isCurrent: boolean;
}

/** `TeamAdminSessionListResponse` on the API (super admin). */
export interface TeamSession extends OpenSession {
  adminName: string;
  adminEmail: string;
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

/** `AdminShopResponse` on the API. */
export interface PlatformShop {
  id: string;
  name: string;
  ville: string;
  categoryName: string;
  ownerName: string;
  ownerEmail: string;
  status: ShopStatus;
  isVerified: boolean;
  bookingsCount: number;
}

/** `AdminBookingResponse` on the API. */
export interface PlatformBooking {
  id: string;
  clientName: string;
  shopName: string;
  serviceName: string;
  startAt: string;
  status: BookingStatus;
}

/** `PlatformStatsResponse` on the API. */
export interface PlatformStats {
  totalUsers: number;
  totalShops: number;
  totalBookings: number;
  bookingsByStatus: Record<BookingStatus, number>;
  recentSignups: number;
  bookingsToday: number;
}

/** `AdminAvisResponse` on the API. */
export interface ReportedReview {
  id: string;
  rating: number;
  comment: string | null;
  reportReason: string | null;
  moderationStatus: "reported" | "kept" | "removed" | null;
  ownerReply: string | null;
  serviceName: string;
  shopName: string;
  customerName: string;
}

/** `AuditLogResponse` on the API. */
export interface AuditLog {
  id: string;
  adminName?: string | null;
  action: string;
  targetType: string;
  details: { name?: string };
  createdAt: string;
}

/** `CategorieResponse` on the API. */
export interface Category {
  id: string;
  name: string;
  description: string | null;
}

/** `PlatformSettingsResponse` on the API. */
export interface PlatformSettings {
  name: string;
  supportEmail: string;
  timezone: string;
  language: "fr" | "en";
  maintenance: boolean;
}

/** `AdminOwnerResponse` on the API. */
export interface PlatformOwner extends PlatformUser {
  companyName: string | null;
  shopsCount: number;
  subscription: { plan: string; status: string; trialEndsAt: string | null } | null;
}

/** The paginated answers of the API. */
export interface Paginated<T> {
  data: T[];
  total: number;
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
