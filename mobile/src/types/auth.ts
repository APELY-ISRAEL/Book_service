/** Mirrors of the API contracts (api/src/contracts/v1/auth and user). */

export type RoleName = 'CLIENT' | 'PROPRIETAIRE';

export type OtpPurpose = 'register' | 'forgot_password';

export interface UserProfile {
  id: string;
  firstName: string;
  lastName: string;
  email: string | null;
  phone: string | null;
  role: RoleName;
  isActive: boolean;
  avatarUrl?: string | null;
  /** City shown in « Autour de vous ». */
  city: string | null;
  createdAt: string;
}

export interface AuthSession {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
  user: UserProfile;
}

export interface SignupPayload {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  password: string;
  role: RoleName;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface ResetPasswordPayload {
  email: string;
  code: string;
  newPassword: string;
}

export interface MessageResponse {
  message: string;
}

/** `PATCH /me` — email and role can't be changed. */
export interface UpdateProfilePayload {
  firstName?: string;
  lastName?: string;
  phone?: string;
  city?: string;
}

/** `PATCH /me/password` */
export interface ChangePasswordPayload {
  currentPassword: string;
  newPassword: string;
}

/** `{ data, total, page, limit }` of the list routes. */
export interface Paginated<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
}
