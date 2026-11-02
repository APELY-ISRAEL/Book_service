import type { Admin } from "@/types/admin";

/** Client of the API. Owners and admins have separate accounts, so each space keeps its own session (24 h). */

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000";
const API_VERSION = "v1";
const SESSION_KEY = "owner-session";
const ADMIN_SESSION_KEY = "admin-session";

export interface SessionUser {
  id: string;
  firstName: string;
  lastName: string;
  email: string | null;
  role: "CLIENT" | "PROPRIETAIRE";
}

export interface Session {
  accessToken: string;
  refreshToken: string;
  user: SessionUser;
}

/** `AdminAuthResponse` on the API. */
export interface AdminSession {
  token: string;
  admin: Admin;
}

function readSession<T>(key: string): T | null {
  try {
    const stored = localStorage.getItem(key);
    return stored ? (JSON.parse(stored) as T) : null;
  } catch {
    return null;
  }
}

export function getSession() {
  return readSession<Session>(SESSION_KEY);
}

export function saveSession(session: Session) {
  localStorage.setItem(SESSION_KEY, JSON.stringify(session));
}

export function clearSession() {
  localStorage.removeItem(SESSION_KEY);
}

export function getAdminSession() {
  return readSession<AdminSession>(ADMIN_SESSION_KEY);
}

export function saveAdminSession(session: AdminSession) {
  localStorage.setItem(ADMIN_SESSION_KEY, JSON.stringify(session));
}

export function clearAdminSession() {
  localStorage.removeItem(ADMIN_SESSION_KEY);
}

/** Full reload: pages stay mounted in the background, and the next account must not see their state. */
export function leaveTo(path: string) {
  window.location.assign(path);
}

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
    /** Invalid fields of a 400. */
    public fields: string[] = [],
  ) {
    super(message);
  }
}

export interface RequestOptions {
  method?: "GET" | "POST" | "PATCH" | "PUT" | "DELETE";
  body?: unknown;
  query?: Record<string, string>;
  /** A 401 means a wrong password or code here, not an expired session. */
  checksCredentials?: boolean;
}

async function request<T>(path: string, options: RequestOptions, token: string | undefined, onExpired: () => void): Promise<T> {
  const { method = "GET", body, query, checksCredentials } = options;
  const params = new URLSearchParams({ "api-version": API_VERSION, ...query });

  const response = await fetch(`${API_URL}${path}?${params}`, {
    method,
    headers: {
      ...(body === undefined ? {} : { "Content-Type": "application/json" }),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });

  if (response.status === 204) return undefined as T;
  const data = await response.json().catch(() => null);
  if (response.ok) return data as T;

  // Session expired, or account deactivated: back to the login page.
  if (response.status === 401 && token && !checksCredentials) onExpired();
  const fields = (data?.details ?? []).map((detail: { path: string }) => detail.path);
  throw new ApiError(response.status, data?.error ?? "Request failed", fields);
}

/** Calls the API as the signed-in owner. */
export function api<T = void>(path: string, options: RequestOptions = {}): Promise<T> {
  return request<T>(path, options, getSession()?.accessToken, () => {
    clearSession();
    leaveTo("/connexion");
  });
}

/** Calls the API as the signed-in admin. */
export function adminApi<T = void>(path: string, options: RequestOptions = {}): Promise<T> {
  return request<T>(path, options, getAdminSession()?.token, () => {
    clearAdminSession();
    leaveTo("/login");
  });
}

/** French message of a failed call. `byStatus` gives the meaning of a status for this call. */
export function errorMessage(error: unknown, byStatus: Record<number, string> = {}) {
  if (!(error instanceof ApiError)) return "Impossible de joindre le serveur. Réessayez.";
  if (byStatus[error.status]) return byStatus[error.status];
  if (error.status === 400 && error.fields.length) return `Champ invalide : ${error.fields.join(", ")}.`;
  if (error.status === 403) return "Vous n'avez pas accès à cette action.";
  if (error.status === 404) return "Élément introuvable.";
  if (error.status === 409) return "Action refusée : elle entre en conflit avec les données existantes.";
  return "Une erreur est survenue. Réessayez.";
}
