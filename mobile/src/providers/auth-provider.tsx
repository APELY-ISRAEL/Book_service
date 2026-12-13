import { createContext, useCallback, useEffect, useMemo, useRef, useState, type PropsWithChildren } from 'react';

import { setSessionBridge } from '@/lib/api/client';
import { secureStorage } from '@/lib/storage/secure-storage';
import { authService } from '@/services/auth.service';
import { sessionStore } from '@/services/session-store';
import { userService } from '@/services/user.service';
import type { AuthSession, LoginPayload, UserProfile } from '@/types/auth';

/** Set once the user has created an account (or signed in) on this device. */
const ONBOARDED_KEY = 'onboarding.done';

export interface AuthContextValue {
  user: UserProfile | null;
  accessToken: string | null;
  isAuthenticated: boolean;
  /** True while the stored session is being read at startup. */
  isRestoring: boolean;
  /**
   * False until an account was created or used on this device: the welcome screen
   * is shown on launch until then, the login screen afterwards.
   */
  hasOnboarded: boolean;
  markOnboarded: () => Promise<void>;
  /** `remember: false` keeps the session in memory only (lost on app restart). */
  signIn: (payload: LoginPayload, options?: { remember?: boolean }) => Promise<AuthSession>;
  signOut: () => Promise<void>;
  /** Replaces the stored user after `PATCH /me`. */
  updateUser: (user: UserProfile) => Promise<void>;
  /** Reloads the user from `GET /me`. */
  refreshUser: () => Promise<void>;
  /**
   * Opens a new session with the same email: changing the password revokes every
   * session, the current one included.
   */
  reauthenticate: (password: string) => Promise<void>;
}

export const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: PropsWithChildren) {
  const [session, setSessionState] = useState<AuthSession | null>(null);
  const [hasOnboarded, setHasOnboarded] = useState(false);
  const [isRestoring, setIsRestoring] = useState(true);

  // The API client reads the session outside React renders.
  const sessionRef = useRef<AuthSession | null>(null);
  const rememberRef = useRef(true);

  /** Updates the state and, when remembered, the secure storage. */
  const setSession = useCallback(async (next: AuthSession | null) => {
    sessionRef.current = next;
    setSessionState(next);
    if (!next) await sessionStore.clear();
    else if (rememberRef.current) await sessionStore.save(next);
  }, []);

  useEffect(() => {
    Promise.all([sessionStore.load(), secureStorage.get(ONBOARDED_KEY)])
      .then(([stored, onboarded]) => {
        sessionRef.current = stored;
        setSessionState(stored);
        // A stored session means the user already has an account.
        setHasOnboarded(onboarded === '1' || stored !== null);
      })
      .catch(() => undefined)
      .finally(() => setIsRestoring(false));
  }, []);

  useEffect(() => {
    setSessionBridge({
      getAccessToken: () => sessionRef.current?.accessToken ?? null,
      refreshSession: async () => {
        const current = sessionRef.current;
        if (!current) return null;
        try {
          const next = await authService.refresh(current.refreshToken);
          await setSession(next);
          return next.accessToken;
        } catch {
          // Refresh token expired or revoked: back to the login screen.
          await setSession(null);
          return null;
        }
      },
    });
    return () => setSessionBridge(null);
  }, [setSession]);

  const markOnboarded = useCallback(async () => {
    setHasOnboarded(true);
    await secureStorage.set(ONBOARDED_KEY, '1').catch(() => undefined);
  }, []);

  const signIn = useCallback(
    async (payload: LoginPayload, { remember = true } = {}) => {
      const next = await authService.login(payload);
      rememberRef.current = remember;
      if (!remember) await sessionStore.clear();
      await setSession(next);
      await markOnboarded();
      return next;
    },
    [markOnboarded, setSession],
  );

  const signOut = useCallback(async () => {
    const refreshToken = sessionRef.current?.refreshToken;
    await setSession(null);
    // Best effort: the local session is gone even if the server is unreachable.
    if (refreshToken) await authService.logout(refreshToken).catch(() => undefined);
  }, [setSession]);

  const updateUser = useCallback(
    async (user: UserProfile) => {
      const current = sessionRef.current;
      if (current) await setSession({ ...current, user });
    },
    [setSession],
  );

  const refreshUser = useCallback(async () => {
    await updateUser(await userService.getMe());
  }, [updateUser]);

  const reauthenticate = useCallback(
    async (password: string) => {
      const email = sessionRef.current?.user.email;
      if (!email) throw new Error('No email on the current session');
      await setSession(await authService.login({ email, password }));
    },
    [setSession],
  );

  const value = useMemo<AuthContextValue>(
    () => ({
      user: session?.user ?? null,
      accessToken: session?.accessToken ?? null,
      isAuthenticated: session !== null,
      isRestoring,
      hasOnboarded,
      markOnboarded,
      signIn,
      signOut,
      updateUser,
      refreshUser,
      reauthenticate,
    }),
    [session, isRestoring, hasOnboarded, markOnboarded, signIn, signOut, updateUser, refreshUser, reauthenticate],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
