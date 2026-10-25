import { ShieldCheck } from 'lucide-react-native';
import { StyleSheet } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { InfoBanner } from '@/components/ui/info-banner';
import { OTP_TTL_MINUTES } from '@/constants/app';

export function OtpExpiryNotice() {
  return (
    <InfoBanner icon={ShieldCheck} style={styles.banner}>
      Pour votre sécurité, ce code expire au bout de{' '}
      <AppText variant="label">{OTP_TTL_MINUTES} minutes</AppText>. Ne le communiquez à personne.
    </InfoBanner>
  );
}

const styles = StyleSheet.create({
  banner: {
    marginTop: 20,
  },
});
