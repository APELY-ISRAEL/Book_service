import { apiClient } from '@/lib/api/client';
import type { Paginated } from '@/types/auth';
import type {
  Appointment,
  AvailableSlots,
  Booking,
  BookingListQuery,
  BookingStatus,
  CreateBookingPayload,
  CreateSlotAlertPayload,
  RescheduleBookingPayload,
  SlotAlert,
} from '@/types/booking';
import { toDateParam } from '@/utils/format';

import { getOffer, getStaffMember } from './catalog.service';

/** Bookings of the signed-in client, free slots and slot alerts. */
export const bookingService = {
  /** Most recent first. */
  listMine: (query: BookingListQuery = {}) =>
    apiClient.get<Paginated<Booking>>('/me/bookings', { auth: true, query: { limit: 100, ...query } }),

  get: (id: string) => apiClient.get<Booking>(`/bookings/${id}`, { auth: true }),

  create: (payload: CreateBookingPayload) => apiClient.post<Booking>('/bookings', payload, { auth: true }),

  reschedule: (id: string, payload: RescheduleBookingPayload) =>
    apiClient.patch<Booking>(`/bookings/${id}/reschedule`, payload, { auth: true }),

  /** A client can only cancel. */
  updateStatus: (id: string, status: Exclude<BookingStatus, 'PENDING'>) =>
    apiClient.patch<Booking>(`/bookings/${id}/status`, { status }, { auth: true }),

  confirmPresence: (id: string) => apiClient.post<Booking>(`/bookings/${id}/confirm-presence`, undefined, { auth: true }),

  /** Free start times of the service on that day. */
  getSlots: (serviceId: string, day: Date, staffId?: string | null) =>
    apiClient.get<AvailableSlots>('/availabilities/slots', {
      query: { serviceId, date: toDateParam(day), staffId: staffId ?? undefined },
    }),

  createSlotAlert: (payload: CreateSlotAlertPayload) =>
    apiClient.post<SlotAlert>('/me/slot-alerts', payload, { auth: true }),

  listSlotAlerts: () => apiClient.get<SlotAlert[]>('/me/slot-alerts', { auth: true }),

  updateSlotAlert: (id: string, payload: { isActive?: boolean; dateFrom?: string; dateTo?: string }) =>
    apiClient.patch<SlotAlert>(`/me/slot-alerts/${id}`, payload, { auth: true }),

  deleteSlotAlert: (id: string) => apiClient.delete<void>(`/me/slot-alerts/${id}`, { auth: true }),
};

/** Joins each booking with its service, shop, category, rating and professional. */
export async function toAppointments(bookings: Booking[]): Promise<Appointment[]> {
  const results = await Promise.all(
    bookings.map(async (booking) => {
      try {
        const [offer, staff] = await Promise.all([getOffer(booking.serviceId), getStaffMember(booking.staffId)]);
        return { booking, offer, staff };
      } catch {
        // Service or shop removed since: the booking can't be shown.
        return null;
      }
    }),
  );
  return results.filter((a): a is Appointment => a !== null);
}

export async function listMyAppointments(query?: BookingListQuery): Promise<Appointment[]> {
  const { data } = await bookingService.listMine(query);
  return toAppointments(data);
}

/** Pending or accepted, and still to come. */
export function isUpcoming({ booking }: Appointment | { booking: Booking }): boolean {
  return (
    new Date(booking.startAt).getTime() > Date.now() && (booking.status === 'PENDING' || booking.status === 'ACCEPTED')
  );
}
