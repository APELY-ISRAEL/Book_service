import { CalendarPlus, CalendarSync, CalendarX, QrCode, RotateCcw, Star } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/ui/button';

interface AppointmentActionsProps {
  /** Upcoming booking: agenda, reschedule and cancel. Past booking: book again. */
  upcoming: boolean;
  /** Free spaces (study rooms…) give an access ticket instead of a calendar entry. */
  hasTicket: boolean;
  onAddToCalendar: () => void;
  onShowTicket: () => void;
  onReschedule: () => void;
  onCancel: () => void;
  onRebook: () => void;
  /** Completed booking not rated yet: shows « Noter ». */
  onReview?: () => void;
}

export function AppointmentActions({
  upcoming,
  hasTicket,
  onAddToCalendar,
  onShowTicket,
  onReschedule,
  onCancel,
  onRebook,
  onReview,
}: AppointmentActionsProps) {
  if (!upcoming) {
    const rebook = <Button variant="soft" size="medium" title="Réserver à nouveau" iconLeft={RotateCcw} onPress={onRebook} />;
    if (!onReview) return rebook;
    return (
      <View style={styles.container}>
        <Button variant="outline" size="medium" title="Noter ce rendez-vous" iconLeft={Star} onPress={onReview} />
        {rebook}
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {hasTicket ? (
        <Button variant="soft" size="medium" title="Billet d'accès" iconLeft={QrCode} onPress={onShowTicket} />
      ) : (
        <Button variant="soft" size="medium" title="Ajouter à l'agenda" iconLeft={CalendarPlus} onPress={onAddToCalendar} />
      )}
      <View style={styles.row}>
        <Button variant="outline" size="medium" title="Modifier" iconLeft={CalendarSync} onPress={onReschedule} style={styles.half} />
        <Button variant="danger" size="medium" title="Annuler" iconLeft={CalendarX} onPress={onCancel} style={styles.half} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 8,
  },
  row: {
    flexDirection: 'row',
    gap: 8,
  },
  half: {
    flex: 1,
    paddingHorizontal: 8,
  },
});
