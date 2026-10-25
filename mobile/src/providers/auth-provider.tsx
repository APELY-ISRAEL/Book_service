// ─────────────────────────────────────────────────────────────────────────────
// INTÉGRATION API DÉSACTIVÉE — en attente des tests de l'API.
// Pour réactiver : décommenter ce fichier, puis les blocs marqués « API » dans
// src/app/_layout.tsx, src/app/client/_layout.tsx, src/app/client/(tabs)/* et src/app/auth/*.
// ─────────────────────────────────────────────────────────────────────────────

export {};

// import { createContext, useCallback, useEffect, useMemo, useState, type PropsWithChildren } from 'react';
//
// import { authService } from '@/services/auth.service';
// import { sessionStore } from '@/services/session-store';
// import type { AuthSession, LoginPayload, UserProfile } from '@/types/auth';
//
// export interface AuthContextValue {
//   user: UserProfile | null;
//   accessToken: string | null;
//   isAuthenticated: boolean;
//   /** True while the stored session is being read at startup. */
//   isRestoring: boolean;
//   /** `remember: false` keeps the session in memory only (lost on app restart). */
//   signIn: (payload: LoginPayload, options?: { remember?: boolean }) => Promise<AuthSession>;
//   signOut: () => Promise<void>;
// }
//
// export const AuthContext = createContext<AuthContextValue | null>(null);
//
// export function AuthProvider({ children }: PropsWithChildren) {
//   const [session, setSession] = useState<AuthSession | null>(null);
//   const [isRestoring, setIsRestoring] = useState(true);
//
//   useEffect(() => {
//     sessionStore
//       .load()
//       .then(setSession)
//       .finally(() => setIsRestoring(false));
//   }, []);
//
//   const signIn = useCallback(async (payload: LoginPayload, { remember = true } = {}) => {
//     const next = await authService.login(payload);
//     if (remember) await sessionStore.save(next);
//     else await sessionStore.clear();
//     setSession(next);
//     return next;
//   }, []);
//
//   const signOut = useCallback(async () => {
//     const refreshToken = session?.refreshToken;
//     setSession(null);
//     await sessionStore.clear();
//     // Best effort: the local session is gone even if the server is unreachable.
//     if (refreshToken) await authService.logout(refreshToken).catch(() => undefined);
//   }, [session?.refreshToken]);
//
//   const value = useMemo<AuthContextValue>(
//     () => ({
//       user: session?.user ?? null,
//       accessToken: session?.accessToken ?? null,
//       isAuthenticated: session !== null,
//       isRestoring,
//       signIn,
//       signOut,
//     }),
//     [session, isRestoring, signIn, signOut],
//   );
//
//   return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
// }
