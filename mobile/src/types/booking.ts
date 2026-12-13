import type { ServiceOffer, Staff } from './catalog';

/** Mirrors of the API contracts (api/src/contracts/v1/booking, availability and slot-alert). */

export type BookingStatus = 'PENDING' | 'ACCEPTED' | 'REJECTED' | 'CANCELLED' | 'COMPLETED';

export interface Booking {
  id: string;
  customerId: string;
  serviceId: string;
  /** `null` = first available professional. */
  staffId: string | null;
  startAt: string;
  endAt: string;
  priceAtBooking: number;
  status: BookingStatus;
  comment: string | null;
  /** « Confirmer ma présence » from the day-before reminder. */
  presenceConfirmedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface BookingListQuery {
  page?: number;
  limit?: number;
  status?: BookingStatus;
  serviceId?: string;
  shopId?: string;
  from?: string;
  to?: string;
}

/** Slot returned by `GET /availabilities/slots` (free slots only). */
export interface TimeSlot {
  startAt: string;
  endAt: string;
  /** Professionals free on this slot, when the shop manages its staff. */
  staffIds?: string[];
}

export interface AvailableSlots {
  serviceId: string;
  date: string;
  durationMinutes: number;
  slots: TimeSlot[];
}

export interface CreateBookingPayload {
  serviceId: string;
  startAt: string;
  /** Omitted = first available professional. */
  staffId?: string;
  comment?: string;
}

export interface RescheduleBookingPayload {
  startAt: string;
  staffId?: string | null;
}

/** A booking with its service and shop (the API returns them separately). */
export interface Appointment {
  booking: Booking;
  offer: ServiceOffer;
  staff: Staff | null;
}

export interface SlotAlert {
  id: string;
  userId: string;
  shopId: string | null;
  serviceId: string | null;
  dateFrom: string;
  dateTo: string;
  isActive: boolean;
  lastNotifiedAt: string | null;
  createdAt: string;
}

export interface CreateSlotAlertPayload {
  shopId?: string;
  serviceId?: string;
  /** `YYYY-MM-DD` */
  dateFrom: string;
  dateTo: string;
}
