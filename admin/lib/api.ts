/** Client of the API for the owner space. The session lasts as long as its access token (24 h). */

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000";
const API_VERSION = "v1";
const SESSION_KEY = "owner-session";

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

export function getSession(): Session | null {
  try {
    const stored = localStorage.getItem(SESSION_KEY);
    return stored ? (JSON.parse(stored) as Session) : null;
  } catch {
    return null;
  }
}

export function saveSession(session: Session) {
  localStorage.setItem(SESSION_KEY, JSON.stringify(session));
}

export function clearSession() {
  localStorage.removeItem(SESSION_KEY);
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

interface RequestOptions {
  method?: "GET" | "POST" | "PATCH" | "PUT" | "DELETE";
  body?: unknown;
  query?: Record<string, string>;
}

export async function api<T = void>(path: string, { method = "GET", body, query }: RequestOptions = {}): Promise<T> {
  const params = new URLSearchParams({ "api-version": API_VERSION, ...query });
  const session = getSession();

  const response = await fetch(`${API_URL}${path}?${params}`, {
    method,
    headers: {
      ...(body === undefined ? {} : { "Content-Type": "application/json" }),
      ...(session ? { Authorization: `Bearer ${session.accessToken}` } : {}),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });

  if (response.status === 204) return undefined as T;
  const data = await response.json().catch(() => null);
  if (response.ok) return data as T;

  // Session expired: back to the login page.
  if (response.status === 401 && session) {
    clearSession();
    // Outside React here: no router, and a full reload drops the state of the expired session.
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    window.location.assign("/connexion");
  }
  const fields = (data?.details ?? []).map((detail: { path: string }) => detail.path);
  throw new ApiError(response.status, data?.error ?? "Request failed", fields);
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
