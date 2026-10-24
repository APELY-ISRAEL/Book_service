import type { Href } from 'expo-router';
import { View, StyleSheet } from 'react-native';
import { AppText } from '@/components/ui/app-text';
import { TextLink } from '@/components/ui/text-link';
import { Sizes } from '@/constants/layout';


interface AuthSwitchLinkProps {
  question: string;
  action: string;
  href: Href;
}

/** "Pas encore de compte ? Créer un compte" — swaps login and signup. */
export function AuthSwitchLink({ question, action, href }: AuthSwitchLinkProps) {
  return (
    <View style={styles.row}>
      <AppText color="textMuted">{question}</AppText>
      <TextLink href={href} replace>
        {action}
      </TextLink>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    minHeight: Sizes.touch,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    flexWrap: 'wrap',
    gap: 6,
  },
});