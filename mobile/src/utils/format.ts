const DAYS_SHORT = ['DIM', 'LUN', 'MAR', 'MER', 'JEU', 'VEN', 'SAM'];
const DAYS = ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'];
const MONTHS = ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'];
const MONTHS_SHORT = ['JANV', 'FÉVR', 'MARS', 'AVR', 'MAI', 'JUIN', 'JUIL', 'AOÛT', 'SEPT', 'OCT', 'NOV', 'DÉC'];

/** `0` → `Gratuit`, `35` → `35 €`, `12.5` → `12,50 €` */
export function formatPrice(price: number): string {
  if (price === 0) return 'Gratuit';
  const amount = Number.isInteger(price) ? String(price) : price.toFixed(2).replace('.', ',');
  return `${amount} €`;
}

/** `45` → `45 min`, `60` → `1h`, `90` → `1h30` */
export function formatDuration(minutes: number): string {
  if (minutes < 60) return `${minutes} min`;
  const rest = minutes % 60;
  return `${Math.floor(minutes / 60)}h${rest ? String(rest).padStart(2, '0') : ''}`;
}

/** `14h00` */
export function formatTime(date: Date): string {
  return `${date.getHours()}h${String(date.getMinutes()).padStart(2, '0')}`;
}

export function formatDayShort(date: Date): string {
  return DAYS_SHORT[date.getDay()];
}

export function formatMonthShort(date: Date): string {
  return MONTHS_SHORT[date.getMonth()];
}

/** `Octobre 2025` */
export function formatMonthYear(date: Date): string {
  return `${MONTHS[date.getMonth()]} ${date.getFullYear()}`;
}

/** `Mardi 13 Octobre` */
export function formatLongDate(date: Date): string {
  return `${DAYS[date.getDay()]} ${date.getDate()} ${MONTHS[date.getMonth()]}`;
}

/** `Il y a 5 min`, `Il y a 2 h`, `Hier`, `Il y a 3 jours` */
export function formatRelative(date: Date, now = new Date()): string {
  const minutes = Math.round((now.getTime() - date.getTime()) / 60_000);
  if (minutes < 1) return "À l'instant";
  if (minutes < 60) return `Il y a ${minutes} min`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `Il y a ${hours} h`;
  const days = Math.round(hours / 24);
  return days === 1 ? 'Hier' : `Il y a ${days} jours`;
}

export function isSameDay(a: Date, b: Date): boolean {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}

export function addDays(date: Date, days: number): Date {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

/** `450` → `450 m`, `1200` → `1,2 km` */
export function formatDistance(meters: number): string {
  if (meters < 1000) return `${meters} m`;
  return `${(meters / 1000).toFixed(1).replace('.', ',')} km`;
}

/** `aujourd'hui`, `demain`, or `mardi 14` */
export function formatSlotDay(date: Date, now = new Date()): string {
  if (isSameDay(date, now)) return "aujourd'hui";
  if (isSameDay(date, addDays(now, 1))) return 'demain';
  return `${DAYS[date.getDay()].toLowerCase()} ${date.getDate()}`;
}

/** Local calendar day as the API expects it: `2025-10-13` */
export function toDateParam(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}
