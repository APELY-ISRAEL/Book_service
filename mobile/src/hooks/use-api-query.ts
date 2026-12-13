import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';

import { getErrorMessage } from '@/utils/api-error-message';

interface ApiQueryOptions {
  /** Reloads each time the screen comes back into view (tabs, back navigation). */
  reloadOnFocus?: boolean;
  /** Skips the call, e.g. while a param is missing. */
  enabled?: boolean;
}

export interface ApiQuery<T> {
  data: T | undefined;
  /** User-facing message of the last failure. */
  error: string | null;
  /** True during the first load only: later reloads keep the shown data. */
  loading: boolean;
  reload: () => Promise<void>;
  /** Local update after a mutation (optimistic UI). */
  setData: (update: T | ((current: T | undefined) => T)) => void;
}

/**
 * Loads data from the API for a screen, with loading and error states.
 * `deps`: values the call depends on (ids, filters); a change reloads from scratch.
 */
export function useApiQuery<T>(
  load: () => Promise<T>,
  deps: unknown[],
  { reloadOnFocus = false, enabled = true }: ApiQueryOptions = {},
): ApiQuery<T> {
  const [data, setDataState] = useState<T | undefined>(undefined);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(enabled);

  // New params: forget the previous result right away (same pattern as the screens).
  const key = `${enabled}:${JSON.stringify(deps)}`;
  const [shownKey, setShownKey] = useState(key);
  if (shownKey !== key) {
    setShownKey(key);
    setDataState(undefined);
    setError(null);
    setLoading(enabled);
  }

  // Always call the latest `load` (it closes over the current params).
  const loadRef = useRef(load);
  useEffect(() => {
    loadRef.current = load;
  });

  // Only the latest call may update the state (params can change mid-flight).
  const callId = useRef(0);

  const reload = useCallback(async () => {
    if (!enabled) return;
    const id = ++callId.current;
    try {
      const result = await loadRef.current();
      if (id !== callId.current) return;
      setDataState(result);
      setError(null);
    } catch (err) {
      if (id === callId.current) setError(getErrorMessage(err));
    } finally {
      if (id === callId.current) setLoading(false);
    }
  }, [enabled]);

  useEffect(() => {
    reload();
  }, [reload, key]);

  const isFirstFocus = useRef(true);
  useFocusEffect(
    useCallback(() => {
      // The first focus is covered by the effect above.
      if (isFirstFocus.current) {
        isFirstFocus.current = false;
        return;
      }
      if (reloadOnFocus) reload();
    }, [reloadOnFocus, reload]),
  );

  const setData = useCallback((update: T | ((current: T | undefined) => T)) => {
    setDataState((current) => (typeof update === 'function' ? (update as (c: T | undefined) => T)(current) : update));
  }, []);

  return { data, error, loading, reload, setData };
}
