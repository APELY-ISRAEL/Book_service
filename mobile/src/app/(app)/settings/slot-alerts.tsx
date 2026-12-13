import { router } from 'expo-router';
import { BellRing, CloudOff, Hourglass, Trash2 } from 'lucide-react-native';
import { Alert, Pressable, StyleSheet, Switch, View } from 'react-native';

import { AppScreen } from '@/components/navigation/app-screen';
import { AppText } from '@/components/ui/app-text';
import { Card } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { InfoBanner } from '@/components/ui/info-banner';
import { LoadingState } from '@/components/ui/loading-state';
import { Tag } from '@/components/ui/tag';
import { AppColors } from '@/constants/colors';
import { useApiQuery } from '@/hooks/use-api-query';
import { bookingService } from '@/services/booking.service';
import { catalogService, getOffer } from '@/services/catalog.service';
import type { SlotAlert } from '@/types/booking';
import { getErrorMessage } from '@/utils/api-error-message';
import { formatLongDate, toDateParam } from '@/utils/format';

interface AlertRow {
  alert: SlotAlert;
  /** Service (and shop) the alert watches. */
  label: string;
}

/** `YYYY-MM-DD` read as a local day (not UTC midnight). */
function parseDay(value: string): Date {
  const [y, m, d] = value.split('-').map(Number);
  return new Date(y, m - 1, d);
}

const formatDay = (value: string) => formatLongDate(parseDay(value));

async function describe(alert: SlotAlert): Promise<string> {
  try {
    if (alert.serviceId) {
      const { service, shop } = await getOffer(alert.serviceId);
      return `${service.name} · ${shop.name}`;
    }
    if (alert.shopId) return (await catalogService.getShop(alert.shopId)).name;
  } catch {
    // Service or shop removed since.
  }
  return 'Prestation indisponible';
}

async function loadAlerts(): Promise<AlertRow[]> {
  const alerts = await bookingService.listSlotAlerts();
  const rows = await Promise.all(alerts.map(async (alert) => ({ alert, label: await describe(alert) })));
  return rows.sort((a, b) => b.alert.createdAt.localeCompare(a.alert.createdAt));
}

/** « Créneaux libérés »: the alerts created from the booking screen. */
export default function SlotAlertsScreen() {
  const alerts = useApiQuery(loadAlerts, [], { reloadOnFocus: true });
  const today = toDateParam(new Date());

  const replace = (updated: SlotAlert) =>
    alerts.setData((current = []) => current.map((row) => (row.alert.id === updated.id ? { ...row, alert: updated } : row)));

  const toggle = async ({ alert }: AlertRow, isActive: boolean) => {
    replace({ ...alert, isActive });
    try {
      replace(await bookingService.updateSlotAlert(alert.id, { isActive }));
    } catch (error) {
      replace(alert);
      Alert.alert('Modification impossible', getErrorMessage(error));
    }
  };

  const remove = ({ alert, label }: AlertRow) =>
    Alert.alert('Supprimer cette alerte ?', label, [
      { text: 'Annuler', style: 'cancel' },
      {
        text: 'Supprimer',
        style: 'destructive',
        onPress: async () => {
          try {
            await bookingService.deleteSlotAlert(alert.id);
            alerts.setData((current = []) => current.filter((row) => row.alert.id !== alert.id));
          } catch (error) {
            Alert.alert('Suppression impossible', getErrorMessage(error));
          }
        },
      },
    ]);

  const renderList = () => {
    if (alerts.loading) return <LoadingState message="Chargement de vos alertes…" />;
    if (alerts.error && !alerts.data) {
      return (
        <EmptyState icon={CloudOff} title="Chargement impossible" message={alerts.error} actionLabel="Réessayer" onAction={alerts.reload} />
      );
    }
    if ((alerts.data ?? []).length === 0) {
      return (
        <EmptyState
          icon={Hourglass}
          title="Aucune alerte"
          message="Sur l'écran de réservation, touchez « Créer » sous « Aucun créneau qui vous convient ? » pour être prévenu dès qu'un créneau se libère."
          actionLabel="Explorer les prestations"
          onAction={() => router.navigate('/client/explore')}
        />
      );
    }
    return (alerts.data ?? []).map((row) => {
      const { alert, label } = row;
      const expired = alert.dateTo < today;
      return (
        <Card key={alert.id} style={styles.card}>
          <View style={styles.row}>
            <View style={styles.flex}>
              <AppText variant="label" numberOfLines={2}>
                {label}
              </AppText>
              <AppText variant="small" color="textMuted">
                Du {formatDay(alert.dateFrom)} au {formatDay(alert.dateTo)}
              </AppText>
            </View>
            {expired ? (
              <Tag label="Expirée" />
            ) : (
              <Switch
                accessibilityLabel={`Alerte ${label}`}
                value={alert.isActive}
                onValueChange={(value) => toggle(row, value)}
                trackColor={{ false: AppColors.border, true: AppColors.primary }}
                thumbColor={AppColors.surface}
              />
            )}
          </View>
          <View style={styles.row}>
            <AppText variant="caption" color="textMuted" style={styles.flex}>
              {alert.lastNotifiedAt
                ? `Dernière alerte : ${formatLongDate(new Date(alert.lastNotifiedAt))}`
                : 'Pas encore de créneau libéré'}
            </AppText>
            <Pressable accessibilityRole="button" accessibilityLabel="Supprimer l'alerte" hitSlop={8} onPress={() => remove(row)}>
              <Trash2 size={18} color={AppColors.error} />
            </Pressable>
          </View>
        </Card>
      );
    });
  };

  return (
    <AppScreen title="Alertes créneaux" hasTabBar={false} showBack>
      <InfoBanner icon={BellRing}>
        Vous recevez une notification dès qu&apos;un créneau se libère (annulation) sur la période choisie.
      </InfoBanner>
      {renderList()}
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: 10,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  flex: {
    flex: 1,
  },
});
