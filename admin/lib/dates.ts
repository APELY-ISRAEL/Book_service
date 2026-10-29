/** Helpers on plain "YYYY-MM-DD" and "HH:mm" strings, used by the agenda. */

export function parseDay(day: string) {
  const [year, month, date] = day.split("-").map(Number);
  return new Date(year, month - 1, date);
}

export function addDays(day: string, amount: number) {
  const date = parseDay(day);
  date.setDate(date.getDate() + amount);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

export function toMinutes(time: string) {
  const [hours, minutes] = time.split(":").map(Number);
  return hours * 60 + minutes;
}

const dayLabel = new Intl.DateTimeFormat("fr-FR", { weekday: "short", day: "numeric", month: "short" });

/** "Aujourd'hui", "Demain", "Hier" or "mer. 14 oct." */
export function formatDay(day: string, today: string) {
  if (day === today) return "Aujourd'hui";
  if (day === addDays(today, 1)) return "Demain";
  if (day === addDays(today, -1)) return "Hier";
  return dayLabel.format(parseDay(day));
}
