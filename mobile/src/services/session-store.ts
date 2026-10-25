// ─────────────────────────────────────────────────────────────────────────────
// INTÉGRATION API DÉSACTIVÉE — en attente des tests de l'API.
// Pour réactiver : décommenter ce fichier, puis les blocs marqués « API » dans
// src/app/_layout.tsx, src/app/client/_layout.tsx, src/app/client/(tabs)/* et src/app/auth/*.
// ─────────────────────────────────────────────────────────────────────────────

export {};

// import { secureStorage } from '@/lib/storage/secure-storage';
// import type { AuthSession } from '@/types/auth';
//
// const SESSION_KEY = 'auth.session';
//
// /** Persists the whole session (tokens + user) as one secure entry. */
// export const sessionStore = {
//   async load(): Promise<AuthSession | null> {
//     const raw = await secureStorage.get(SESSION_KEY);
//     if (!raw) return null;
//     try {
//       return JSON.parse(raw) as AuthSession;
//     } catch {
//       await secureStorage.remove(SESSION_KEY);
//       return null;
//     }
//   },
//
//   save: (session: AuthSession) => secureStorage.set(SESSION_KEY, JSON.stringify(session)),
//
//   clear: () => secureStorage.remove(SESSION_KEY),
// };
