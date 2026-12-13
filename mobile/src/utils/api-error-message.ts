import { ApiError } from '@/lib/api/api-error';

/** API messages (English) → text shown to the user. */
const KNOWN_MESSAGES: Record<string, string> = {
  'Invalid email or password': 'E-mail ou mot de passe incorrect.',
  'Email already in use': 'Un compte existe déjà avec cette adresse e-mail.',
  'Phone number already in use': 'Ce numéro de portable est déjà utilisé.',
  'Invalid or expired code': 'Code invalide ou expiré.',
  'Account already activated': 'Ce compte est déjà activé. Vous pouvez vous connecter.',
  'Account deactivated': "Ce compte est désactivé. Contactez l'équipe Sérénité RDV.",
  // Account
  'Incorrect current password': 'Mot de passe actuel incorrect.',
  'Invalid or expired token': 'Votre session a expiré. Reconnectez-vous.',
  'Refresh token expired': 'Votre session a expiré. Reconnectez-vous.',
  'Account is not active': "Ce compte n'est pas actif.",
  // Bookings
  'This time slot is no longer available': "Ce créneau vient d'être réservé. Choisissez-en un autre.",
  'The shop is not open for this time slot': "L'établissement est fermé sur ce créneau.",
  'This shop is not taking bookings': "Cet établissement ne prend pas de réservations pour l'instant.",
  'Online booking is disabled for this shop': 'La réservation en ligne est désactivée pour cet établissement.',
  'Service is not available': "Cette prestation n'est plus disponible.",
  'You cannot book your own shop': 'Vous ne pouvez pas réserver dans votre propre établissement.',
  'This professional does not perform this service': "Ce professionnel ne réalise pas cette prestation.",
  'This professional is not available in this shop': "Ce professionnel n'est plus disponible.",
  'A booking cannot be cancelled once it has started': 'Un rendez-vous commencé ne peut plus être annulé.',
  'A booking cannot be moved once it has started': 'Un rendez-vous commencé ne peut plus être déplacé.',
  'This booking has already started': 'Ce rendez-vous a déjà commencé.',
  'Only a confirmed booking can be confirmed': 'Seul un rendez-vous accepté peut être confirmé.',
  'Booking not found': 'Rendez-vous introuvable.',
  'Resource already exists': 'Cet élément existe déjà.',
  // Reviews
  'You can only review a completed booking': 'Vous pourrez noter ce rendez-vous une fois terminé.',
  'This booking has already been reviewed': 'Vous avez déjà noté ce rendez-vous.',
};

/** Prefix match for messages that carry extra text. */
const KNOWN_PREFIXES: [string, string][] = [
  ['Account not activated', "Votre compte n'est pas encore activé."],
  ['Role ', "L'inscription est momentanément indisponible (rôles non configurés)."],
  ['Account still has shops or bookings', 'Votre compte a encore des rendez-vous : annulez-les avant de le supprimer.'],
  ['This action requires the', "Cette action n'est pas disponible pour votre type de compte."],
];

export function getErrorMessage(error: unknown): string {
  if (!(error instanceof ApiError)) return 'Une erreur inattendue est survenue.';
  if (error.isNetworkError) return 'Impossible de joindre le serveur. Vérifiez votre connexion.';

  const known = KNOWN_MESSAGES[error.message];
  if (known) return known;

  const prefixed = KNOWN_PREFIXES.find(([prefix]) => error.message.startsWith(prefix));
  if (prefixed) return prefixed[1];

  if (error.status === 404) return 'Élément introuvable. Il a peut-être été supprimé.';
  if (error.status === 429)return 'Trop de tentatives. Réessayez dans quelques minutes.';
  if (error.status >= 500) return 'Le serveur rencontre un problème. Réessayez plus tard.';
  return error.message;
}

/** 403 on login = valid credentials but the account still needs its OTP. */
export function isAccountNotActivated(error: unknown): boolean {
  return error instanceof ApiError && error.status === 403 && error.message.startsWith('Account not activated');
}
