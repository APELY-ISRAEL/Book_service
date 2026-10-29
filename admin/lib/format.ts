const euro = new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR", maximumFractionDigits: 0 });
const shortDate = new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "short", year: "numeric" });

/** 12480 → "12 480 €" */
export function formatEuro(value: number) {
  return euro.format(value);
}

/** ISO date → "21 oct. 2026" */
export function formatDate(iso: string) {
  return shortDate.format(new Date(iso));
}

/** 45 → "45 min", 90 → "1 h 30" */
export function formatDuration(minutes: number) {
  if (minutes < 60) return `${minutes} min`;
  const rest = minutes % 60;
  return rest ? `${Math.floor(minutes / 60)} h ${rest}` : `${minutes / 60} h`;
}

/** "Sophie Martin" → "SM" */
export function initials(name: string) {
  return name
    .split(" ")
    .map((part) => part.charAt(0))
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

/** French labels of `BookingStatus`. */
export const BOOKING_STATUS_LABELS = {
  PENDING: "À confirmer",
  ACCEPTED: "Confirmé",
  REJECTED: "Refusé",
  CANCELLED: "Annulé",
  COMPLETED: "Terminé",
} as const;
