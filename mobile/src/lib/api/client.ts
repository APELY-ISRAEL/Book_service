import { Env } from '@/config/env';

import { ApiError } from './api-error';

type HttpMethod = 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE';

type QueryValue = string | number | boolean | null | undefined;

interface RequestOptions {
  body?: unknown;
  /** Explicit token; ignored when `auth` is set. */
  token?: string | null;
  /** Sends the current session's access token and renews it once on an expired-token 401. */
  auth?: boolean;
  /** Query string params; `undefined`/`null` values are skipped. */
  query?: Record<string, QueryValue>;
  signal?: AbortSignal;
}

interface ErrorBody {
  error?: string;
  message?: string;
  details?: { path: string; message: string }[];
}

/** Hooks set by the AuthProvider so the services don't have to pass tokens around. */
interface SessionBridge {
  getAccessToken: () => string | null;
  /** Renews the session with the refresh token; resolves to the new access token, or null when it is over. */
  refreshSession: () => Promise<string | null>;
}

const REQUEST_TIMEOUT_MS = 15_000;

/** 401 messages of the auth guard: the token is the problem, not the request. */
const EXPIRED_TOKEN_MESSAGES = ['Invalid or expired token', 'Missing or invalid authorization header'];

let bridge: SessionBridge | null = null;
/** One refresh at a time: parallel 401s wait for the same renewal. */
let pendingRefresh: Promise<string | null> | null = null;

export function setSessionBridge(next: SessionBridge | null) {
  bridge = next;
}

/** Every route requires the `api-version` query param. */
function buildUrl(path: string, query?: Record<string, QueryValue>) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query ?? {})) {
    if (value !== undefined && value !== null) params.append(key, String(value));
  }
  params.append('api-version', Env.apiVersion);
  const separator = path.includes('?') ? '&' : '?';
  return `${Env.apiUrl}${path}${separator}${params.toString()}`;
}

async function send<T>(method: HttpMethod, path: string, options: RequestOptions, token: string | null): Promise<T> {
  const { body, query, signal } = options;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  signal?.addEventListener('abort', () => controller.abort());

  let response: Response;
  try {
    response = await fetch(buildUrl(path, query), {
      method,
      headers: {
        Accept: 'application/json',
        ...(body !== undefined && { 'Content-Type': 'application/json' }),
        ...(token && { Authorization: `Bearer ${token}` }),
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal: controller.signal,
    });
  } catch {
    throw new ApiError('Network request failed', 0);
  } finally {
    clearTimeout(timeout);
  }

  if (response.status === 204) return undefined as T;

  const payload = await response.json().catch(() => null);
  if (!response.ok) {
    const err = (payload ?? {}) as ErrorBody;
    throw new ApiError(err.message ?? err.error ?? response.statusText, response.status, err.details);
  }
  return payload as T;
}

function refreshOnce(): Promise<string | null> {
  if (!bridge) return Promise.resolve(null);
  pendingRefresh ??= bridge.refreshSession().finally(() => {
    pendingRefresh = null;
  });
  return pendingRefresh;
}

async function request<T>(method: HttpMethod, path: string, options: RequestOptions = {}): Promise<T> {
  if (!options.auth) return send<T>(method, path, options, options.token ?? null);

  try {
    return await send<T>(method, path, options, bridge?.getAccessToken() ?? null);
  } catch (error) {
    const expired = error instanceof ApiError && error.status === 401 && EXPIRED_TOKEN_MESSAGES.includes(error.message);
    if (!expired) throw error;

    const renewed = await refreshOnce();
    if (!renewed) throw error;
    return send<T>(method, path, options, renewed);
  }
}

type Options = Omit<RequestOptions, 'body'>;

export const apiClient = {
  get: <T>(path: string, options?: Options) => request<T>('GET', path, options),
  post: <T>(path: string, body?: unknown, options?: Options) => request<T>('POST', path, { ...options, body }),
  patch: <T>(path: string, body?: unknown, options?: Options) => request<T>('PATCH', path, { ...options, body }),
  put: <T>(path: string, body?: unknown, options?: Options) => request<T>('PUT', path, { ...options, body }),
  delete: <T>(path: string, options?: Options) => request<T>('DELETE', path, options),
};
