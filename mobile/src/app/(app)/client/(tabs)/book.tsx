import { router, useLocalSearchParams } from 'expo-router';
import { CalendarDays, CalendarX, CloudOff, Compass, IdCard, ShieldCheck } from 'lucide-react-native';
import { useMemo, useState } from 'react';
import { Alert } from 'react-native';

import { BookingConfirmBar } from '@/components/client/booking/booking-confirm-bar';
import { BookingSummaryCard } from '@/components/client/booking/booking-summary-card';
import { DayPicker } from '@/components/client/booking/day-picker';
import { SlotAlertCard } from '@/components/client/booking/slot-alert-card';
import { SlotGrid } from '@/components/client/booking/slot-grid';
import { SlotsAvailability } from '@/components/client/booking/slots-availability';
import { StaffPicker } from '@/components/client/booking/staff-picker';
import { FormBanner } from '@/components/form/form-layout';
import { AppScreen } from '@/components/navigation/app-screen';
import { AppText } from '@/components/ui/app-text';
import { EmptyState } from '@/components/ui/empty-state';
import { InfoBanner } from '@/components/ui/info-banner';
import { LoadingState } from '@/components/ui/loading-state';
import { SectionHeader } from '@/components/ui/section-header';
import { useApiQuery } from '@/hooks/use-api-query';
import { bookingService } from '@/services/booking.service';
import { catalogService, getOffer, toStaff } from '@/services/catalog.service';
import type { TimeSlot } from '@/types/booking';
import { getErrorMessage } from '@/utils/api-error-message';
import { addDays, formatMonthYear, toDateParam } from '@/utils/format';

const DAYS_AHEAD = 14;

type BookParams = {
  serviceId?: string;
  /** Set when moving an existing booking (« Modifier » in Mes RDV). */
  bookingId?: string;
  staffId?: string;
};

export default function BookScreen() {
  const params = useLocalSearchParams<BookParams>();
  const { serviceId, bookingId } = params;

  const days = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return Array.from({ length: DAYS_AHEAD }, (_, i) => addDays(today, i));
  }, []);
  const [day, setDay] = useState(days[0]);
  const [staffId, setStaffId] = useState<string | null>(params.staffId ?? null);
  const [startAt, setStartAt] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [alertState, setAlertState] = useState<'idle' | 'saving' | 'active'>('idle');

  // A new service (or booking) from another tab starts a new choice.
  const routeKey = `${serviceId}:${bookingId}`;
  const [shownKey, setShownKey] = useState(routeKey);
  if (shownKey !== routeKey) {
    setShownKey(routeKey);
    setDay(days[0]);
    setStaffId(params.staffId ?? null);
    setStartAt(null);
    setServerError(null);
    setAlertState('idle');
  }

  const offer = useApiQuery(() => getOffer(serviceId!), [serviceId], { enabled: !!serviceId });

  const staff = useApiQuery(
    async () => {
      const { service } = offer.data!;
      const members = await catalogService.listServiceStaff(service.shopId, service.id);
      return members.map(toStaff);
    },
    [offer.data?.service.id],
    { enabled: !!offer.data },
  );

  // Free slots of the 14 days at once: the day picker shows which ones still have some.
  const slotsByDay = useApiQuery(
    async () => {
      const results = await Promise.all(days.map((d) => bookingService.getSlots(serviceId!, d, staffId)));
      return Object.fromEntries(results.map((r, i) => [toDateParam(days[i]), r.slots])) as Record<string, TimeSlot[]>;
    },
    [serviceId, staffId, days.length],
    { enabled: !!serviceId && !!offer.data, reloadOnFocus: true },
  );

  if (!serviceId) {
    return (
      <AppScreen title="Réserver">
        <EmptyState
          icon={Compass}
          title="Choisissez une prestation"
          message="Trouvez un professionnel dans Explorer, puis choisissez votre créneau ici."
          actionLabel="Explorer les prestations"
          onAction={() => router.navigate('/client/explore')}
        />
      </AppScreen>
    );
  }

  if (offer.loading) {
    return (
      <AppScreen title="Réserver">
        <LoadingState message="Chargement de la prestation…" />
      </AppScreen>
    );
  }

  if (!offer.data) {
    return (
      <AppScreen title="Réserver">
        <EmptyState
          icon={CloudOff}
          title="Prestation indisponible"
          message={offer.error ?? 'Cette prestation est introuvable.'}
          actionLabel="Réessayer"
          onAction={offer.reload}
        />
      </AppScreen>
    );
  }

  const { service } = offer.data;
  const slots = slotsByDay.data?.[toDateParam(day)] ?? [];
  const staffList = staff.data ?? [];
  const staffName = staffList.find((s) => s.id === staffId)?.name ?? null;

  const changeDay = (next: Date) => {
    setDay(next);
    setStartAt(null);
  };

  const changeStaff = (next: string | null) => {
    setStaffId(next);
    setStartAt(null);
  };

  const confirm = async () => {
    if (!startAt) return;
    setSubmitting(true);
    setServerError(null);
    try {
      if (bookingId) {
        await bookingService.reschedule(bookingId, { startAt, staffId });
      } else {
        await bookingService.create({ serviceId: service.id, startAt, ...(staffId && { staffId }) });
      }
      setStartAt(null);
      router.navigate({ pathname: '/client/appointments', params: { notice: bookingId ? 'moved' : 'booked' } });
    } catch (error) {
      setServerError(getErrorMessage(error));
      // The slot may have been taken meanwhile: show the current ones.
      slotsByDay.reload();
    } finally {
      setSubmitting(false);
    }
  };

  const createAlert = async () => {
    setAlertState('saving');
    try {
      await bookingService.createSlotAlert({
        serviceId: service.id,
        dateFrom: toDateParam(days[0]),
        dateTo: toDateParam(days[days.length - 1]),
      });
      setAlertState('active');
    } catch (error) {
      setAlertState('idle');
      Alert.alert('Alerte non créée', getErrorMessage(error));
    }
  };

  return (
    <AppScreen
      title={bookingId ? 'Déplacer le RDV' : 'Réserver'}
      footer={
        <BookingConfirmBar
          startAt={startAt}
          staffName={staffName}
          price={service.price}
          loading={submitting}
          onConfirm={confirm}
          isReschedule={!!bookingId}
        />
      }>
      <BookingSummaryCard offer={offer.data} />

      {serverError && <FormBanner tone="error">{serverError}</FormBanner>}

      <SectionHeader title="Choisir le jour" icon={CalendarDays} aside={formatMonthYear(day)} />
      <DayPicker
        days={days}
        value={day}
        onChange={changeDay}
        hasSlots={(d) => (slotsByDay.data?.[toDateParam(d)]?.length ?? 0) > 0}
      />
      <SlotsAvailability freeCount={slots.length} />

      {staffList.length > 0 && (
        <>
          <SectionHeader title="Professionnel" icon={IdCard} aside="Choix de l'expert" />
          <StaffPicker staff={staffList} value={staffId} onChange={changeStaff} />
        </>
      )}

      {slotsByDay.loading ? (
        <LoadingState message="Recherche des créneaux…" />
      ) : slotsByDay.error && !slotsByDay.data ? (
        <EmptyState
          icon={CloudOff}
          title="Créneaux indisponibles"
          message={slotsByDay.error}
          actionLabel="Réessayer"
          onAction={slotsByDay.reload}
        />
      ) : slots.length === 0 ? (
        <EmptyState
          icon={CalendarX}
          title="Aucun créneau ce jour-là"
          message="Choisissez un autre jour : les jours avec un point ont encore des disponibilités."
        />
      ) : (
        <SlotGrid slots={slots} value={startAt} onChange={setStartAt} />
      )}

      {!bookingId && (
        <SlotAlertCard active={alertState === 'active'} loading={alertState === 'saving'} onActivate={createAlert} />
      )}

      <InfoBanner icon={ShieldCheck}>
        <AppText variant="label">Garantie & ponctualité. </AppText>
        Réservation sans prépaiement. Le professionnel confirme votre demande et vous êtes prévenu dans Rappels.
      </InfoBanner>
    </AppScreen>
  );
}
