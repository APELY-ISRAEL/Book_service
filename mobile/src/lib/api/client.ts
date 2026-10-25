// ─────────────────────────────────────────────────────────────────────────────
// INTÉGRATION API DÉSACTIVÉE — en attente des tests de l'API.
// Pour réactiver : décommenter ce fichier, puis les blocs marqués « API » dans
// src/app/_layout.tsx, src/app/client/_layout.tsx, src/app/client/(tabs)/* et src/app/auth/*.
// ─────────────────────────────────────────────────────────────────────────────

export {};

// import { Env } from '@/config/env';
//
// import { ApiError } from './api-error';
//
// type HttpMethod = 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE';
//
// interface RequestOptions {
//   body?: unknown;
//   token?: string | null;
//   signal?: AbortSignal;
// }
//
// interface ErrorBody {
//   error?: string;
//   message?: string;
//   details?: { path: string; message: string }[];
// }
//
// const REQUEST_TIMEOUT_MS = 15_000;
//
// /** Every route requires the `api-version` query param. */
// function buildUrl(path: string) {
//   const separator = path.includes('?') ? '&' : '?';
//   return `${Env.apiUrl}${path}${separator}api-version=${Env.apiVersion}`;
// }
//
// async function request<T>(method: HttpMethod, path: string, { body, token, signal }: RequestOptions = {}): Promise<T> {
//   const controller = new AbortController();
//   const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
//   signal?.addEventListener('abort', () => controller.abort());
//
//   let response: Response;
//   try {
//     response = await fetch(buildUrl(path), {
//       method,
//       headers: {
//         Accept: 'application/json',
//         ...(body !== undefined && { 'Content-Type': 'application/json' }),
//         ...(token && { Authorization: `Bearer ${token}` }),
//       },
//       body: body !== undefined ? JSON.stringify(body) : undefined,
//       signal: controller.signal,
//     });
//   } catch {
//     throw new ApiError('Network request failed', 0);
//   } finally {
//     clearTimeout(timeout);
//   }
//
//   if (response.status === 204) return undefined as T;
//
//   const payload = await response.json().catch(() => null);
//   if (!response.ok) {
//     const err = (payload ?? {}) as ErrorBody;
//     throw new ApiError(err.message ?? err.error ?? response.statusText, response.status, err.details);
//   }
//   return payload as T;
// }
//
// export const apiClient = {
//   get: <T>(path: string, options?: RequestOptions) => request<T>('GET', path, options),
//   post: <T>(path: string, body?: unknown, options?: RequestOptions) => request<T>('POST', path, { ...options, body }),
//   patch: <T>(path: string, body?: unknown, options?: RequestOptions) => request<T>('PATCH', path, { ...options, body }),
//   delete: <T>(path: string, options?: RequestOptions) => request<T>('DELETE', path, options),
// };
