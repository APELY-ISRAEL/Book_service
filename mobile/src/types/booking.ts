import type { ServiceOffer, Staff } from './catalog';

/** Mirrors of the API contracts (api/src/contracts/v1/booking and availability). */

export type BookingStatus = 'PENDING' | 'ACCEPTED' | 'REJECTED' | 'CANCELLED' | 'COMPLETED';

export interface Booking {
  id: string;
  serviceId: string;
  startAt: string;
  endAt: string;
  priceAtBooking: number;
  status: BookingStatus;
  comment: string | null;
}

/** Slot returned by `GET /availabilities/slots`. */
export interface TimeSlot {
  startAt: string;
  endAt: string;
  /** Proposé : the API only returns free slots, the mockup also shows the taken ones. */
  isFull?: boolean;
}

export interface CreateBookingPayload {
  serviceId: string;
  startAt: string;
  /** Proposé : `null` = first available professional. */
  staffId?: string | null;
  comment?: string;
}

/** A booking with its service and shop (the API returns them separately). */
export interface Appointment {
  booking: Booking;
  offer: ServiceOffer;
  /** Proposé */
  staff: Staff | null;
}
