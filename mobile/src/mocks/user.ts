// ─────────────────────────────────────────────────────────────────────────────
// DONNÉES D'EXEMPLE — en attendant l'intégration de l'API.
// Même forme que les réponses de l'API (voir src/types). À supprimer une fois les
// appels branchés dans les écrans src/app/client/* (blocs marqués « API »).
// ─────────────────────────────────────────────────────────────────────────────
/** Same shape as `UserProfile` (src/types/auth.ts), plus the proposed `city`. */
export const CURRENT_USER = {
  firstName: 'Sophie',
  lastName: 'Martin',
  email: 'sophie.martin@exemple.fr',
  phoneCountry: 'FR',
  phone: '6 12 34 56 78',
  city: 'Paris, Sorbonne',
};

export type CurrentUser = typeof CURRENT_USER;

/** Stands in for `PATCH /me`: the drawer and header read the updated values. */
export function updateCurrentUser(changes: Partial<CurrentUser>) {
  Object.assign(CURRENT_USER, changes);
}
