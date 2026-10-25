// ─────────────────────────────────────────────────────────────────────────────
// INTÉGRATION API DÉSACTIVÉE — en attente des tests de l'API.
// Pour réactiver : décommenter ce fichier, puis les blocs marqués « API » dans
// src/app/_layout.tsx, src/app/client/_layout.tsx, src/app/client/(tabs)/* et src/app/auth/*.
// ─────────────────────────────────────────────────────────────────────────────

export {};

// /** Error thrown by the API client for any non-2xx response or network failure. */
// export class ApiError extends Error {
//   constructor(
//     message: string,
//     /** HTTP status, 0 when the server could not be reached. */
//     public readonly status: number,
//     /** Per-field messages from the API's 400 validation responses. */
//     public readonly details: { path: string; message: string }[] = [],
//   ) {
//     super(message);
//     this.name = 'ApiError';
//   }
//
//   get isNetworkError() {
//     return this.status === 0;
//   }
// }
