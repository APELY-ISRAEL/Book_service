import type { BookingStatus } from "./admin";

/** Same values as `DayOfWeekSchema` on the API. */
export type DayOfWeek = "MONDAY" | "TUESDAY" | "WEDNESDAY" | "THURSDAY" | "FRIDAY" | "SATURDAY" | "SUNDAY";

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

export interface Client {
  id: string;
  name: string;
  phone: string;
  email: string;
  visits: number;
  lastVisit: string | null;
  note: string;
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

/** One paid visit of the day: from a booking or a walk-in client. */
export interface CashEntry {
  id: string;
  /** YYYY-MM-DD */
  date: string;
  /** HH:mm */
  time: string;
  clientName: string;
  serviceId: string;
  memberId: string;
  amount: number;
  method: PaymentMethod;
  source: "reservation" | "walk-in";
}
