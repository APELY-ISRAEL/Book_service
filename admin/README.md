# Web — Sérénité RDV (espace propriétaire + console d'administration)

Une seule application Next.js qui contient deux espaces :

- l'**espace propriétaire**, pour les établissements et leur équipe ;
- la **console d'administration**, pour l'équipe de la plateforme.

Next.js 16 · React 19 · Tailwind CSS 4 · shadcn/ui · Recharts. Les données viennent toutes de l'API (`../api`).

## Ce qui est fait

**Espace propriétaire** (`app/(auth-proprio)` et `app/(proprietaire)`)

| Page | Route | Contenu |
|---|---|---|
| Connexion, inscription, activation par code, mot de passe oublié | `/connexion`, `/inscription`, `/activation`, `/mot-de-passe-oublie`, `/nouveau-mot-de-passe` | Comptes propriétaires |
| Invitation | `/invitation?token=…` | Un professionnel rejoint une équipe (lien à usage unique) |
| Tableau de bord | `/dashboard` | Rendez-vous et chiffre d'affaires du jour, du mois, 7 derniers jours, planning du jour, réservations à traiter |
| Agenda & horaires | `/agenda` | Semaine par professionnel, horaires d'ouverture, fermetures |
| Réservations | `/reservations` | **Confirmer** ou **refuser** les demandes, déplacer, annuler, marquer terminé |
| Services & tarifs | `/services` | Prix, durée, professionnels, photos, mise en ligne |
| Équipe | `/equipe` | Membres, rôles, invitations |
| Clients | `/clients` | Fichier client et notes privées |
| Avis | `/avis` | Réponses publiques, signalement |
| Comptabilité | `/comptabilite` | Encaissements du jour (avec ou sans réservation) |
| Abonnement | `/abonnement` | Offres Essentiel, Pro, Réseau |
| Établissement | `/Etablissement` | Fiche visible par les clients, photos |
| Paramètres | `/parametres` | Compte, règles de réservation (dont « Confirmation automatique », désactivée par défaut), notifications, comptabilité |

En haut de page : choix de l'établissement, bouton « Nouveau rendez-vous », notifications.

**Console d'administration** (`app/login`, `app/(dashboard)`…)

| Page | Route |
|---|---|
| Connexion avec double authentification, activation du compte, mot de passe oublié | `/login`, `/activate`, `/forgot-password`, `/reset-password` |
| Vue d'ensemble (indicateurs, réservations par statut, points à surveiller, activité) | `/` |
| Établissements (valider, suspendre, badge vérifié) | `/etablissements` |
| Utilisateurs, propriétaires, réservations | `/users`, `/proprietaires`, `/reservation` |
| Catégories (créées ici, jamais pré-remplies) | `/categories` |
| Abonnements, modération des avis, administrateurs, journal, paramètres | `/abonnements`, `/moderation`, `/admins`, `/journal`, `/settings` |

## Lancer en local

L'API doit tourner (voir `../api`).

```bash
npm install
npm run dev     # http://localhost:3001
```

Fichier `admin/.env.local` (jamais commité) :

```
NEXT_PUBLIC_API_URL=http://localhost:3000
```

| Commande | Effet |
|---|---|
| `npm run dev` | Serveur de développement sur le port 3001 |
| `npm run build` puis `npm start` | Version de production |
| `npm run lint` | ESLint |
| `npx tsc --noEmit` | Vérification TypeScript |

## Organisation

```
app/(auth-proprio)/   pages de connexion des propriétaires
app/(proprietaire)/   espace propriétaire (barre latérale + barre du haut)
app/(dashboard)/      console d'administration
app/login, activate, forgot-password, reset-password   connexion admin
components/proprietaire, components/admin   barres latérales, contextes de session, formulaires
components/ui/        composants shadcn/ui
lib/api.ts            appels à l'API (jeton, rafraîchissement, erreurs)
types/                types des réponses de l'API
```

Les sessions sont gardées dans le `localStorage` (`owner-session`, `admin-session`).

## Ce qu'il reste à faire

- **Connexion avec Google** : le bouton existe (`components/auth/social-login.tsx`) mais n'est pas branché.
- **Paiement des abonnements** en ligne : pas encore proposé.
- **Envoi de photos** : nécessite le stockage S3 / R2 côté API.
- **Mise en ligne** : Vercel, avec `NEXT_PUBLIC_API_URL` = URL publique de l'API.
