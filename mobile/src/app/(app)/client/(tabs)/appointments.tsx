import { router, useLocalSearchParams } from 'expo-router';
import { CalendarHeart, History, ShieldCheck } from 'lucide-react-native';
import { useState } from 'react';
import { Alert } from 'react-native';

import { AppointmentActions } from '@/components/client/appointments/appointment-actions';
import { AppointmentCard } from '@/components/client/appointments/appointment-card';
import { NewBookingCta } from '@/components/client/appointments/new-booking-cta';
import { AppScreen } from '@/components/navigation/app-screen';
import { AppText } from '@/components/ui/app-text';
import { EmptyState } from '@/components/ui/empty-state';
import { InfoBanner } from '@/components/ui/info-banner';
import { SegmentedControl } from '@/components/ui/segmented-control';
// API — GET /me/bookings (+ service, shop and staff of each), PATCH /bookings/:id/status.
import { APPOINTMENTS } from '@/mocks/bookings';
import type { Appointment } from '@/types/booking';

type Tab = 'upcoming' | 'history';

const isUpcoming = ({ booking }: Appointment) =>
  new Date(booking.startAt).getTime() > Date.now() && (booking.status === 'PENDING' || booking.status === 'ACCEPTED');

export default function AppointmentsScreen() {
  const { notice } = useLocalSearchParams<{ notice?: 'booked' }>();
  const [tab, setTab] = useState<Tab>('upcoming');
  const [appointments, setAppointments] = useState(APPOINTMENTS);

  const upcoming = appointments
    .filter(isUpcoming)
    .sort((a, b) => a.booking.startAt.localeCompare(b.booking.startAt));
  const history = appointments
    .filter((a) => !isUpcoming(a))
    .sort((a, b) => b.booking.startAt.localeCompare(a.booking.startAt));
  const shown = tab === 'upcoming' ? upcoming : history;

  const book = (serviceId: string) => router.navigate({ pathname: '/client/book', params: { serviceId } });

  const cancel = (id: string) =>
    Alert.alert('Annuler ce rendez-vous ?', 'Le professionnel sera prévenu et le créneau libéré.', [
      { text: 'Garder', style: 'cancel' },
      {
        text: 'Annuler le RDV',
        style: 'destructive',
        // API — await bookingService.updateStatus(id, 'CANCELLED');
        onPress: () =>
          setAppointments((list) =>
            list.map((a) => (a.booking.id === id ? { ...a, booking: { ...a.booking, status: 'CANCELLED' } } : a)),
          ),
      },
    ]);

  return (
    <AppScreen title="Mes RDV">
      <SegmentedControl
        value={tab}
        onChange={setTab}
        options={[
          { value: 'upcoming', label: 'À venir', count: upcoming.length },
          { value: 'history', label: 'Historique', count: history.length },
        ]}
      />

      {notice === 'booked' && tab === 'upcoming' && (
        <InfoBanner>Demande envoyée. Le professionnel va confirmer votre rendez-vous.</InfoBanner>
      )}

      <InfoBanner icon={ShieldCheck}>
        <AppText variant="label">Politique d&apos;annulation souple. </AppText>
        Modification sans frais jusqu&apos;à la veille à 18h00.
      </InfoBanner>

      {shown.length === 0 ? (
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
      ) : (
        shown.map((appointment) => {
          const { booking, offer } = appointment;
          return (
            <AppointmentCard
              key={booking.id}
              appointment={appointment}
              actions={
                <AppointmentActions
                  upcoming={tab === 'upcoming'}
                  hasTicket={offer.service.price === 0}
                  // Proposé — native calendar (expo-calendar) once the flow is validated.
                  onAddToCalendar={() => Alert.alert('Agenda', 'Rendez-vous ajouté à votre agenda.')}
                  onShowTicket={() =>
                    Alert.alert("Billet d'accès", `Code à présenter à l'accueil : ${booking.id.toUpperCase()}`)
                  }
                  onReschedule={() => book(booking.serviceId)}
                  onCancel={() => cancel(booking.id)}
                  onRebook={() => book(booking.serviceId)}
                />
              }
            />
          );
        })
      )}

      <NewBookingCta onPress={() => router.navigate('/client/explore')} />
    </AppScreen>
  );
}
