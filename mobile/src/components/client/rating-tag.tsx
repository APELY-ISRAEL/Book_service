import { Star } from 'lucide-react-native';

import { Tag } from '@/components/ui/tag';
import type { RatingSummary } from '@/types/catalog';

export function RatingTag({ rating }: { rating: RatingSummary }) {
  if (rating.averageRating === null) return <Tag label="Nouveau" tone="primary" />;

  return <Tag icon={Star} tone="warning" label={`${rating.averageRating.toFixed(1)} (${rating.totalReviews})`} />;
}
