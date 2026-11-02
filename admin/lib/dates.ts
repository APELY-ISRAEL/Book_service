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

/** Local date → "YYYY-MM-DD" */
export function toDay(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

/** Local "HH:mm" of an ISO date. */
export function toTime(iso: string) {
  const date = new Date(iso);
  return `${String(date.getHours()).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")}`;
}

/** Monday of the week of `day`. */
export function mondayOf(day: string) {
  return addDays(day, -((parseDay(day).getDay() + 6) % 7));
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
