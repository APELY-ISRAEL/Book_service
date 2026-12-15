import { router } from 'expo-router';
import { CloudOff, SearchX, Store } from 'lucide-react-native';
import { useEffect, useMemo, useState } from 'react';

import { CityPicker } from '@/components/client/explore/city-picker';
import { CategoryFilter } from '@/components/client/explore/category-filter';
import { LocationBar } from '@/components/client/explore/location-bar';
import { QuickRebookCard } from '@/components/client/explore/quick-rebook-card';
import { SearchBar } from '@/components/client/explore/search-bar';
import { ServiceOfferCard } from '@/components/client/explore/service-offer-card';
import { AppScreen } from '@/components/navigation/app-screen';
import { EmptyState } from '@/components/ui/empty-state';
import { LoadingState } from '@/components/ui/loading-state';
import { SectionHeader } from '@/components/ui/section-header';
import { useApiQuery } from '@/hooks/use-api-query';
import { useAuth } from '@/hooks/use-auth';
import { bookingService, listMyAppointments } from '@/services/booking.service';
import { catalogService, getCategories, toOffer } from '@/services/catalog.service';
import type { TimeSlot } from '@/types/booking';
import type { ServiceOffer } from '@/types/catalog';
import { addDays, isSameDay } from '@/utils/format';

/** How far the « Dispo … » badge looks for the next free slot. */
const NEXT_SLOT_DAYS = 7;

async function loadOffers(): Promise<ServiceOffer[]> {
  const { data } = await catalogService.listServices();
  const offers = await Promise.all(data.map((service) => toOffer(service).catch(() => null)));
  // Only shops validated by the platform take bookings.
  return offers.filter((o): o is ServiceOffer => o !== null && o.shop.status === 'active');
}

/** First free slot of the service in the next days, day by day. */
async function findNextSlot(serviceId: string): Promise<{ next?: TimeSlot }> {
  const today = new Date();
  for (let i = 0; i < NEXT_SLOT_DAYS; i++) {
    const { slots } = await bookingService.getSlots(serviceId, addDays(today, i));
    if (slots.length > 0) return { next: slots[0] };
  }
  return {};
}

export default function ExploreScreen() {
  const { user } = useAuth();
  const [search, setSearch] = useState('');
  const [categoryId, setCategoryId] = useState<string | null>(null);
  const [todayOnly, setTodayOnly] = useState(false);
  const [city, setCity] = useState<string | null>(null);
  const [cityPickerOpen, setCityPickerOpen] = useState(false);
  const [slots, setSlots] = useState<Record<string, { next?: TimeSlot }>>({});

  const categories = useApiQuery(getCategories, []);
  const offers = useApiQuery(loadOffers, [], { reloadOnFocus: true });
  const lastCompleted = useApiQuery(
    () => listMyAppointments({ status: 'COMPLETED', limit: 1 }).then((list) => list[0] ?? null),
    [],
    { reloadOnFocus: true },
  );

  // Slots fill in after the cards: one call per service and day.
  useEffect(() => {
    let cancelled = false;
    for (const { service } of offers.data ?? []) {
      findNextSlot(service.id)
        .then((result) => !cancelled && setSlots((current) => ({ ...current, [service.id]: result })))
        .catch(() => undefined);
    }
    return () => {
      cancelled = true;
    };
  }, [offers.data]);

  const shown = useMemo(() => {
    const query = search.trim().toLowerCase();
    return (offers.data ?? [])
      .map((offer) => ({ offer, nextSlot: slots[offer.service.id]?.next }))
      .filter(
        ({ offer: { service, shop, category }, nextSlot }) =>
          (categoryId === null || category.id === categoryId) &&
          (city === null || shop.ville === city) &&
          (!todayOnly || (nextSlot && isSameDay(new Date(nextSlot.startAt), new Date()))) &&
          (query === '' || `${service.name} ${shop.name} ${category.name}`.toLowerCase().includes(query)),
      );
  }, [offers.data, slots, search, categoryId, todayOnly, city]);

  // Cities of the partner shops, with their number of prestations.
  const cities = useMemo(() => {
    const counts = new Map<string, number>();
    for (const { shop } of offers.data ?? []) counts.set(shop.ville, (counts.get(shop.ville) ?? 0) + 1);
    return [...counts].map(([name, count]) => ({ name, count })).sort((a, b) => a.name.localeCompare(b.name, 'fr'));
  }, [offers.data]);

  // Starts on the client's city when the platform covers it.
  const [cityInitialized, setCityInitialized] = useState(false);
  if (!cityInitialized && offers.data) {
    setCityInitialized(true);
    if (user?.city && cities.some((c) => c.name === user.city)) setCity(user.city);
  }

  const book = (serviceId: string) => router.navigate({ pathname: '/client/book', params: { serviceId } });

  const resetFilters = () => {
    setSearch('');
    setCategoryId(null);
    setTodayOnly(false);
    setCity(null);
  };

  const renderOffers = () => {
    if (offers.loading) return <LoadingState message="Recherche des prestations…" />;
    if (offers.error && !offers.data) {
      return (
        <EmptyState
          icon={CloudOff}
          title="Chargement impossible"
          message={offers.error}
          actionLabel="Réessayer"
          onAction={offers.reload}
        />
      );
    }
    if (offers.data?.length === 0) {
      return (
        <EmptyState
          icon={Store}
          title="Aucune prestation pour l'instant"
          message="Les établissements partenaires apparaîtront ici dès leur validation."
        />
      );
    }
    if (shown.length === 0) {
      return (
        <EmptyState
          icon={SearchX}
          title="Aucun résultat"
          message="Essayez un autre mot-clé, une autre ville, une autre catégorie ou retirez le filtre « aujourd'hui »."
          actionLabel="Réinitialiser"
          onAction={resetFilters}
        />
      );
    }
    return shown.map(({ offer, nextSlot }) => (
      <ServiceOfferCard key={offer.service.id} offer={offer} nextSlot={nextSlot} onBook={() => book(offer.service.id)} />
    ));
  };

  return (
    <AppScreen title="Explorer">
      <LocationBar city={city} onPressCity={() => setCityPickerOpen(true)} />
      <CityPicker
        visible={cityPickerOpen}
        cities={cities}
        value={city}
        onChange={setCity}
        onClose={() => setCityPickerOpen(false)}
      />

      <SearchBar
        value={search}
        onChange={setSearch}
        todayOnly={todayOnly}
        onToggleTodayOnly={() => setTodayOnly((v) => !v)}
      />

      {(categories.data?.length ?? 0) > 0 && (
        <>
          <SectionHeader title="Catégories populaires" aside="Glisser pour voir tout" />
          <CategoryFilter categories={categories.data ?? []} value={categoryId} onChange={setCategoryId} />
        </>
      )}

      {lastCompleted.data && (
        <QuickRebookCard
          appointment={lastCompleted.data}
          onRebook={() => book(lastCompleted.data!.booking.serviceId)}
        />
      )}

      <SectionHeader
        title="Recommandés pour vous"
        aside={offers.data ? `${shown.length} résultat${shown.length > 1 ? 's' : ''}` : undefined}
      />

      {renderOffers()}
    </AppScreen>
  );
}
