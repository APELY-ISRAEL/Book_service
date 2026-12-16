# Web — Sérénité RDV (espace propriétaire + console d'administration)

Une seule application Next.js qui contient **deux espaces** :

- l'**espace propriétaire**, pour les établissements et leur équipe ;
- la **console d'administration**, pour l'équipe de la plateforme.

Toutes les données viennent de l'API ([`../api`](../api/README.md)).

**Technologies :** Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS 4 · shadcn/ui · Sonner (messages de confirmation) · Recharts (graphiques) · Lucide.

---

## 1. Lancer l'application

**Prérequis :** Node.js 22 et l'API qui tourne.

1. Créer le fichier `admin/.env.local` à partir de l'exemple (il pointe vers l'API locale, `http://localhost:3000`) :

   ```bash
   cp .env.example .env.local
   ```

2. Installer puis lancer :

   ```bash
   npm install
   ```
   ```bash
   npm run dev
   ```

3. Ouvrir http://localhost:3001 :
   - espace propriétaire : http://localhost:3001/connexion
   - console d'administration : http://localhost:3001/login, avec `admin@serenite-rdv.local` / `Admin1234!` (compte créé par `npm run db:seed` dans l'API)

| Commande | Effet |
|---|---|
| `npm run dev` | Serveur de développement sur le port 3001 |
| `npm run build` puis `npm start` | Version de production |
| `npm run lint` | Vérification ESLint |
| `npx tsc --noEmit` | Vérification TypeScript |

---

## 2. Espace propriétaire

Pages de connexion dans `app/(auth-proprio)/`, pages de l'espace dans `app/(proprietaire)/`.

| Page | Route | Contenu |
|---|---|---|
| Connexion, inscription guidée, activation par code, mot de passe oublié | `/connexion`, `/inscription`, `/activation`, `/mot-de-passe-oublie`, `/nouveau-mot-de-passe` | Comptes propriétaires |
| Invitation | `/invitation?token=…` | Un professionnel rejoint une équipe (lien à usage unique) |
| Tableau de bord | `/dashboard` | Rendez-vous et chiffre d'affaires du jour et du mois, 7 derniers jours, planning du jour, demandes à traiter |
| Agenda & horaires | `/agenda` | Semaine par professionnel, horaires d'ouverture, fermetures exceptionnelles |
| Réservations | `/reservations` | **Confirmer** ou **refuser** les demandes, déplacer, annuler, marquer terminé, encaisser |
| Services & tarifs | `/services` | Prix, durée, professionnels, photos, mise en ligne |
| Équipe | `/equipe` | Membres, rôles, invitations |
| Clients | `/clients` | Fichier client et notes privées |
| Avis | `/avis` | Réponses publiques, signalement |
| Comptabilité | `/comptabilite` | Encaissements (avec ou sans réservation) |
| Abonnement | `/abonnement` | Offres Essentiel, Pro, Réseau |
| Établissement | `/Etablissement` | Fiche visible par les clients, photos |
| Paramètres | `/parametres` | Compte, affichage (langue, thème), règles de réservation (dont « Confirmation automatique », désactivée par défaut), notifications, comptabilité |

En haut de chaque page : choix de l'établissement, bouton « Nouveau rendez-vous », notifications.

---

## 3. Console d'administration

Pages dans `app/(dashboard)/` ; connexion dans `app/login`, `app/activate`, `app/forgot-password`, `app/reset-password`.

| Page | Route | Contenu |
|---|---|---|
| Connexion | `/login` | Mot de passe puis code de double authentification (TOTP) |
| Activation, mot de passe oublié | `/activate`, `/forgot-password`, `/reset-password` | Lien reçu par e-mail |
| Vue d'ensemble | `/` | Indicateurs, réservations par statut, points à surveiller, activité récente |
| Établissements | `/etablissements` | Valider, suspendre, badge « vérifié » |
| Utilisateurs, propriétaires, réservations | `/users`, `/proprietaires`, `/reservation` | Consultation, activation / désactivation des comptes |
| Catégories | `/categories` | Créées ici par les admins (jamais pré-remplies) |
| Abonnements | `/abonnements` | Suivi des offres des propriétaires |
| Modération | `/moderation` | Avis signalés : conserver ou retirer |
| Administrateurs | `/admins` | Invitations, rôles, sessions actives |
| Journal | `/journal` | Historique des actions des admins |
| Paramètres | `/settings` | Compte, affichage (langue, thème), sécurité (2FA, sessions), paramètres de la plateforme |

---

## 4. Retours à l'utilisateur

- Chaque action réussie (enregistrement, création, suppression, confirmation d'une réservation, invitation…) affiche un **message vert** en haut de l'écran (composant shadcn `components/ui/sonner.tsx`, monté dans `app/layout.tsx`).
- La connexion réussie affiche « Connexion réussie », côté propriétaire comme côté admin.
- Les actions lourdes (supprimer un établissement, un compte ou un administrateur, résilier l'abonnement) demandent d'abord une confirmation dans une fenêtre (`AlertDialog` de shadcn).
- Les erreurs de l'API sont traduites en français par `errorMessage()` dans `lib/api.ts`.

---

## 5. Organisation du code

```
app/
  (auth-proprio)/      connexion des propriétaires
  (proprietaire)/      espace propriétaire (barre latérale + barre du haut)
  (dashboard)/         console d'administration
  login, activate, forgot-password, reset-password   connexion admin
  layout.tsx           police, messages de confirmation
components/
  proprietaire/, admin/   barres latérales, contextes de session, formulaires
  auth/                formulaires de connexion
  display-preferences-card.tsx   carte « Affichage » (langue, thème)
  ui/                  composants shadcn/ui
lib/api.ts             appels à l'API (jeton, renouvellement, erreurs)
lib/use-api.ts         chargement des données dans les pages
types/                 types des réponses de l'API
```

Les sessions sont gardées dans le `localStorage` (`owner-session`, `admin-session`).

---

## 6. Ce qui reste à faire

- **Langue anglaise et thème sombre** : les choix s'affichent dans *Paramètres › Affichage*, mais l'interface reste en français et en thème clair.
- **Connexion avec Google** : le bouton existe (`components/auth/social-login.tsx`) mais n'est pas branché.
- **Paiement des abonnements** en ligne : pas encore proposé.
- **Envoi de photos** : nécessite le stockage S3 / R2 côté API.
- **Mise en ligne** : Vercel, avec `NEXT_PUBLIC_API_URL` = URL publique de l'API.
