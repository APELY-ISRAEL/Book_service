import type { LucideIcon } from 'lucide-react-native';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { AppColors, type AppColor } from '@/constants/colors';
import { Radius } from '@/constants/layout';

import { AppText } from './app-text';

export type TagTone = 'neutral' | 'primary' | 'warning' | 'danger';

const TONES: Record<TagTone, { background: AppColor; text: AppColor }> = {
  neutral: { background: 'background', text: 'textMuted' },
  primary: { background: 'surfaceSelected', text: 'primary' },
  warning: { background: 'warningSoft', text: 'warning' },
  danger: { background: 'errorSoft', text: 'error' },
};

interface TagProps {
  label: string;
  tone?: TagTone;
  icon?: LucideIcon;
  style?: StyleProp<ViewStyle>;
}

/** Small read-only pill: status, category, duration… */
export function Tag({ label, tone = 'neutral', icon: Icon, style }: TagProps) {
  const { background, text } = TONES[tone];

  return (
    <View style={[styles.tag, { backgroundColor: AppColors[background] }, style]}>
      {Icon && <Icon size={13} color={AppColors[text]} />}
      <AppText variant="caption" color={text}>
        {label}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  tag: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: Radius.pill,
  },
});
