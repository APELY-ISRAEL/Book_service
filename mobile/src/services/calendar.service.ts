import { createEventInCalendarAsync } from 'expo-calendar/legacy';

import type { Appointment } from '@/types/booking';

/**
 * Opens the phone's own « new event » screen, pre-filled with the booking:
 * the user confirms there, so no calendar permission is needed.
 * Resolves to true when the OS reports the event as saved (iOS only;
 * Android doesn't tell).
 */
export async function addToCalendar({ booking, offer, staff }: Appointment): Promise<boolean> {
  const { service, shop } = offer;
  const result = await createEventInCalendarAsync({
    title: `${service.name} · ${shop.name}`,
    startDate: new Date(booking.startAt),
    endDate: new Date(booking.endAt),
    location: `${shop.address}, ${shop.postalCode} ${shop.ville}`,
    notes: staff ? `Avec ${staff.name}` : 'Réservé avec Sérénité RDV',
    alarms: [{ relativeOffset: -60 }],
  });
  return result.action === 'saved';
}
