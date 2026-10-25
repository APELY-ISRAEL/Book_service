// ─────────────────────────────────────────────────────────────────────────────
// DONNÉES D'EXEMPLE — en attendant l'intégration de l'API.
// Même forme que les réponses de l'API (voir src/types). À supprimer une fois les
// appels branchés dans les écrans src/app/client/* (blocs marqués « API »).
// ─────────────────────────────────────────────────────────────────────────────

import type { Category, RatingSummary, Service, ServiceOffer, Shop, Staff } from '@/types/catalog';

export const CATEGORIES: Category[] = [
  { id: 'cat-hair', name: 'Salon & Coiffure', description: null },
  { id: 'cat-sport', name: 'Coaching sportif', description: null },
  { id: 'cat-study', name: 'Études & Coworking', description: null },
  { id: 'cat-care', name: 'Soins & Bien-être', description: null },
];

const SHOPS: Shop[] = [
  {
    id: 'shop-atelier',
    categoryId: 'cat-hair',
    name: 'Atelier Coiffure & Barbier',
    description: 'Studio Saint-Germain',
    address: '14 rue de Rennes',
    postalCode: '75006',
    ville: 'Paris',
    phone: null,
  },
  {
    id: 'shop-alex',
    categoryId: 'cat-sport',
    name: 'Coach Alex Fitness',
    description: 'Préparateur physique certifié',
    address: '8 rue Oberkampf',
    postalCode: '75011',
    ville: 'Paris',
    phone: null,
  },
  {
    id: 'shop-bu',
    categoryId: 'cat-study',
    name: 'Bibliothèque Sainte-Barbe',
    description: "Box d'étude partagé",
    address: '4 rue Valette',
    postalCode: '75005',
    ville: 'Paris',
    phone: null,
  },
  {
    id: 'shop-zen',
    categoryId: 'cat-care',
    name: 'Institut Zen & Soin',
    description: 'Massages et soins du visage',
    address: '22 rue du Bac',
    postalCode: '75007',
    ville: 'Paris',
    phone: null,
  },
];

const SERVICES: Service[] = [
  { id: 'svc-cut', shopId: 'shop-atelier', name: 'Coupe Homme & Soin Barbe', description: null, price: 35, durationMinutes: 45, isActive: true },
  { id: 'svc-coach', shopId: 'shop-alex', name: 'Séance de coaching privée', description: null, price: 50, durationMinutes: 60, isActive: true },
  { id: 'svc-box', shopId: 'shop-bu', name: 'Salle silence Box #3', description: null, price: 0, durationMinutes: 120, isActive: true },
  { id: 'svc-massage', shopId: 'shop-zen', name: 'Massage relaxant', description: null, price: 65, durationMinutes: 60, isActive: true },
];

const STAFF: Record<string, Staff[]> = {
  'shop-atelier': [
    { id: 'staff-julien', name: 'Julien', role: 'Barbier expert' },
    { id: 'staff-sarah', name: 'Sarah', role: 'Styliste & Coupe' },
  ],
  'shop-alex': [{ id: 'staff-alex', name: 'Alex', role: 'Coach diplômé' }],
  'shop-bu': [],
  'shop-zen': [
    { id: 'staff-lea', name: 'Léa', role: 'Praticienne bien-être' },
    { id: 'staff-ines', name: 'Inès', role: 'Esthéticienne' },
  ],
};

const DETAILS: Record<string, Pick<ServiceOffer, 'distanceMeters' | 'highlights' | 'isVerified'>> = {
  'shop-atelier': { distanceMeters: 450, highlights: ['Annulation gratuite', 'Très demandé'], isVerified: true },
  'shop-alex': { distanceMeters: 1200, highlights: ['Sur mesure', 'Diplômé d’État'], isVerified: true },
  'shop-bu': { distanceMeters: 200, highlights: ['Wi-Fi haut débit', 'Zone silence'], isVerified: false },
  'shop-zen': { distanceMeters: 2300, highlights: ['Nouveau'], isVerified: false },
};

const RATINGS: Record<string, RatingSummary> = {
  'shop-atelier': { averageRating: 4.9, totalReviews: 128 },
  'shop-alex': { averageRating: 5, totalReviews: 84 },
  'shop-bu': { averageRating: 4.8, totalReviews: 340 },
  'shop-zen': { averageRating: null, totalReviews: 0 },
};

export const SERVICE_OFFERS: ServiceOffer[] = SERVICES.map((service) => {
  const shop = SHOPS.find((s) => s.id === service.shopId)!;
  return {
    service,
    shop,
    category: CATEGORIES.find((c) => c.id === shop.categoryId)!,
    rating: RATINGS[shop.id],
    staff: STAFF[shop.id],
    ...DETAILS[shop.id],
  };
});

export function findOffer(serviceId: string | undefined): ServiceOffer | undefined {
  return SERVICE_OFFERS.find((o) => o.service.id === serviceId);
}
