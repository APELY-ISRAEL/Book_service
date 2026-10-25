import { Clock, MapPin, Navigation, Store } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { Linking, Pressable, StyleSheet, View } from 'react-native';

import { getCategoryIcon } from '@/components/client/category-icon';
import { AppText } from '@/components/ui/app-text';
import { Card } from '@/components/ui/card';
import { CoverImage } from '@/components/ui/cover-image';
import { Tag } from '@/components/ui/tag';
import { AppColors } from '@/constants/colors';
import { Radius, Sizes } from '@/constants/layout';
import type { Appointment } from '@/types/booking';
import { formatDuration, formatLongDate, formatMonthShort, formatPrice, formatTime } from '@/utils/format';

import { BookingStatusTag } from './booking-status-tag';

interface AppointmentCardProps {
  appointment: Appointment;
  /** Buttons under the card, see `AppointmentActions`. */
  actions: ReactNode;
}

export function AppointmentCard({ appointment: { booking, offer, staff }, actions }: AppointmentCardProps) {
  const { service, shop, category } = offer;
  const start = new Date(booking.startAt);
  const fullAddress = `${shop.address}, ${shop.postalCode} ${shop.ville}`;

  const openMaps = () => Linking.openURL(`https://maps.google.com/?q=${encodeURIComponent(fullAddress)}`);

  return (
    <Card>
      <View style={styles.tags}>
        <Tag label={category.name} tone="primary" icon={getCategoryIcon(category.name)} />
        <BookingStatusTag status={booking.status} />
      </View>

      <View style={styles.row}>
        <CoverImage uri={shop.primaryPhotoUrl} style={styles.cover} />
        <View style={styles.flex}>
          <AppText variant="title" numberOfLines={2}>
            {service.name}
          </AppText>
          <View style={styles.inline}>
            <Store size={14} color={AppColors.textMuted} />
            <AppText variant="small" color="textMuted" numberOfLines={1} style={styles.flex}>
              {shop.name}
              {staff ? ` · avec ${staff.name}` : ''}
            </AppText>
          </View>
        </View>
      </View>

      <View style={styles.when}>
        <View style={styles.calendar}>
          <AppText variant="caption" color="textMuted">
            {formatMonthShort(start)}
          </AppText>
          <AppText variant="title">{start.getDate()}</AppText>
        </View>
        <View style={styles.flex}>
          <AppText variant="bodyStrong">{formatLongDate(start)}</AppText>
          <View style={styles.inline}>
            <Clock size={14} color={AppColors.textMuted} />
            <AppText variant="small" color="textMuted">
              {formatTime(start)} · {formatDuration(service.durationMinutes)}
            </AppText>
          </View>
        </View>
        <AppText variant="title" color={booking.priceAtBooking === 0 ? 'warning' : 'primary'}>
          {formatPrice(booking.priceAtBooking)}
        </AppText>
      </View>

      <View style={styles.inline}>
        <MapPin size={16} color={AppColors.textMuted} />
        <AppText variant="small" color="textMuted" numberOfLines={1} style={styles.flex}>
          {fullAddress}
        </AppText>
        <Pressable accessibilityRole="link" hitSlop={8} onPress={openMaps} style={styles.inline}>
          <AppText variant="label" color="link">
            Itinéraire
          </AppText>
          <Navigation size={14} color={AppColors.primary} />
        </Pressable>
      </View>

      {actions}
    </Card>
  );
}

const styles = StyleSheet.create({
  tags: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  cover: {
    width: 56,
    height: 56,
    borderRadius: Radius.sm,
  },
  flex: {
    flex: 1,
  },
  inline: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    minHeight: 24,
  },
  when: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    borderRadius: Radius.md,
    backgroundColor: AppColors.background,
  },
  calendar: {
    width: Sizes.touch + 4,
    paddingVertical: 4,
    alignItems: 'center',
    borderRadius: Radius.sm,
    backgroundColor: AppColors.surface,
  },
});
