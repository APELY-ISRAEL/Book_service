import { z } from 'zod';
import { latitudeField, longitudeField, optionalText, phoneSchema, uuidId } from '../shared/fields.js';
import { paginationQueryShape } from '../shared/pagination.js';

// ── Shop fields ──
// `ownerId` is never accepted from the client: it comes from the authenticated
// PROPRIETAIRE. `.strict()` rejects it along with id/createdAt/updatedAt.
// `status` and `isVerified` are platform-managed (admin routes).

const shopFields = {
  categoryId: uuidId('category ID'),
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(100),
  description: optionalText(2000),
  address: z.string().trim().min(3, 'Address is required').max(255),
  postalCode: z.string().trim().min(2, 'Postal code is required').max(20),
  ville: z.string().trim().min(2, 'City is required').max(100),
  pays: z.string().trim().min(2).max(100),
  latitude: latitudeField,
  longitude: longitudeField,
  phone: phoneSchema,
  // Off: clients can no longer book in the app.
  isOnlineBookingEnabled: z.boolean(),
};

// ── Create Shop Request ──

export const CreateShopRequest = z.object({
  ...shopFields,
  description: shopFields.description.optional(),
  pays: shopFields.pays.default('France'),
  latitude: shopFields.latitude.optional(),
  longitude: shopFields.longitude.optional(),
  phone: shopFields.phone.optional(),
  isOnlineBookingEnabled: shopFields.isOnlineBookingEnabled.default(true),
}).strict();

// ── Update Shop Request ──

export const UpdateShopRequest = z.object({
  ...shopFields,
  description: shopFields.description.nullable(),
  latitude: shopFields.latitude.nullable(),
  longitude: shopFields.longitude.nullable(),
  phone: shopFields.phone.nullable(),
}).partial().strict();

// ── Shop ID Params ──

/* /shops/:id */
export const ShopIdParam = z.object({
  id: uuidId('shop ID'),
});

/* Nested routes: /shops/:shopId/... */
export const ShopRouteParam = z.object({
  shopId: uuidId('shop ID'),
});

// ── Shop List Query ──

export const ShopListQuery = z.object({
  ...paginationQueryShape,
  search: z.string().trim().optional(),
  categoryId: uuidId('category ID').optional(),
  ville: z.string().trim().optional(),
  ownerId: uuidId('owner ID').optional(),
});

// ── Type exports ──

export type CreateShopInput = z.infer<typeof CreateShopRequest>;
export type UpdateShopInput = z.infer<typeof UpdateShopRequest>;
export type ShopIdParamInput = z.infer<typeof ShopIdParam>;
export type ShopRouteParamInput = z.infer<typeof ShopRouteParam>;
export type ShopListQueryInput = z.infer<typeof ShopListQuery>;
