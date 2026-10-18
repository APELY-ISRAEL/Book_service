import { z } from 'zod';
import { booleanQuery, optionalText, priceField, uuidId } from '../shared/fields.js';
import { paginationQueryShape } from '../shared/pagination.js';

// ── Service fields ──
// `shopId` comes from the route (/shops/:shopId/services), not the body.

const serviceFields = {
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(100),
  description: optionalText(2000),
  price: priceField,
  durationMinutes: z.number().int().min(5, 'Duration must be at least 5 minutes').max(24 * 60),
  isActive: z.boolean(),
};

// ── Create Service Request ──

export const CreateServiceRequest = z.object({
  ...serviceFields,
  description: serviceFields.description.optional(),
  isActive: serviceFields.isActive.default(true),
}).strict();

// ── Update Service Request ──

export const UpdateServiceRequest = z.object({
  ...serviceFields,
  description: serviceFields.description.nullable(),
}).partial().strict();

// ── Service ID Params ──

/* /services/:id */
export const ServiceIdParam = z.object({
  id: uuidId('service ID'),
});

/* Nested routes: /services/:serviceId/... */
export const ServiceRouteParam = z.object({
  serviceId: uuidId('service ID'),
});

// ── Service List Query ──

export const ServiceListQuery = z.object({
  ...paginationQueryShape,
  search: z.string().trim().optional(),
  shopId: uuidId('shop ID').optional(),
  isActive: booleanQuery.optional(),
  minPrice: z.coerce.number().nonnegative().optional(),
  maxPrice: z.coerce.number().nonnegative().optional(),
});

// ── Type exports ──

export type CreateServiceInput = z.infer<typeof CreateServiceRequest>;
export type UpdateServiceInput = z.infer<typeof UpdateServiceRequest>;
export type ServiceIdParamInput = z.infer<typeof ServiceIdParam>;
export type ServiceRouteParamInput = z.infer<typeof ServiceRouteParam>;
export type ServiceListQueryInput = z.infer<typeof ServiceListQuery>;
