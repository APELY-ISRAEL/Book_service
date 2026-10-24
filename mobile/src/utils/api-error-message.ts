// ─────────────────────────────────────────────────────────────────────────────
// INTÉGRATION API DÉSACTIVÉE — en attente des tests de l'API.
// Pour réactiver : décommenter ce fichier, puis les blocs marqués « API » dans
// src/app/_layout.tsx, src/app/(tabs)/_layout.tsx, src/app/(tabs)/home.tsx et src/app/auth/*.
// ─────────────────────────────────────────────────────────────────────────────

export {};

// import { ApiError } from '@/lib/api/api-error';
//
// /** API messages (English) → text shown to the user. */
// const KNOWN_MESSAGES: Record<string, string> = {
//   'Invalid email or password': 'E-mail ou mot de passe incorrect.',
//   'Email already in use': 'Un compte existe déjà avec cette adresse e-mail.',
//   'Phone number already in use': 'Ce numéro de portable est déjà utilisé.',
//   'Invalid or expired code': 'Code invalide ou expiré.',
//   'Account already activated': 'Ce compte est déjà activé. Vous pouvez vous connecter.',
// };
//
// /** Prefix match for messages that carry extra text. */
// const KNOWN_PREFIXES: [string, string][] = [
//   ['Account not activated', "Votre compte n'est pas encore activé."],
//   ['Role ', "L'inscription est momentanément indisponible (rôles non configurés)."],
// ];
//
// export function getErrorMessage(error: unknown): string {
//   if (!(error instanceof ApiError)) return 'Une erreur inattendue est survenue.';
//   if (error.isNetworkError) return 'Impossible de joindre le serveur. Vérifiez votre connexion.';
//
//   const known = KNOWN_MESSAGES[error.message];
//   if (known) return known;
//
//   const prefixed = KNOWN_PREFIXES.find(([prefix]) => error.message.startsWith(prefix));
//   if (prefixed) return prefixed[1];
//
//   if (error.status === 429) return 'Trop de tentatives. Réessayez dans quelques minutes.';
//   if (error.status >= 500) return 'Le serveur rencontre un problème. Réessayez plus tard.';
//   return error.message;
// }
//
// /** 403 on login = valid credentials but the account still needs its OTP. */
// export function isAccountNotActivated(error: unknown): boolean {
//   return error instanceof ApiError && error.status === 403 && error.message.startsWith('Account not activated');
// }
