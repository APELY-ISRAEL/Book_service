/** Mirrors of the API contracts (api/src/contracts/v1/categorie, shop, service, staff-member and avis). */

export interface Category {
  id: string;
  name: string;
  description: string | null;
}

export type ShopStatus = 'pending' | 'active' | 'suspended';

export interface Shop {
  id: string;
  ownerId: string;
  categoryId: string;
  name: string;
  description: string | null;
  address: string;
  postalCode: string;
  ville: string;
  pays: string;
  latitude: number | null;
  longitude: number | null;
  phone: string | null;
  status: ShopStatus;
  isOnlineBookingEnabled: boolean;
  isVerified: boolean;
  /** Signed URL of the primary photo (`GET /shops/:id` only). */
  primaryPhotoUrl?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Service {
  id: string;
  shopId: string;
  name: string;
  description: string | null;
  price: number;
  durationMinutes: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export type StaffRole = 'owner' | 'manager' | 'staff';

/** `GET /shops/:shopId/staff`, `GET /staff/:id` */
export interface StaffMember {
  id: string;
  shopId: string;
  userId: string | null;
  name: string;
  email: string | null;
  role: StaffRole;
  color: string;
  isActive: boolean;
  serviceIds?: string[];
  createdAt: string;
}

/** The person who performs the service, as the screens show it. */
export interface Staff {
  id: string;
  name: string;
  /** Role label, e.g. `Professionnel`. */
  role: string;
}

export interface RatingSummary {
  averageRating: number | null;
  totalReviews: number;
}

/** A service with what the screens show around it (the API returns them separately). */
export interface ServiceOffer {
  service: Service;
  shop: Shop;
  category: Category;
  rating: RatingSummary;
}
