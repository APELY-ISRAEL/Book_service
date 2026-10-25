import { CalendarDays, Clock, Navigation } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';

import { RatingTag } from '@/components/client/rating-tag';
import { AppText } from '@/components/ui/app-text';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { CoverImage } from '@/components/ui/cover-image';
import { Tag } from '@/components/ui/tag';
import { AppColors } from '@/constants/colors';
import { Radius } from '@/constants/layout';
import type { TimeSlot } from '@/types/booking';
import type { ServiceOffer } from '@/types/catalog';
import { formatDistance, formatDuration, formatPrice, formatSlotDay, formatTime } from '@/utils/format';

interface ServiceOfferCardProps {
  offer: ServiceOffer;
  nextSlot?: TimeSlot;
  onBook: () => void;
}

export function ServiceOfferCard({ offer, nextSlot, onBook }: ServiceOfferCardProps) {
  const { service, shop, category, rating, distanceMeters, highlights } = offer;
  const isFree = service.price === 0;
  const next = nextSlot ? new Date(nextSlot.startAt) : null;

  return (
    <Card style={styles.card}>
      <View>
        <CoverImage uri={shop.primaryPhotoUrl} style={styles.cover} />
        <View style={[styles.overlay, styles.topLeft]}>
          <RatingTag rating={rating} />
        </View>
        <View style={[styles.overlay, styles.topRight]}>
          <Tag icon={Navigation} label={formatDistance(distanceMeters)} />
        </View>
        {next && (
          <View style={[styles.overlay, styles.bottomLeft, styles.next]}>
            <View style={styles.dot} />
            <AppText variant="caption" color="textOnPrimary">
              Dispo {formatSlotDay(next)} à {formatTime(next)}
            </AppText>
          </View>
        )}
      </View>

      <View style={styles.body}>
        <View style={styles.titleRow}>
          <View style={styles.flex}>
            <AppText variant="title" numberOfLines={1}>
              {shop.name}
            </AppText>
            <AppText variant="small" color="textMuted" numberOfLines={1}>
              {shop.description} · {category.name}
            </AppText>
          </View>
          <View style={styles.price}>
            <AppText variant="title" color={isFree ? 'warning' : 'primary'}>
              {formatPrice(service.price)}
            </AppText>
            <AppText variant="caption" color="textMuted" numberOfLines={1}>
              {service.name}
            </AppText>
          </View>
        </View>

        <View style={styles.tags}>
          <Tag icon={Clock} label={formatDuration(service.durationMinutes)} />
          {highlights.map((highlight, index) => (
            <Tag key={highlight} label={highlight} tone={index === highlights.length - 1 ? 'warning' : 'neutral'} />
          ))}
        </View>

        <Button title="Voir les créneaux" size="medium" iconRight={CalendarDays} onPress={onBook} />
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: 0,
    gap: 0,
    overflow: 'hidden',
  },
  cover: {
    height: 160,
    borderTopLeftRadius: Radius.xl,
    borderTopRightRadius: Radius.xl,
  },
  overlay: {
    position: 'absolute',
  },
  topLeft: {
    top: 12,
    left: 12,
  },
  topRight: {
    top: 12,
    right: 12,
  },
  bottomLeft: {
    bottom: 12,
    left: 12,
  },
  next: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: Radius.pill,
    backgroundColor: AppColors.primaryDark,
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: AppColors.warning,
  },
  body: {
    padding: 16,
    gap: 12,
  },
  titleRow: {
    flexDirection: 'row',
    gap: 12,
  },
  flex: {
    flex: 1,
  },
  price: {
    maxWidth: '40%',
    alignItems: 'flex-end',
  },
  tags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
});
