"use client";

import { useCallback, useEffect, useState } from "react";
import { api, errorMessage } from "./api";

/** Loads a GET route, and again whenever `path` changes (another shop selected). */
export function useApi<T>(path: string, query?: Record<string, string>) {
  const [loaded, setLoaded] = useState<{ key: string; data: T } | null>(null);
  const [failed, setFailed] = useState<{ key: string; message: string } | null>(null);
  const [version, setVersion] = useState(0);
  const queryKey = JSON.stringify(query ?? {});
  const key = `${path} ${queryKey}`;

  useEffect(() => {
    let stale = false;
    api<T>(path, { query: JSON.parse(queryKey) })
      .then((data) => {
        if (stale) return;
        setLoaded({ key, data });
        setFailed(null);
      })
      .catch((error) => {
        if (!stale) setFailed({ key, message: errorMessage(error) });
      });
    return () => {
      stale = true;
    };
  }, [path, queryKey, key, version]);

  const reload = useCallback(() => setVersion((current) => current + 1), []);

  // Never show the data of the previous shop.
  return {
    data: loaded?.key === key ? loaded.data : undefined,
    error: failed?.key === key ? failed.message : "",
    reload,
  };
}
