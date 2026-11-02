"use client";

import { useCallback, useEffect, useState } from "react";
import { api, ApiError, errorMessage, type RequestOptions } from "./api";

/** The value, once it has stopped changing: a search field calls the API after the last key. */
export function useDebounced<T>(value: T, delayMs = 300) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delayMs);
    return () => clearTimeout(timer);
  }, [value, delayMs]);
  return debounced;
}

/** Loads a GET route, and again whenever `path` changes (another shop selected). `client`: `api` or `adminApi`. */
export function useApi<T>(path: string, query?: Record<string, string>, client: (path: string, options: RequestOptions) => Promise<T> = api) {
  const [loaded, setLoaded] = useState<{ key: string; data: T } | null>(null);
  const [failed, setFailed] = useState<{ key: string; message: string; status?: number } | null>(null);
  const [version, setVersion] = useState(0);
  const queryKey = JSON.stringify(query ?? {});
  const key = `${path} ${queryKey}`;

  useEffect(() => {
    let stale = false;
    client(path, { query: JSON.parse(queryKey) })
      .then((data) => {
        if (stale) return;
        setLoaded({ key, data });
        setFailed(null);
      })
      .catch((error) => {
        if (!stale) setFailed({ key, message: errorMessage(error), status: error instanceof ApiError ? error.status : undefined });
      });
    return () => {
      stale = true;
    };
  }, [path, queryKey, key, version, client]);

  const reload = useCallback(() => setVersion((current) => current + 1), []);

  // Never show the data of the previous shop.
  return {
    data: loaded?.key === key ? loaded.data : undefined,
    error: failed?.key === key ? failed.message : "",
    errorStatus: failed?.key === key ? failed.status : undefined,
    reload,
  };
}
