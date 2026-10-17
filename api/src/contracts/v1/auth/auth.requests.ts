import z from "zod";
import { emailField, otpCode } from "../shared/fields.js";


// ── Login Request ──
export const LoginRequest = z.object({
  email: emailField,
  password: z.string().min(1, 'Password is required'),
});

export const RefreshSessionRequest = z.object({
  refreshToken: z.string().min(43, 'Invalid refresh token').max(200),
});

export const LogoutRequest = RefreshSessionRequest;

// ── OTP Request ──

export const RequestOtpRequest = z.object({
  email: emailField,
});

export const VerifyOtpRequest = z.object({
  email: emailField,
  code: otpCode,
});

export const ActivateAccountRequest = z.object({
  // userId: uuidId('user ID'),
  email: emailField,
  code: otpCode,
});

export const ForgotPasswordRequest = z.object({
  email: emailField,
});


export const ResetPasswordRequest = z.object({
  email: emailField,
  code: otpCode,
  newPassword: z.string().min(6, 'Password must be at least 6 characters'),
});

// ── Magic Link ──

export const RequestMagicLinkRequest = z.object({
  email: emailField,
});

export const VerifyMagicLinkRequest = z.object({
  token: z.string().min(1, 'Token is required'),
});

export type LoginInput = z.infer<typeof LoginRequest>;
export type RefreshSessionInput = z.infer<typeof RefreshSessionRequest>;
export type LogoutInput = z.infer<typeof LogoutRequest>;
export type RequestOtpInput = z.infer<typeof RequestOtpRequest>;
export type VerifyOtpInput = z.infer<typeof VerifyOtpRequest>;
export type ActivateAccountInput = z.infer<typeof ActivateAccountRequest>;
export type ForgotPasswordInput = z.infer<typeof ForgotPasswordRequest>;
export type ResetPasswordInput = z.infer<typeof ResetPasswordRequest>;
export type RequestMagicLinkInput = z.infer<typeof RequestMagicLinkRequest>;
export type VerifyMagicLinkInput = z.infer<typeof VerifyMagicLinkRequest>;