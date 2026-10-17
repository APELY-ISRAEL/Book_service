import z from "zod";


export const RessendOtpPurposeSchema = z.enum(['register', 'forgot_password']);

export const ResendOtpRequest = z.object({
  email: z.string().email({ message: "Adresse e-mail invalide." }),
  purpose: RessendOtpPurposeSchema,
});

// ── Resend OTP Response ──

export const ResendOtpResponse = z.object({
  message: z.string(),
});


// ── Type exports ──

export type ResendOtpInput = z.infer<typeof ResendOtpRequest>;
export type ResendOtpResponseType = z.infer<typeof ResendOtpResponse>;