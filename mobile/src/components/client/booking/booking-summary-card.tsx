import { BadgeCheck, Clock } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';

import { CategoryIcon } from '@/components/client/category-icon';
import { RatingTag } from '@/components/client/rating-tag';
import { AppText } from '@/components/ui/app-text';
import { Card } from '@/components/ui/card';
import { CoverImage } from '@/components/ui/cover-image';
import { AppColors } from '@/constants/colors';
import { Radius } from '@/constants/layout';
import type { ServiceOffer } from '@/types/catalog';
import { formatDuration, formatPrice } from '@/utils/format';

export function BookingSummaryCard({ offer: { service, shop, rating, category, isVerified } }: { offer: ServiceOffer }) {
  return (
    <Card>
      <View style={styles.row}>
        <CoverImage uri={shop.primaryPhotoUrl} style={styles.cover} />
        <View style={styles.info}>
          <View style={styles.badges}>
            <RatingTag rating={rating} />
            {isVerified && (
              <View style={styles.verified}>
                <BadgeCheck size={14} color={AppColors.primary} />
                <AppText variant="caption" color="primary">
                  Vérifié
                </AppText>
              </View>
            )}
          </View>
          <AppText variant="title" numberOfLines={2}>
            {shop.name}
          </AppText>
          <AppText variant="small" color="textMuted" numberOfLines={1}>
            {shop.address} · {shop.postalCode} {shop.ville}
          </AppText>
        </View>
      </View>

      <View style={styles.service}>
        <CategoryIcon name={category.name} size={18} color={AppColors.primary} />
        <AppText variant="label" color="primary" numberOfLines={1} style={styles.serviceName}>
          {service.name}
        </AppText>
        <Clock size={14} color={AppColors.textMuted} />
        <AppText variant="small" color="textMuted">
          {formatDuration(service.durationMinutes)}
        </AppText>
        <AppText variant="bodyStrong" color="primary">
          {formatPrice(service.price)}
        </AppText>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: 14,
  },
  cover: {
    width: 76,
    height: 76,
    borderRadius: Radius.sm,
  },
  info: {
    flex: 1,
    gap: 4,
  },
  badges: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  verified: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  service: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: Radius.sm,
    backgroundColor: AppColors.surfaceSelected,
  },
  serviceName: {
    flex: 1,
  },
});
