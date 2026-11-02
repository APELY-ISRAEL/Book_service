import type { BookingStatus } from "./admin";

/** Same values as `DayOfWeekSchema` on the API. */
export type DayOfWeek = "MONDAY" | "TUESDAY" | "WEDNESDAY" | "THURSDAY" | "FRIDAY" | "SATURDAY" | "SUNDAY";

/** `UserProfileResponse` on the API. */
export interface OwnerUser {
  id: string;
  firstName: string;
  lastName: string;
  email: string | null;
  phone: string | null;
  role: "CLIENT" | "PROPRIETAIRE";
  avatarUrl?: string | null;
}

/** `ShopResponse` on the API. */
export interface Shop {
  id: string;
  categoryId: string;
  name: string;
  description: string | null;
  address: string;
  postalCode: string;
  ville: string;
  pays: string;
  phone: string | null;
  status: "pending" | "active" | "suspended";
  isOnlineBookingEnabled: boolean;
}

/** `StaffMemberResponse` on the API. */
export interface ApiStaffMember {
  id: string;
  name: string;
  email: string | null;
  role: "owner" | "manager" | "staff";
  color: string;
  isActive: boolean;
  serviceIds?: string[];
}

export interface TeamMember {
  id: string;
  name: string;
  email: string;
  role: "Propriétaire" | "Gérant" | "Professionnel";
  /** Identity color, same as in the agenda. */
  color: string;
}

/** `ServiceResponse` plus the professionals who offer it. */
export interface Service {
  id: string;
  name: string;
  description: string;
  price: number;
  durationMinutes: number;
  isActive: boolean;
  memberIds: string[];
}

export interface Appointment {
  id: string;
  /** YYYY-MM-DD */
  date: string;
  /** HH:mm */
  start: string;
  serviceId: string;
  memberId: string;
  clientName: string;
  status: BookingStatus;
}

/** `ShopClientResponse` on the API. */
export interface ShopClient {
  userId: string;
  firstName: string;
  lastName: string;
  email: string | null;
  phone: string | null;
  visitsCount: number;
  cancelledCount: number;
  totalSpent: number;
  lastVisitAt: string | null;
  nextBookingAt: string | null;
  note: string | null;
}

export interface DayHours {
  day: DayOfWeek;
  open: boolean;
  start: string;
  end: string;
}

export interface Closure {
  id: string;
  from: string;
  to: string;
  reason: string;
}

export type PaymentMethod = "cash" | "card" | "mobile" | "transfer";

/** `PaymentResponse` on the API: a paid booking or a walk-in client. */
export interface Payment {
  id: string;
  bookingId: string | null;
  staffId: string | null;
  serviceId: string | null;
  clientName: string;
  amount: number;
  method: PaymentMethod;
  source: "reservation" | "walk-in";
  paidAt: string;
}

/** `PaymentSummaryResponse` on the API. */
export interface PaymentSummary {
  currency: string;
  total: number;
  count: number;
  averageTicket: number;
  byMethod: Record<PaymentMethod, number>;
  byStaff: { staffId: string | null; name: string | null; total: number; count: number }[];
}

/** `AgendaBookingResponse` on the API. */
export interface AgendaBooking {
  id: string;
  serviceId: string;
  staffId: string | null;
  startAt: string;
  priceAtBooking: number;
  status: BookingStatus;
  customer: { firstName: string; lastName: string; phone?: string | null };
  service: { id: string; name: string; durationMinutes: number };
  staff: { id: string; name: string; color: string } | null;
}

/** `ShopSettingsResponse` on the API. */
export interface ShopSettings {
  cancellationDelayHours: number;
  minNoticeHours: number;
  bookingHorizonDays: number;
  autoConfirm: boolean;
  payOnSite: boolean;
  reminderDayBefore: boolean;
  reminderTime: string;
  reminderSms: boolean;
  ownerNotifications: Record<string, { app: boolean; email: boolean }>;
  currency: string;
  paymentMethods: PaymentMethod[];
  autoClose: boolean;
  closeAt: string;
}

/** `OwnerAvisResponse` on the API. */
export interface OwnerReview {
  id: string;
  rating: number;
  comment: string | null;
  moderationStatus: "reported" | "kept" | "removed" | null;
  ownerReply: string | null;
  ownerRepliedAt: string | null;
  customerName: string;
  serviceName: string;
  createdAt: string;
}

/** `ShopPhotoResponse` and `ServicePhotoResponse` on the API. */
export interface Photo {
  id: string;
  url: string;
  isPrimary?: boolean;
}

/** Labels of `PaymentMethodSchema`. */
export const PAYMENT_METHOD_LABELS: Record<PaymentMethod, string> = {
  cash: "Espèces",
  card: "Carte",
  mobile: "Mobile Money",
  transfer: "Virement",
};
