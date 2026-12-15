import { router } from 'expo-router';
import { AlarmClock, CalendarDays, Hourglass } from 'lucide-react-native';

import { SettingsRow } from '@/components/account/settings-row';
import { SettingsSection } from '@/components/account/settings-section';
import { AppScreen } from '@/components/navigation/app-screen';

/** Booking settings: opened from « Réservations » in the menu. */
export default function BookingSettingsScreen() {
  return (
    <AppScreen title="Réservations" hasTabBar={false} showBack>
      <SettingsSection title="Mes réservations">
        <SettingsRow
          icon={AlarmClock}
          label="Rappels de rendez-vous"
          description="Rappel de la veille et confirmation de présence"
          onPress={() => router.navigate('/settings/reminders')}
        />
        <SettingsRow
          icon={CalendarDays}
          label="Mes rendez-vous"
          description="À venir et historique"
          onPress={() => router.navigate('/client/appointments')}
        />
        <SettingsRow
          icon={Hourglass}
          label="Alertes de créneaux"
          description="Être prévenu quand un créneau se libère"
          onPress={() => router.navigate('/settings/slot-alerts')}
        />
      </SettingsSection>
    </AppScreen>
  );
}
