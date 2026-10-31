import { z } from 'zod';

// ── Service Staff Response ──
// Professionals who perform a service (/services/:serviceId/staff).

export const ServiceStaffResponse = z.object({
  serviceId: z.string().uuid(),
  staffIds: z.array(z.string().uuid()),
});

// ── Staff Services Response ──
// Services performed by a professional (/staff/:staffId/services).

export const StaffServicesResponse = z.object({
  staffId: z.string().uuid(),
  serviceIds: z.array(z.string().uuid()),
});

// ── Type exports ──

export type ServiceStaffResponseType = z.infer<typeof ServiceStaffResponse>;
export type StaffServicesResponseType = z.infer<typeof StaffServicesResponse>;
