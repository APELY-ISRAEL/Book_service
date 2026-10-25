// ─────────────────────────────────────────────────────────────────────────────
// INTÉGRATION API DÉSACTIVÉE — en attente des tests de l'API.
// Pour réactiver : décommenter ce fichier, puis les blocs marqués « API » dans
// src/app/_layout.tsx, src/app/client/_layout.tsx, src/app/client/(tabs)/* et src/app/auth/*.
// ─────────────────────────────────────────────────────────────────────────────

export {};

// import { apiClient } from '@/lib/api/client';
// import type {
//   AuthSession,
//   LoginPayload,
//   MessageResponse,
//   OtpPurpose,
//   ResetPasswordPayload,
//   SignupPayload,
//   UserProfile,
// } from '@/types/auth';
//
// /** Calls to the public `/auth/*` routes of the API. */
// export const authService = {
//   signup: (payload: SignupPayload) => apiClient.post<UserProfile>('/auth/signup', payload),
//
//   login: (payload: LoginPayload) => apiClient.post<AuthSession>('/auth/login', payload),
//
//   activateAccount: (email: string, code: string) =>
//     apiClient.post<{ user: UserProfile }>('/auth/activate-account', { email, code }),
//
//   resendOtp: (email: string, purpose: OtpPurpose) =>
//     apiClient.post<MessageResponse>('/auth/resend-otp', { email, purpose }),
//
//   forgotPassword: (email: string) => apiClient.post<MessageResponse>('/auth/forgot-password', { email }),
//
//   resetPassword: (payload: ResetPasswordPayload) =>
//     apiClient.post<MessageResponse>('/auth/reset-password', payload),
//
//   refresh: (refreshToken: string) => apiClient.post<AuthSession>('/auth/refresh', { refreshToken }),
//
//   logout: (refreshToken: string) => apiClient.post<void>('/auth/logout', { refreshToken }),
// };
