// ─────────────────────────────────────────────────────────────────────────────
// DONNÉES D'EXEMPLE — espace propriétaire, en attendant l'intégration de l'API.
// Reprennent les maquettes W1 à W10 (semaine du 12 octobre 2026).
// ─────────────────────────────────────────────────────────────────────────────
import type { AppNotification } from "@/types/admin";
import type { Appointment, CashEntry, Client, Closure, DayHours, Service, TeamMember } from "@/types/proprietaire";

export const OWNER = { firstName: "Julien", lastName: "Moreau", email: "julien@atelier-coiffure.fr", phone: "+33 6 23 45 67 89" };

export const SHOP = {
  name: "Atelier Coiffure & Barbier",
  category: "Coiffure & beauté",
  description: "Coupes, barbe et soins dans un atelier calme du 6e arrondissement.",
  address: "12 rue de Vaugirard",
  postalCode: "75006",
  ville: "Paris",
  pays: "France",
  phone: "+33 1 43 25 67 89",
  onlineBooking: true,
};

export const TODAY = "2026-10-13";
export const WEEK_START = "2026-10-12";

// ── Tableau de bord ──

export const KPIS = [
  { label: "Rendez-vous aujourd'hui", value: "7 / 8", delta: "88 % de remplissage" },
  { label: "Chiffre d'affaires du jour", value: "245 €", delta: "+18 % vs mardi dernier" },
  { label: "Nouveaux clients · 7 jours", value: "12", delta: "+3 vs semaine précédente" },
  { label: "Taux d'annulation · 7 jours", value: "4 %", delta: "−1 pt vs semaine précédente" },
];

export const REVENUE = [
  { day: "Mer 7", revenue: 198 },
  { day: "Jeu 8", revenue: 252 },
  { day: "Ven 9", revenue: 301 },
  { day: "Sam 10", revenue: 352 },
  { day: "Dim 11", revenue: 0 },
  { day: "Lun 12", revenue: 175 },
  { day: "Mar 13", revenue: 245 },
];

export const TODO = [
  { title: "Créneau de 10h30 toujours libre", description: "Aujourd'hui · 45 min" },
  { title: "Sophie Martin arrive à 11h45", description: "Pensez à signaler son arrivée" },
  { title: "4 rappels envoyés pour demain", description: "La veille à 18h00" },
];

// ── Équipe & services ──

export const TEAM: TeamMember[] = [
  { id: "julien", name: "Julien", email: "julien@atelier-coiffure.fr", role: "Propriétaire", color: "#0B8A78" },
  { id: "sarah", name: "Sarah", email: "sarah@atelier-coiffure.fr", role: "Professionnel", color: "#D97706" },
];

export const INVITATIONS = [{ email: "nadia.coiffure@exemple.fr", role: "Professionnel" }];

export const SERVICES: Service[] = [
  { id: "S1", name: "Coupe Homme & Soin Barbe", description: "Coupe, taille de la barbe et soin hydratant.", durationMinutes: 45, price: 35, memberIds: ["julien"], isActive: true },
  { id: "S2", name: "Coupe classique & Coiffage", description: "Coupe classique, shampoing et coiffage.", durationMinutes: 30, price: 28, memberIds: ["julien", "sarah"], isActive: true },
  { id: "S3", name: "Séance de coaching", description: "Séance individuelle d'accompagnement.", durationMinutes: 60, price: 45, memberIds: ["julien", "sarah"], isActive: true },
  { id: "S4", name: "Soin capillaire", description: "Soin nourrissant, avec massage du cuir chevelu.", durationMinutes: 30, price: 29, memberIds: ["sarah"], isActive: true },
];

// ── Agenda & horaires ──

export const APPOINTMENTS: Appointment[] = [
  { id: "a1", date: "2026-10-12", start: "09:30", serviceId: "S1", memberId: "julien", clientName: "Karim T.", status: "COMPLETED" },
  { id: "a2", date: "2026-10-12", start: "15:00", serviceId: "S2", memberId: "sarah", clientName: "Awa K.", status: "COMPLETED" },
  { id: "a3", date: "2026-10-13", start: "09:30", serviceId: "S2", memberId: "julien", clientName: "Marc D.", status: "COMPLETED" },
  { id: "a4", date: "2026-10-13", start: "11:00", serviceId: "S4", memberId: "sarah", clientName: "Inès P.", status: "ACCEPTED" },
  { id: "a5", date: "2026-10-13", start: "11:45", serviceId: "S1", memberId: "julien", clientName: "Sophie Martin", status: "ACCEPTED" },
  { id: "a6", date: "2026-10-13", start: "15:30", serviceId: "S3", memberId: "julien", clientName: "Lucas B.", status: "ACCEPTED" },
  { id: "a7", date: "2026-10-13", start: "16:45", serviceId: "S3", memberId: "sarah", clientName: "Hugo T.", status: "PENDING" },
  { id: "a8", date: "2026-10-14", start: "10:00", serviceId: "S2", memberId: "julien", clientName: "Léo G.", status: "PENDING" },
  { id: "a9", date: "2026-10-14", start: "15:15", serviceId: "S4", memberId: "sarah", clientName: "Maëlle R.", status: "ACCEPTED" },
  { id: "a10", date: "2026-10-15", start: "09:30", serviceId: "S2", memberId: "julien", clientName: "Julie P.", status: "ACCEPTED" },
  { id: "a11", date: "2026-10-16", start: "11:45", serviceId: "S4", memberId: "sarah", clientName: "Nora S.", status: "CANCELLED" },
  { id: "a12", date: "2026-10-17", start: "09:30", serviceId: "S1", memberId: "julien", clientName: "Kévin L.", status: "ACCEPTED" },
];

export const HOURS: DayHours[] = [
  { day: "MONDAY", open: true, start: "09:00", end: "19:00" },
  { day: "TUESDAY", open: true, start: "09:00", end: "19:00" },
  { day: "WEDNESDAY", open: true, start: "09:00", end: "19:00" },
  { day: "THURSDAY", open: true, start: "09:00", end: "19:00" },
  { day: "FRIDAY", open: true, start: "09:00", end: "19:00" },
  { day: "SATURDAY", open: true, start: "09:00", end: "17:00" },
  { day: "SUNDAY", open: false, start: "09:00", end: "19:00" },
];

export const CLOSURES: Closure[] = [{ id: "c1", from: "2026-12-24", to: "2026-12-26", reason: "Fêtes de fin d'année" }];

// ── Clients ──

export const CLIENTS: Client[] = [
  { id: "marc", name: "Marc D.", phone: "06 23 45 67 89", email: "marc.d@exemple.fr", visits: 12, lastVisit: "2026-10-13", note: "Toujours le mardi matin." },
  { id: "sophie", name: "Sophie Martin", phone: "06 12 34 56 78", email: "sophie.martin@exemple.fr", visits: 6, lastVisit: "2026-09-29", note: "Préfère les créneaux du matin." },
  { id: "karim", name: "Karim T.", phone: "06 56 78 90 12", email: "karim.t@exemple.fr", visits: 9, lastVisit: "2026-10-12", note: "Préfère Julien." },
  { id: "ines", name: "Inès P.", phone: "06 67 89 01 23", email: "ines.p@exemple.fr", visits: 7, lastVisit: "2026-09-21", note: "" },
  { id: "lucas", name: "Lucas B.", phone: "06 34 56 78 90", email: "lucas.b@exemple.fr", visits: 4, lastVisit: "2026-09-22", note: "" },
  { id: "hugo", name: "Hugo T.", phone: "06 78 90 12 34", email: "hugo.t@exemple.fr", visits: 0, lastVisit: null, note: "" },
  { id: "leo", name: "Léo G.", phone: "06 90 12 34 56", email: "leo.g@exemple.fr", visits: 0, lastVisit: null, note: "" },
];

// ── Notifications ──

export const NOTIFICATIONS: AppNotification[] = [
  { id: "n1", title: "Nouvelle réservation à confirmer", description: "Hugo T. · Séance de coaching · aujourd'hui 16h45", when: "Il y a 10 min", read: false, href: "/reservations" },
  { id: "n2", title: "Nouvelle réservation à confirmer", description: "Léo G. · Coupe classique · demain 10h00", when: "Il y a 2 h", read: false, href: "/reservations" },
  { id: "n3", title: "Rendez-vous annulé", description: "Nora S. a annulé son rendez-vous du 16 octobre.", when: "Hier", read: false, href: "/agenda" },
  { id: "n4", title: "Rappels envoyés", description: "4 rappels envoyés pour les rendez-vous de demain.", when: "Hier", read: true },
];

// ── Comptabilité ──

export const CASH_ENTRIES: CashEntry[] = [
  { id: "e1", date: "2026-10-13", time: "09:30", clientName: "Marc D.", serviceId: "S2", memberId: "julien", amount: 28, method: "card", source: "reservation" },
  { id: "e2", date: "2026-10-13", time: "10:05", clientName: "Client de passage", serviceId: "S2", memberId: "sarah", amount: 28, method: "cash", source: "walk-in" },
  { id: "e3", date: "2026-10-13", time: "10:40", clientName: "Ali B.", serviceId: "S1", memberId: "julien", amount: 35, method: "mobile", source: "walk-in" },
  { id: "e4", date: "2026-10-12", time: "09:30", clientName: "Karim T.", serviceId: "S1", memberId: "julien", amount: 35, method: "card", source: "reservation" },
  { id: "e5", date: "2026-10-12", time: "15:00", clientName: "Awa K.", serviceId: "S2", memberId: "sarah", amount: 28, method: "cash", source: "reservation" },
];

// ── Paramètres ──

export const OWNER_SETTINGS = {
  booking: { cancellation: "24h", minNotice: "2h", horizon: "60d", autoConfirm: true, payOnSite: true },
  reminders: { dayBefore: true, at: "18:00", sms: false },
  notifications: {
    newBooking: { app: true, email: true },
    cancellation: { app: true, email: true },
    reminderSent: { app: true, email: false },
    review: { app: true, email: false },
  },
  accounting: { currency: "EUR", methods: ["cash", "card", "mobile"], autoClose: false, closeAt: "20:00" },
};
