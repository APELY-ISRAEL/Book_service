import { router, useLocalSearchParams } from 'expo-router';
import { CalendarDays, CalendarX, Compass, IdCard, ShieldCheck } from 'lucide-react-native';
import { useMemo, useState } from 'react';

import { BookingConfirmBar } from '@/components/client/booking/booking-confirm-bar';
import { BookingSummaryCard } from '@/components/client/booking/booking-summary-card';
import { DayPicker } from '@/components/client/booking/day-picker';
import { SlotGrid } from '@/components/client/booking/slot-grid';
import { SlotsAvailability } from '@/components/client/booking/slots-availability';
import { StaffPicker } from '@/components/client/booking/staff-picker';
import { AppScreen } from '@/components/navigation/app-screen';
import { AppText } from '@/components/ui/app-text';
import { EmptyState } from '@/components/ui/empty-state';
import { InfoBanner } from '@/components/ui/info-banner';
import { SectionHeader } from '@/components/ui/section-header';
// API — GET /services/:id (+ shop, rating and staff), GET /availabilities/slots?serviceId=…&date=…, POST /bookings.
import { getFreeSlots, getSlots } from '@/mocks/bookings';
import { findOffer } from '@/mocks/catalog';
import { addDays, formatMonthYear } from '@/utils/format';

const DAYS_AHEAD = 14;

export default function BookScreen() {
  const { serviceId } = useLocalSearchParams<{ serviceId?: string }>();
  const offer = findOffer(serviceId);

  const days = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return Array.from({ length: DAYS_AHEAD }, (_, i) => addDays(today, i));
  }, []);
  const [day, setDay] = useState(days[0]);
  const [staffId, setStaffId] = useState<string | null>(null);
  const [startAt, setStartAt] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // A new service from Explorer starts a new choice.
  const [shownServiceId, setShownServiceId] = useState(serviceId);
  if (shownServiceId !== serviceId) {
    setShownServiceId(serviceId);
    setDay(days[0]);
    setStaffId(null);
    setStartAt(null);
  }

  if (!offer) {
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

  const slots = getSlots(offer.service.id, day);
  const freeCount = slots.filter((slot) => !slot.isFull).length;
  const staffName = offer.staff.find((s) => s.id === staffId)?.name ?? null;

  const changeDay = (next: Date) => {
    setDay(next);
    setStartAt(null);
  };

  const confirm = async () => {
    if (!startAt) return;
    setSubmitting(true);
    // API —
    // try {
    //   await bookingService.create({ serviceId: offer.service.id, startAt, staffId });
    // } catch (error) { … }
    setSubmitting(false);
    setStartAt(null);
    router.navigate({ pathname: '/client/appointments', params: { notice: 'booked' } });
  };

  return (
    <AppScreen
      title="Réserver"
      footer={
        <BookingConfirmBar
          startAt={startAt}
          staffName={staffName}
          price={offer.service.price}
          loading={submitting}
          onConfirm={confirm}
        />
      }>
      <BookingSummaryCard offer={offer} />

      <SectionHeader title="Choisir le jour" icon={CalendarDays} aside={formatMonthYear(day)} />
      <DayPicker
        days={days}
        value={day}
        onChange={changeDay}
        hasSlots={(d) => getFreeSlots(offer.service.id, d).length > 0}
      />
      <SlotsAvailability freeCount={freeCount} />

      {offer.staff.length > 0 && (
        <>
          <SectionHeader title="Professionnel" icon={IdCard} aside="Choix de l'expert" />
          <StaffPicker staff={offer.staff} value={staffId} onChange={setStaffId} />
        </>
      )}

      {slots.length === 0 ? (
        <EmptyState
          icon={CalendarX}
          title="Aucun créneau ce jour-là"
          message="Choisissez un autre jour : les jours avec un point ont encore des disponibilités."
        />
      ) : (
        <SlotGrid slots={slots} value={startAt} onChange={setStartAt} />
      )}

      <InfoBanner icon={ShieldCheck}>
        <AppText variant="label">Garantie & ponctualité. </AppText>
        Réservation sans prépaiement. Le professionnel confirme votre demande et vous êtes prévenu dans Rappels.
      </InfoBanner>
    </AppScreen>
  );
}
