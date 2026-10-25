// ─────────────────────────────────────────────────────────────────────────────
// DONNÉES D'EXEMPLE — en attendant l'intégration de l'API.
// Même forme que les réponses de l'API (voir src/types). À supprimer une fois les
// appels branchés dans les écrans src/app/client/* (blocs marqués « API »).
// ─────────────────────────────────────────────────────────────────────────────

import type { AppNotification, NotificationPreference } from '@/types/notification';

const minutesAgo = (minutes: number) => new Date(Date.now() - minutes * 60_000).toISOString();

export const NOTIFICATIONS: AppNotification[] = [
  {
    id: 'notif-1',
    bookingId: 'bk-1',
    title: 'Rappel : votre rendez-vous est demain',
    message: 'Coupe Homme & Soin Barbe chez Atelier Coiffure & Barbier à 11h45. Pensez à arriver 5 minutes en avance.',
    isRead: false,
    createdAt: minutesAgo(5),
  },
  {
    id: 'notif-2',
    bookingId: 'bk-2',
    title: 'Demande de réservation envoyée',
    message: 'Bibliothèque Sainte-Barbe va confirmer votre créneau.',
    isRead: false,
    createdAt: minutesAgo(60 * 20),
  },
  {
    id: 'notif-3',
    bookingId: 'bk-1',
    title: 'Réservation confirmée',
    message: 'Atelier Coiffure & Barbier a accepté votre rendez-vous.',
    isRead: true,
    createdAt: minutesAgo(60 * 24 * 2),
  },
  {
    id: 'notif-4',
    bookingId: 'bk-4',
    title: 'Rendez-vous annulé',
    message: 'Votre massage relaxant a bien été annulé.',
    isRead: true,
    createdAt: minutesAgo(60 * 24 * 12),
  },
];

export const NOTIFICATION_PREFERENCES: NotificationPreference[] = [
  { channel: 'push', title: 'Notification la veille', description: 'Alerte avec boutons d’action rapide', enabled: true },
  { channel: 'sms', title: 'Rappel par SMS 2 h avant', description: 'Pour ne manquer aucun départ ou imprévu', enabled: true },
  { channel: 'email', title: 'E-mail récapitulatif', description: 'Confirmation d’horaire et reçu', enabled: true },
  { channel: 'waitlist', title: 'Créneaux libérés', description: 'Prévenu dès qu’un créneau se libère', enabled: false },
];
