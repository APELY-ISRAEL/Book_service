// ─────────────────────────────────────────────────────────────────────────────
// DONNÉES D'EXEMPLE — console admin, en attendant l'intégration de l'API.
// Même forme que les réponses de l'API (voir types/admin.ts).
// ─────────────────────────────────────────────────────────────────────────────
import type { Admin, AppNotification, PlatformBooking, PlatformShop, PlatformUser } from "@/types/admin";

/** Signed-in admin. Change `role` to "admin" to preview the console as a simple admin. */
export const CURRENT_ADMIN: Admin = {
  id: "adm-1",
  email: "admin@serenite-rdv.fr",
  phoneNumber: "+33612345678",
  firstName: "Admin",
  lastName: "Plateforme",
  role: "super_admin",
  isActive: true,
  createdAt: "2026-01-12T09:00:00.000Z",
};

export const TODAY = "2026-10-29";

// ── Vue d'ensemble ──

export const KPIS = [
  { label: "Revenu mensuel récurrent", value: "12 480 €", delta: "+6,2 % vs septembre" },
  { label: "Établissements actifs", value: "243", delta: "+14 ce mois-ci" },
  { label: "Réservations · 30 jours", value: "18 940", delta: "+11 % vs 30 jours précédents" },
  { label: "Utilisateurs inscrits", value: "9 312", delta: "+412 cette semaine" },
];

export const MRR = [
  { month: "mai", mrr: 7800 },
  { month: "juin", mrr: 8700 },
  { month: "juil.", mrr: 9600 },
  { month: "août", mrr: 10500 },
  { month: "sept.", mrr: 11750 },
  { month: "oct.", mrr: 12480 },
];

export const WATCH = [
  { title: "1 paiement échoué", description: "Studio Lumière (Bordeaux) · nouvelle tentative dans 3 jours" },
  { title: "1 essai se termine demain", description: "Espace Focus (Lille) · aucun moyen de paiement" },
  { title: "1 signalement en attente", description: "Avis contesté · Barber Club Marais (Paris 3e)" },
];

export const ACTIVITY = [
  { when: "Il y a 12 min", text: "Établissement « Salon Éclat » suspendu · impayés répétés" },
  { when: "Il y a 38 min", text: "Nouvelle inscription : « Coach Maya » · essai de 14 jours" },
  { when: "Il y a 1 h", text: "Paiement échoué : « Studio Lumière » · relance programmée" },
  { when: "Hier 18:02", text: "Changement de plan : « Move & Breathe » · Essentiel → Pro" },
];

// ── Listes ──

export const SHOPS: PlatformShop[] = [
  { id: "sh-01", name: "Atelier Coiffure & Barbier", ville: "Paris 6e", category: "Coiffure & beauté", ownerName: "Julien Moreau", plan: "Pro", status: "active", bookingsLast30Days: 186 },
  { id: "sh-02", name: "Studio Lumière", ville: "Bordeaux", category: "Coiffure & beauté", ownerName: "Inès Robert", plan: "Pro", status: "active", bookingsLast30Days: 142 },
  { id: "sh-03", name: "Espace Focus", ville: "Lille", category: "Espaces d'étude", ownerName: "Thomas Petit", plan: "Essentiel", status: "pending", bookingsLast30Days: 23 },
  { id: "sh-04", name: "Barber Club Marais", ville: "Paris 3e", category: "Coiffure & beauté", ownerName: "Hugo Garnier", plan: "Réseau", status: "active", bookingsLast30Days: 412 },
  { id: "sh-05", name: "Coach Maya", ville: "Lyon", category: "Coaching & sport", ownerName: "Maya Diallo", plan: "Essentiel", status: "pending", bookingsLast30Days: 6 },
  { id: "sh-06", name: "Move & Breathe", ville: "Nantes", category: "Coaching & sport", ownerName: "Claire Lefèvre", plan: "Pro", status: "active", bookingsLast30Days: 97 },
  { id: "sh-07", name: "Salon Éclat", ville: "Marseille", category: "Coiffure & beauté", ownerName: "Nadia Haddad", plan: "Pro", status: "suspended", bookingsLast30Days: 0 },
];

export const BOOKINGS: PlatformBooking[] = [
  { id: "b-01", clientName: "Sophie Martin", shopName: "Atelier Coiffure & Barbier", serviceName: "Coupe Homme & Soin Barbe", date: "2026-10-29", start: "11:45", price: 35, status: "ACCEPTED" },
  { id: "b-02", clientName: "Hugo T.", shopName: "Move & Breathe", serviceName: "Séance découverte", date: "2026-10-29", start: "18:00", price: 20, status: "PENDING" },
  { id: "b-03", clientName: "Awa K.", shopName: "Barber Club Marais", serviceName: "Taille de barbe", date: "2026-10-29", start: "09:30", price: 18, status: "COMPLETED" },
  { id: "b-04", clientName: "Maëlle R.", shopName: "Move & Breathe", serviceName: "Yoga doux", date: "2026-10-30", start: "08:00", price: 15, status: "PENDING" },
  { id: "b-05", clientName: "Nora S.", shopName: "Atelier Coiffure & Barbier", serviceName: "Séance de coaching", date: "2026-10-28", start: "15:30", price: 45, status: "CANCELLED" },
  { id: "b-06", clientName: "Yanis K.", shopName: "Studio Lumière", serviceName: "Couleur", date: "2026-10-31", start: "10:00", price: 65, status: "ACCEPTED" },
  { id: "b-07", clientName: "Lina H.", shopName: "Espace Focus", serviceName: "Salle de groupe · 2 h", date: "2026-11-03", start: "13:00", price: 24, status: "ACCEPTED" },
];

export const USERS: PlatformUser[] = [
  { id: "u-01", name: "Sophie Martin", email: "sophie.martin@exemple.fr", phone: "+33 6 12 34 56 78", isActive: true, createdAt: "2026-10-21T09:12:00.000Z" },
  { id: "u-02", name: "Julien Moreau", email: "julien@atelier-coiffure.fr", phone: "+33 6 23 45 67 89", isActive: true, createdAt: "2026-09-02T14:30:00.000Z" },
  { id: "u-03", name: "Maya Diallo", email: "maya@coach-maya.fr", phone: "+33 6 34 56 78 90", isActive: true, createdAt: "2026-10-28T18:02:00.000Z" },
  { id: "u-04", name: "Lucas Bernard", email: "lucas.bernard@exemple.fr", phone: null, isActive: true, createdAt: "2026-08-17T11:45:00.000Z" },
  { id: "u-05", name: "Thomas Petit", email: "thomas.petit@exemple.fr", phone: "+33 6 56 78 90 12", isActive: false, createdAt: "2026-05-11T16:55:00.000Z" },
  { id: "u-06", name: "Kofi Mensah", email: "kofi.mensah@exemple.tg", phone: "+228 90 12 34 56", isActive: true, createdAt: "2026-10-09T07:40:00.000Z" },
];

export const ADMINS: Admin[] = [
  CURRENT_ADMIN,
  { id: "adm-2", email: "camille.durand@serenite-rdv.fr", phoneNumber: null, firstName: "Camille", lastName: "Durand", role: "admin", isActive: true, createdAt: "2026-03-04T10:30:00.000Z" },
  { id: "adm-3", email: "yanis.belkacem@serenite-rdv.fr", phoneNumber: null, firstName: "Yanis", lastName: "Belkacem", role: "admin", isActive: true, createdAt: "2026-06-21T14:05:00.000Z" },
  { id: "adm-4", email: "lea.martin@serenite-rdv.fr", phoneNumber: null, firstName: "Léa", lastName: "Martin", role: "admin", isActive: false, createdAt: "2026-02-15T08:45:00.000Z" },
];

export const NOTIFICATIONS: AppNotification[] = [
  { id: "n1", title: "Nouvel établissement", description: "« Coach Maya » vient de s'inscrire (essai de 14 jours).", when: "Il y a 38 min", read: false, href: "/etablissements" },
  { id: "n2", title: "Paiement échoué", description: "Studio Lumière · nouvelle tentative dans 3 jours.", when: "Il y a 1 h", read: false, href: "/etablissements" },
  { id: "n3", title: "Signalement", description: "Avis contesté sur Barber Club Marais.", when: "Hier", read: false },
  { id: "n4", title: "Administrateur ajouté", description: "Yanis Belkacem a activé son compte.", when: "Lundi", read: true, href: "/admins" },
];

// ── Paramètres ──

export const ADMIN_SESSIONS = [
  { id: "s1", device: "Chrome · Windows", place: "Paris, France", when: "Session actuelle", current: true },
  { id: "s2", device: "Safari · iPhone", place: "Paris, France", when: "Il y a 2 jours", current: false },
  { id: "s3", device: "Firefox · Ubuntu", place: "Lomé, Togo", when: "Il y a 6 jours", current: false },
];

export const PLATFORM_SETTINGS = {
  name: "Sérénité RDV",
  supportEmail: "support@serenite-rdv.fr",
  timezone: "Europe/Paris",
  language: "fr",
  maintenance: false,
};
