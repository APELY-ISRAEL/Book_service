import type { SubscriptionPlan } from '../entities/index.js';

// ── Subscription plans catalog ──
// Static: shown on the « Choisir une offre » step and enforced by the services.
// TODO: prix, limites et contenu à valider avec le dossier fonctionnel.

export interface PlanDefinition {
  plan: SubscriptionPlan;
  name: string;
  priceMonthly: number;
  currency: string;
  /* null = unlimited */
  maxShops: number | null;
  maxStaff: number | null;
  trialDays: number;
  features: string[];
}

export const PLANS: PlanDefinition[] = [
  {
    plan: 'essentiel',
    name: 'Essentiel',
    priceMonthly: 0,
    currency: 'EUR',
    maxShops: 1,
    maxStaff: 1,
    trialDays: 14,
    features: ['Agenda en ligne', 'Réservations illimitées', 'Rappels par notification'],
  },
  {
    plan: 'pro',
    name: 'Pro',
    priceMonthly: 0,
    currency: 'EUR',
    maxShops: 1,
    maxStaff: 10,
    trialDays: 14,
    features: ['Tout Essentiel', 'Équipe et agenda par professionnel', 'Caisse et statistiques', 'Rappels SMS'],
  },
  {
    plan: 'reseau',
    name: 'Réseau',
    priceMonthly: 0,
    currency: 'EUR',
    maxShops: null,
    maxStaff: null,
    trialDays: 14,
    features: ['Tout Pro', 'Plusieurs établissements', 'Tableau de bord multi-sites'],
  },
];

export function planOf(plan: SubscriptionPlan): PlanDefinition {
  const definition = PLANS.find((candidate) => candidate.plan === plan);
  if (!definition) throw new Error(`Unknown plan ${plan}`);
  return definition;
}
