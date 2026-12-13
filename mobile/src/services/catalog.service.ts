import { apiClient } from '@/lib/api/client';
import type { Paginated } from '@/types/auth';
import type {
  Category,
  RatingSummary,
  Service,
  ServiceOffer,
  Shop,
  Staff,
  StaffMember,
  StaffRole,
} from '@/types/catalog';

/** Public catalog routes: categories, shops, services, staff and ratings. */
export const catalogService = {
  listCategories: () => apiClient.get<Category[]>('/categories'),

  listServices: (query: { search?: string; shopId?: string; limit?: number; page?: number } = {}) =>
    apiClient.get<Paginated<Service>>('/services', { query: { isActive: true, limit: 100, ...query } }),

  getService: (id: string) => apiClient.get<Service>(`/services/${id}`),

  getShop: (id: string) => apiClient.get<Shop>(`/shops/${id}`),

  getShopRating: (shopId: string) => apiClient.get<RatingSummary>(`/shops/${shopId}/rating`),

  /** Active professionals of the shop who perform this service. */
  listServiceStaff: (shopId: string, serviceId: string) =>
    apiClient.get<StaffMember[]>(`/shops/${shopId}/staff`, { query: { isActive: true, serviceId } }),

  getStaff: (id: string) => apiClient.get<StaffMember>(`/staff/${id}`),
};

// ── Offers: a service with its shop, category and rating ──
// Shops, ratings and categories change rarely: kept in memory for the session
// so the lists don't fetch the same shop once per service.

const CACHE_TTL_MS = 5 * 60_000;

function cached<T>(load: (key: string) => Promise<T>) {
  const entries = new Map<string, { at: number; value: Promise<T> }>();
  return (key: string): Promise<T> => {
    const hit = entries.get(key);
    if (hit && Date.now() - hit.at < CACHE_TTL_MS) return hit.value;
    const value = load(key);
    entries.set(key, { at: Date.now(), value });
    // A failed call is not kept: the next screen retries it.
    value.catch(() => entries.delete(key));
    return value;
  };
}

const shopById = cached(catalogService.getShop);
const ratingByShop = cached(catalogService.getShopRating);
const serviceById = cached(catalogService.getService);
const staffById = cached(catalogService.getStaff);
const categoriesList = cached(() => catalogService.listCategories());

const UNKNOWN_CATEGORY: Category = { id: '', name: 'Autre', description: null };
const NO_RATING: RatingSummary = { averageRating: null, totalReviews: 0 };

const STAFF_ROLE_LABELS: Record<StaffRole, string> = {
  owner: 'Responsable',
  manager: 'Manager',
  staff: 'Professionnel',
};

export function toStaff(member: StaffMember): Staff {
  return { id: member.id, name: member.name, role: STAFF_ROLE_LABELS[member.role] };
}

export const getCategories = () => categoriesList('all');

/** Builds the offer of an already loaded service. */
export async function toOffer(service: Service): Promise<ServiceOffer> {
  const [shop, rating, categories] = await Promise.all([
    shopById(service.shopId),
    ratingByShop(service.shopId).catch(() => NO_RATING),
    getCategories().catch(() => [] as Category[]),
  ]);
  const category = categories.find((c) => c.id === shop.categoryId) ?? UNKNOWN_CATEGORY;
  return { service, shop, category, rating };
}

export async function getOffer(serviceId: string): Promise<ServiceOffer> {
  return toOffer(await serviceById(serviceId));
}

/** `null` when the professional was removed since the booking. */
export async function getStaffMember(staffId: string | null): Promise<Staff | null> {
  if (!staffId) return null;
  return staffById(staffId)
    .then(toStaff)
    .catch(() => null);
}
