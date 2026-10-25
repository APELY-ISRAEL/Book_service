/**
 * Mirrors of the API contracts (api/src/contracts/v1/categorie, shop, service and avis).
 * Fields marked « proposé » are not in the API yet: needed by the mockups.
 */

export interface Category {
  id: string;
  name: string;
  description: string | null;
}

export interface Shop {
  id: string;
  categoryId: string;
  name: string;
  description: string | null;
  address: string;
  postalCode: string;
  ville: string;
  phone: string | null;
  primaryPhotoUrl?: string | null;
}

export interface Service {
  id: string;
  shopId: string;
  name: string;
  description: string | null;
  price: number;
  durationMinutes: number;
  isActive: boolean;
}

/** Proposé : the person who performs the service. */
export interface Staff {
  id: string;
  name: string;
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
  /** Proposé */
  distanceMeters: number;
  /** Proposé : short selling points, e.g. `Annulation gratuite`. */
  highlights: string[];
  /** Proposé : shop checked by the platform. */
  isVerified: boolean;
  /** Proposé */
  staff: Staff[];
}
