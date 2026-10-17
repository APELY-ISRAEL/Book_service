import z from "zod";
import { UserProfileResponse } from "../user/user.responses.js";


export const AuthResponse = z.object({
  accessToken: z.string(),
  refreshToken: z.string(),
  expiresIn: z.number().int().positive(),
  user: UserProfileResponse,
});

export const ActivateAccountResponse = z.object({
  user: UserProfileResponse,
});

export type AuthResponseType = z.infer<typeof AuthResponse>;
export type ActivateAccountResponseType = z.infer<typeof ActivateAccountResponse>;