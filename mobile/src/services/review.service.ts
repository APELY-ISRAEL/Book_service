import { apiClient } from '@/lib/api/client';
import type { Paginated } from '@/types/auth';

/** Mirror of `AvisResponse` (api/src/contracts/v1/avis). */
export interface Review {
  id: string;
  bookingId: string;
  rating: number;
  comment: string | null;
  ownerReply: string | null;
  createdAt: string;
}

/** Reviews (« avis »): one per COMPLETED booking, written by its client. */
export const reviewService = {
  listByService: (serviceId: string) =>
    apiClient.get<Paginated<Review>>('/avis', { query: { serviceId, limit: 100 } }),

  create: (payload: { bookingId: string; rating: number; comment?: string }) =>
    apiClient.post<Review>('/avis', payload, { auth: true }),
};

/** Ids of the given bookings that already have a review. */
export async function findReviewedBookings(serviceIds: string[]): Promise<Set<string>> {
  const pages = await Promise.all(
    [...new Set(serviceIds)].map((id) => reviewService.listByService(id).catch(() => null)),
  );
  return new Set(pages.flatMap((page) => page?.data.map((review) => review.bookingId) ?? []));
}
