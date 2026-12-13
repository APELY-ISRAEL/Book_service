import { router, useLocalSearchParams } from 'expo-router';
import { CalendarHeart, CloudOff, History, ShieldCheck } from 'lucide-react-native';
import { useState } from 'react';
import { Alert } from 'react-native';

import { AppointmentActions } from '@/components/client/appointments/appointment-actions';
import { AppointmentCard } from '@/components/client/appointments/appointment-card';
import { NewBookingCta } from '@/components/client/appointments/new-booking-cta';
import { ReviewModal } from '@/components/client/appointments/review-modal';
import { AppScreen } from '@/components/navigation/app-screen';
import { AppText } from '@/components/ui/app-text';
import { EmptyState } from '@/components/ui/empty-state';
import { InfoBanner } from '@/components/ui/info-banner';
import { LoadingState } from '@/components/ui/loading-state';
import { SegmentedControl } from '@/components/ui/segmented-control';
import { useApiQuery } from '@/hooks/use-api-query';
import { bookingService, isUpcoming, listMyAppointments } from '@/services/booking.service';
import { addToCalendar } from '@/services/calendar.service';
import { findReviewedBookings, reviewService } from '@/services/review.service';
import type { Appointment } from '@/types/booking';
import { getErrorMessage } from '@/utils/api-error-message';

type Tab = 'upcoming' | 'history';

const NOTICES = {
  booked: 'Demande envoyée. Le professionnel va confirmer votre rendez-vous.',
  moved: 'Rendez-vous déplacé. Le professionnel est prévenu du nouvel horaire.',
} as const;

export default function AppointmentsScreen() {
  const { notice } = useLocalSearchParams<{ notice?: keyof typeof NOTICES }>();
  const [tab, setTab] = useState<Tab>('upcoming');
  const appointments = useApiQuery(() => listMyAppointments(), [], { reloadOnFocus: true });
  const [reviewing, setReviewing] = useState<Appointment | null>(null);
  const [sendingReview, setSendingReview] = useState(false);

  const completedServiceIds = (appointments.data ?? [])
    .filter((a) => a.booking.status === 'COMPLETED')
    .map((a) => a.booking.serviceId)
    .sort();
  const reviewed = useApiQuery(() => findReviewedBookings(completedServiceIds), [completedServiceIds], {
    enabled: completedServiceIds.length > 0,
  });

  const list = appointments.data ?? [];
  const upcoming = list
    .filter(isUpcoming)
    .sort((a, b) => a.booking.startAt.localeCompare(b.booking.startAt));
  const history = list
    .filter((a) => !isUpcoming(a))
    .sort((a, b) => b.booking.startAt.localeCompare(a.booking.startAt));
  const shown = tab === 'upcoming' ? upcoming : history;

  const book = (serviceId: string) => router.navigate({ pathname: '/client/book', params: { serviceId } });

  const reschedule = ({ booking }: Appointment) =>
    router.navigate({
      pathname: '/client/book',
      params: { serviceId: booking.serviceId, bookingId: booking.id, ...(booking.staffId && { staffId: booking.staffId }) },
    });

  const cancel = (id: string) =>
    Alert.alert('Annuler ce rendez-vous ?', 'Le professionnel sera prévenu et le créneau libéré.', [
      { text: 'Garder', style: 'cancel' },
      {
        text: 'Annuler le RDV',
        style: 'destructive',
        onPress: async () => {
          try {
            const updated = await bookingService.updateStatus(id, 'CANCELLED');
            appointments.setData((current = []) =>
              current.map((a) => (a.booking.id === id ? { ...a, booking: updated } : a)),
            );
          } catch (error) {
            Alert.alert('Annulation impossible', getErrorMessage(error));
          }
        },
      },
    ]);

  const submitReview = async (rating: number, comment: string) => {
    if (!reviewing) return;
    setSendingReview(true);
    try {
      await reviewService.create({ bookingId: reviewing.booking.id, rating, ...(comment && { comment }) });
      const id = reviewing.booking.id;
      reviewed.setData((current) => new Set([...(current ?? []), id]));
      setReviewing(null);
      Alert.alert('Merci !', 'Votre avis est publié.');
    } catch (error) {
      Alert.alert('Avis non publié', getErrorMessage(error));
    } finally {
      setSendingReview(false);
    }
  };

  const saveToCalendar = async (appointment: Appointment) => {
    try {
      const added = await addToCalendar(appointment);
      if (added) Alert.alert('Agenda', 'Rendez-vous ajouté à votre agenda.');
    } catch {
      Alert.alert('Agenda', 'Impossible d’ajouter ce rendez-vous à votre agenda.');
    }
  };

  const renderList = () => {
    if (appointments.loading) return <LoadingState message="Chargement de vos rendez-vous…" />;
    if (appointments.error && !appointments.data) {
      return (
        <EmptyState
          icon={CloudOff}
          title="Chargement impossible"
          message={appointments.error}
          actionLabel="Réessayer"
          onAction={appointments.reload}
        />
      );
    }
    if (shown.length === 0) {
      return (
        <EmptyState
          icon={tab === 'upcoming' ? CalendarHeart : History}
          title={tab === 'upcoming' ? 'Aucun rendez-vous à venir' : 'Pas encore d’historique'}
          message={
            tab === 'upcoming'
              ? 'Réservez un créneau en quelques secondes.'
              : 'Vos rendez-vous passés et annulés apparaîtront ici.'
          }
          actionLabel={tab === 'upcoming' ? 'Explorer les prestations' : undefined}
          onAction={tab === 'upcoming' ? () => router.navigate('/client/explore') : undefined}
        />
      );
    }
    return shown.map((appointment) => {
      const { booking, offer } = appointment;
      return (
        <AppointmentCard
          key={booking.id}
          appointment={appointment}
          actions={
            <AppointmentActions
              upcoming={tab === 'upcoming'}
              hasTicket={offer.service.price === 0}
              onAddToCalendar={() => saveToCalendar(appointment)}
              onShowTicket={() =>
                Alert.alert("Billet d'accès", `Code à présenter à l'accueil : ${booking.id.slice(0, 8).toUpperCase()}`)
              }
              onReschedule={() => reschedule(appointment)}
              onCancel={() => cancel(booking.id)}
              onRebook={() => book(booking.serviceId)}
              onReview={
                booking.status === 'COMPLETED' && reviewed.data && !reviewed.data.has(booking.id)
                  ? () => setReviewing(appointment)
                  : undefined
              }
            />
          }
        />
      );
    });
  };

  return (
    <AppScreen title="Mes RDV">
      <SegmentedControl
        value={tab}
        onChange={setTab}
        options={[
          { value: 'upcoming', label: 'À venir', count: appointments.data ? upcoming.length : undefined },
          { value: 'history', label: 'Historique', count: appointments.data ? history.length : undefined },
        ]}
      />

      {notice && NOTICES[notice] && tab === 'upcoming' && <InfoBanner>{NOTICES[notice]}</InfoBanner>}

      <InfoBanner icon={ShieldCheck}>
        <AppText variant="label">Politique d&apos;annulation souple. </AppText>
        Annulation ou modification sans frais tant que le rendez-vous n&apos;a pas commencé.
      </InfoBanner>

      {renderList()}

      <NewBookingCta onPress={() => router.navigate('/client/explore')} />

      <ReviewModal
        subject={reviewing ? `${reviewing.offer.service.name} · ${reviewing.offer.shop.name}` : null}
        loading={sendingReview}
        onSubmit={submitReview}
        onClose={() => setReviewing(null)}
      />
    </AppScreen>
  );
}
