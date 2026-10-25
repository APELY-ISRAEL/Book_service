import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { Tag } from '@/components/ui/tag';

export function RemindersIntro({ unreadCount }: { unreadCount: number }) {
  return (
    <View style={styles.row}>
      <View style={styles.text}>
        <AppText variant="title" color="primary">
          Centre d&apos;alertes & Rappels
        </AppText>
        <AppText variant="small" color="textMuted">
          Gérez votre temps et vos notifications en toute sérénité.
        </AppText>
      </View>
      {unreadCount > 0 && (
        <Tag tone="warning" label={`${unreadCount} nouveau${unreadCount > 1 ? 'x' : ''} rappel${unreadCount > 1 ? 's' : ''}`} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  text: {
    flex: 1,
    gap: 2,
  },
});
