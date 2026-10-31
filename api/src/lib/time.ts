import type { DayOfWeek } from '../entities/index.js';

// ── Shop-local time ──
// Availabilities are stored as local wall-clock times ("09:00") without a
// timezone, while bookings are UTC timestamps. All shops are assumed to be in
// SHOP_TIMEZONE (default Europe/Paris, matching the default country "France").

export const SHOP_TIMEZONE = process.env.SHOP_TIMEZONE || 'Europe/Paris';

const DAYS: DayOfWeek[] = ['SUNDAY', 'MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'];

const formatterCache = new Map<string, Intl.DateTimeFormat>();

function partsIn(at: Date, timeZone: string) {
  let formatter = formatterCache.get(timeZone);
  if (!formatter) {
    formatter = new Intl.DateTimeFormat('en-US', {
      timeZone,
      hourCycle: 'h23',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
    formatterCache.set(timeZone, formatter);
  }
  const parts = formatter.formatToParts(at);
  const get = (type: Intl.DateTimeFormatPartTypes) => Number(parts.find((part) => part.type === type)?.value ?? 0);
  return { year: get('year'), month: get('month'), day: get('day'), hour: get('hour'), minute: get('minute'), second: get('second') };
}

/** Offset (ms) of `timeZone` from UTC at instant `at`. */
function offsetMs(at: Date, timeZone: string): number {
  const p = partsIn(at, timeZone);
  const asUtc = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second);
  return asUtc - Math.floor(at.getTime() / 1000) * 1000;
}

/** "HH:MM[:SS]" → minutes since midnight. */
export function toMinutes(time: string): number {
  const [hours = 0, minutes = 0] = time.split(':').map(Number);
  return hours * 60 + minutes;
}

/** Local `date` (YYYY-MM-DD) + minutes since midnight in `timeZone` → UTC instant. */
export function localToUtc(date: string, minutes: number, timeZone = SHOP_TIMEZONE): Date {
  const [year = 0, month = 1, day = 1] = date.split('-').map(Number);
  const wallClock = Date.UTC(year, month - 1, day, 0, minutes);
  const firstGuess = wallClock - offsetMs(new Date(wallClock), timeZone);
  // Re-check once in case the guess crossed a DST change.
  return new Date(wallClock - offsetMs(new Date(firstGuess), timeZone));
}

/** Local calendar date (YYYY-MM-DD) of an instant in `timeZone`. */
export function localDateOf(at: Date, timeZone = SHOP_TIMEZONE): string {
  const p = partsIn(at, timeZone);
  return `${p.year}-${String(p.month).padStart(2, '0')}-${String(p.day).padStart(2, '0')}`;
}

/** Local minutes since midnight of an instant in `timeZone`. */
export function localMinutesOf(at: Date, timeZone = SHOP_TIMEZONE): number {
  const p = partsIn(at, timeZone);
  return p.hour * 60 + p.minute;
}

const frenchFormatter = new Intl.DateTimeFormat('fr-FR', {
  timeZone: SHOP_TIMEZONE,
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  hour: '2-digit',
  minute: '2-digit',
});

/** Shop-local date and time for user-facing text: "lundi 2 novembre à 09:30". */
export function formatLocalDateTime(at: Date): string {
  return frenchFormatter.format(at);
}

/** Day of week of a calendar date (YYYY-MM-DD). */
export function dayOfWeekOf(date: string): DayOfWeek {
  const [year = 0, month = 1, day = 1] = date.split('-').map(Number);
  return DAYS[new Date(Date.UTC(year, month - 1, day)).getUTCDay()] ?? 'MONDAY';
}
