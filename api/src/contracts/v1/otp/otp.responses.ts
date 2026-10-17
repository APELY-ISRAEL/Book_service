import z from "zod";


export const OtpPurposeSchema = z.enum(['register', 'forgot_password']);

export const OtpCodeSchema = z.object({
  id: z.string().uuid(),
  userId: z.string().uuid(),
  code: z.string(),
  purpose: OtpPurposeSchema,
  expiresAt: z.string().datetime(),
  used: z.boolean(),
  createdAt: z.string().datetime(),
});


export type OtpPurpose = z.infer<typeof OtpPurposeSchema>;
export type OtpCode = z.infer<typeof OtpCodeSchema>;