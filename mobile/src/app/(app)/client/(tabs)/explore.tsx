import { router } from 'expo-router';
import { SearchX } from 'lucide-react-native';
import { useMemo, useState } from 'react';
import { Alert } from 'react-native';

import { CategoryFilter } from '@/components/client/explore/category-filter';
import { CustomAlertCard } from '@/components/client/explore/custom-alert-card';
import { LocationBar } from '@/components/client/explore/location-bar';
import { QuickRebookCard } from '@/components/client/explore/quick-rebook-card';
import { SearchBar } from '@/components/client/explore/search-bar';
import { ServiceOfferCard } from '@/components/client/explore/service-offer-card';
import { AppScreen } from '@/components/navigation/app-screen';
import { EmptyState } from '@/components/ui/empty-state';
import { SectionHeader } from '@/components/ui/section-header';
// API — GET /categories, GET /services?search=…, then the shop, rating and next slot of each service.
import { getFreeSlots, getNextFreeSlot, LAST_COMPLETED } from '@/mocks/bookings';
import { CATEGORIES, SERVICE_OFFERS } from '@/mocks/catalog';
import { CURRENT_USER } from '@/mocks/user';
import { isSameDay } from '@/utils/format';

export default function ExploreScreen() {
  const [search, setSearch] = useState('');
  const [categoryId, setCategoryId] = useState<string | null>(null);
  const [todayOnly, setTodayOnly] = useState(false);
  const [alertActive, setAlertActive] = useState(false);

  const offers = useMemo(() => {
    const query = search.trim().toLowerCase();
    return SERVICE_OFFERS.map((offer) => ({ offer, nextSlot: getNextFreeSlot(offer.service.id) })).filter(
      ({ offer: { service, shop, category }, nextSlot }) =>
        (categoryId === null || category.id === categoryId) &&
        (!todayOnly || (nextSlot && isSameDay(new Date(nextSlot.startAt), new Date()))) &&
        (query === '' || `${service.name} ${shop.name} ${category.name}`.toLowerCase().includes(query)),
    );
  }, [search, categoryId, todayOnly]);

  const availableToday = SERVICE_OFFERS.reduce((total, o) => total + getFreeSlots(o.service.id, new Date()).length, 0);

  const book = (serviceId: string) => router.navigate({ pathname: '/client/book', params: { serviceId } });

  return (
    <AppScreen title="Explorer">
      <LocationBar
        city={CURRENT_USER.city}
        availableCount={availableToday}
        onPressCity={() => Alert.alert('Ville', 'Le choix de la ville arrive bientôt.')}
      />

      <SearchBar
        value={search}
        onChange={setSearch}
        todayOnly={todayOnly}
        onToggleTodayOnly={() => setTodayOnly((v) => !v)}
      />

      <SectionHeader title="Catégories populaires" aside="Glisser pour voir tout" />
      <CategoryFilter categories={CATEGORIES} value={categoryId} onChange={setCategoryId} />

      {LAST_COMPLETED && <QuickRebookCard appointment={LAST_COMPLETED} onRebook={() => book(LAST_COMPLETED.booking.serviceId)} />}

      <SectionHeader title="Recommandés pour vous" aside={`${offers.length} résultat${offers.length > 1 ? 's' : ''}`} />

      {offers.length === 0 ? (
        <EmptyState
          icon={SearchX}
          title="Aucun résultat"
          message="Essayez un autre mot-clé, une autre catégorie ou retirez le filtre « aujourd'hui »."
          actionLabel="Réinitialiser"
          onAction={() => {
            setSearch('');
            setCategoryId(null);
            setTodayOnly(false);
          }}
        />
      ) : (
        offers.map(({ offer, nextSlot }) => (
          <ServiceOfferCard key={offer.service.id} offer={offer} nextSlot={nextSlot} onBook={() => book(offer.service.id)} />
        ))
      )}

      <CustomAlertCard active={alertActive} onActivate={() => setAlertActive(true)} />
    </AppScreen>
  );
}
