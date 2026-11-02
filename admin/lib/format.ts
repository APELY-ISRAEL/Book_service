const shortDate = new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "short", year: "numeric" });

/** 12480, "EUR" → "12 480 €". The currency comes from the settings of the shop. */
export function formatMoney(value: number, currency = "EUR") {
  try {
    return new Intl.NumberFormat("fr-FR", { style: "currency", currency, minimumFractionDigits: 0, maximumFractionDigits: 2 }).format(value);
  } catch {
    return `${value} ${currency}`;
  }
}

const relative = new Intl.RelativeTimeFormat("fr-FR", { numeric: "auto" });

/** ISO date → "il y a 12 minutes", "hier", then "21 oct. 2026". */
export function formatWhen(iso: string) {
  const minutes = Math.round((new Date(iso).getTime() - Date.now()) / 60_000);
  if (Math.abs(minutes) < 60) return relative.format(minutes, "minute");
  if (Math.abs(minutes) < 24 * 60) return relative.format(Math.round(minutes / 60), "hour");
  if (Math.abs(minutes) < 7 * 24 * 60) return relative.format(Math.round(minutes / (24 * 60)), "day");
  return formatDate(iso);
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

/** French labels of the actions in the audit log. */
export const AUDIT_ACTION_LABELS: Record<string, string> = {
  "shop.activate": "Établissement validé",
  "shop.suspend": "Établissement suspendu",
  "shop.set_pending": "Établissement remis en attente",
  "shop.verify": "Badge « vérifié » accordé",
  "shop.unverify": "Badge « vérifié » retiré",
  "settings.update": "Paramètres de la plateforme modifiés",
  "avis.keep": "Avis signalé conservé",
  "avis.remove": "Avis signalé retiré",
  "admin.invite": "Administrateur invité",
  "admin.update": "Administrateur modifié",
  "admin.delete": "Administrateur supprimé",
  "session.revoke": "Session d'un administrateur fermée",
  "user.activate": "Utilisateur réactivé",
  "user.deactivate": "Utilisateur désactivé",
  "user.delete": "Utilisateur supprimé",
  "category.create": "Catégorie créée",
  "category.update": "Catégorie modifiée",
  "category.delete": "Catégorie supprimée",
};

/** 4 → "★★★★☆" */
export function formatStars(rating: number) {
  return "★".repeat(rating) + "☆".repeat(5 - rating);
}
