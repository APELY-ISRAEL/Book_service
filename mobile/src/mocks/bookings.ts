// ─────────────────────────────────────────────────────────────────────────────
// DONNÉES D'EXEMPLE — en attendant l'intégration de l'API.
// Même forme que les réponses de l'API (voir src/types). À supprimer une fois les
// appels branchés dans les écrans src/app/client/* (blocs marqués « API »).
// ─────────────────────────────────────────────────────────────────────────────

import type { Appointment, BookingStatus, TimeSlot } from '@/types/booking';
import { addDays } from '@/utils/format';

import { findOffer } from './catalog';

function at(daysFromToday: number, hours: number, minutes = 0): Date {
  const date = addDays(new Date(), daysFromToday);
  date.setHours(hours, minutes, 0, 0);
  return date;
}

function appointment(id: string, serviceId: string, start: Date, status: BookingStatus): Appointment {
  const offer = findOffer(serviceId)!;
  return {
    staff: offer.staff[0] ?? null,
    booking: {
      id,
      serviceId,
      startAt: start.toISOString(),
      endAt: new Date(start.getTime() + offer.service.durationMinutes * 60_000).toISOString(),
      priceAtBooking: offer.service.price,
      status,
      comment: null,
    },
    offer,
  };
}

export const APPOINTMENTS: Appointment[] = [
  appointment('bk-1', 'svc-cut', at(1, 11, 45), 'ACCEPTED'),
  appointment('bk-2', 'svc-box', at(3, 14), 'PENDING'),
  appointment('bk-3', 'svc-coach', at(-6, 9), 'COMPLETED'),
  appointment('bk-4', 'svc-massage', at(-12, 17, 30), 'CANCELLED'),
  appointment('bk-5', 'svc-cut', at(-30, 10, 15), 'COMPLETED'),
];

/** Every slot of the service on that day (none in the past), the taken ones flagged `isFull`. */
export function getSlots(serviceId: string, day: Date): TimeSlot[] {
  const offer = findOffer(serviceId);
  if (!offer || day.getDay() === 0) return [];

  const duration = offer.service.durationMinutes;
  const slots: TimeSlot[] = [];
  const now = Date.now();
  for (let minutes = 9 * 60; minutes + duration <= 18 * 60; minutes += Math.max(duration, 45)) {
    const start = new Date(day);
    start.setHours(Math.floor(minutes / 60), minutes % 60, 0, 0);
    // Some slots are already booked: varies with the day so the screen is not always the same.
    const isFull = (minutes / 15 + day.getDate()) % 4 === 0;
    if (start.getTime() > now) {
      slots.push({ startAt: start.toISOString(), endAt: new Date(start.getTime() + duration * 60_000).toISOString(), isFull });
    }
  }
  return slots;
}

export function getFreeSlots(serviceId: string, day: Date): TimeSlot[] {
  return getSlots(serviceId, day).filter((slot) => !slot.isFull);
}

/** First free slot in the next 7 days, for the « Dispo … » badge. */
export function getNextFreeSlot(serviceId: string): TimeSlot | undefined {
  for (let i = 0; i < 7; i++) {
    const slot = getFreeSlots(serviceId, addDays(new Date(), i))[0];
    if (slot) return slot;
  }
  return undefined;
}

/** Not cancelled and still to come, soonest first. */
export function getUpcomingAppointments(): Appointment[] {
  return APPOINTMENTS.filter(
    (a) => new Date(a.booking.startAt).getTime() > Date.now() && a.booking.status !== 'CANCELLED',
  ).sort((a, b) => a.booking.startAt.localeCompare(b.booking.startAt));
}

/** Last completed appointment, offered again by « Réservation rapide ». */
export const LAST_COMPLETED = APPOINTMENTS.filter((a) => a.booking.status === 'COMPLETED').sort((a, b) =>
  b.booking.startAt.localeCompare(a.booking.startAt),
)[0];
