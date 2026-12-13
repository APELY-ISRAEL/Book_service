import { CalendarCheck, PencilLine } from 'lucide-react-native';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { Avatar } from '@/components/ui/avatar';
import { Card } from '@/components/ui/card';
import { Tag } from '@/components/ui/tag';
import { AppColors } from '@/constants/colors';
import { Radius } from '@/constants/layout';
import type { UserProfile } from '@/types/auth';
import { formatMonthYear } from '@/utils/format';

interface SettingsProfileCardProps {
  user: UserProfile;
  onEdit: () => void;
}

/** Identity at the top of the settings: who is signed in, and a shortcut to the profile. */
export function SettingsProfileCard({ user, onEdit }: SettingsProfileCardProps) {
  return (
    <Card>
      <View style={styles.row}>
        <Avatar firstName={user.firstName} lastName={user.lastName} uri={user.avatarUrl} size={60} />
        <View style={styles.identity}>
          <AppText variant="title" numberOfLines={1}>
            {user.firstName} {user.lastName}
          </AppText>
          <AppText variant="small" color="textMuted" numberOfLines={1}>
            {user.email}
          </AppText>
          <View style={styles.tags}>
            <Tag label="Compte client" tone="primary" />
            {user.city && <Tag label={user.city} />}
          </View>
        </View>
      </View>

      <View style={styles.footer}>
        <View style={styles.since}>
          <CalendarCheck size={14} color={AppColors.textMuted} />
          <AppText variant="caption" color="textMuted">
            Membre depuis {formatMonthYear(new Date(user.createdAt)).toLowerCase()}
          </AppText>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Modifier le profil"
          hitSlop={8}
          onPress={onEdit}
          style={({ pressed }) => [styles.edit, pressed && styles.pressed]}>
          <PencilLine size={14} color={AppColors.primary} />
          <AppText variant="label" color="primary">
            Modifier
          </AppText>
        </Pressable>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  identity: {
    flex: 1,
    gap: 2,
  },
  tags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 6,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 12,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: AppColors.divider,
  },
  since: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  edit: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: Radius.pill,
    backgroundColor: AppColors.surfaceSelected,
  },
  pressed: {
    opacity: 0.7,
  },
});
