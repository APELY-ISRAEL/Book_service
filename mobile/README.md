# Mobile — Sérénité RDV (application client)

Application des **clients** : trouver un établissement, réserver un créneau libre, suivre et noter ses rendez-vous.
Toutes les données viennent de l'API ([`../api`](../api/README.md)).

**Technologies :** Expo 58 · React Native 0.88 · Expo Router (routage par fichiers) · TypeScript · Zod · Lucide · police Plus Jakarta Sans.

---

## 1. Lancer l'application

**Prérequis :** Node.js 22, l'API qui tourne, l'application **Expo Go** sur le téléphone.

1. Créer le fichier `mobile/.env` à partir de l'exemple :

   ```bash
   cp .env.example .env
   ```

   Puis y mettre l'adresse de l'API vue depuis le téléphone :

   ```
   EXPO_PUBLIC_API_URL=http://<adresse IP du PC>:3000
   ```

   - Le téléphone et le PC doivent être sur le **même Wi-Fi**, et l'API doit écouter sur `HOST=0.0.0.0` (déjà le cas dans l'exemple de l'API).
   - Pour tester dans le navigateur du PC (touche `w`), `http://localhost:3000` suffit.

2. Installer puis lancer :

   ```bash
   npm install
   ```
   ```bash
   npx expo start
   ```

3. Scanner le QR code avec Expo Go (ou appuyer sur `w` pour l'ouvrir dans le navigateur).

| Commande | Effet |
|---|---|
| `npx expo start` | Lance le serveur Metro (Expo Go, émulateur ou navigateur) |
| `npx expo start --tunnel` | Même chose hors du réseau local (`EXPO_PUBLIC_API_URL` obligatoire) |
| `npx expo lint` | Vérification ESLint |
| `npx tsc --noEmit` | Vérification TypeScript |

---

## 2. Parcours de l'utilisateur

```
Introduction ─► Bienvenue ─► Connexion / Inscription ─► code reçu par e-mail
                                         │
                                         ▼  « Connexion réussie » (bandeau vert)
            ┌──────────── onglets du bas ────────────┐
            │  Explorer   │   Réserver   │  Mes RDV  │
            └────────────────────────────────────────┘
                  ☰ menu de gauche : profil et paramètres
```

### Avant la connexion (`src/app/auth/`)

| Écran | Fichier | Contenu |
|---|---|---|
| Introduction animée | `src/app/aniamtion.tsx` | Présentation au lancement, bouton « Passer » |
| Bienvenue | `auth/welcome.tsx` | Premier lancement : avantages, « Créer un compte » ou « J'ai déjà un compte » |
| Connexion | `auth/login.tsx` | E-mail et mot de passe ; bandeau vert « Connexion réussie » |
| Inscription | `auth/register.tsx` | Nom, e-mail, téléphone, mot de passe (indicateur de force), CGU |
| Code de vérification | `auth/otp.tsx` | Code à 6 chiffres reçu par e-mail pour activer le compte |
| Mot de passe oublié | `auth/email.tsx`, `auth/reset-password.tsx` | Code par e-mail puis nouveau mot de passe |

### Onglets du bas (`src/app/(app)/client/(tabs)/`)

| Onglet | Fichier | Contenu |
|---|---|---|
| **Explorer** | `explore.tsx` | « Autour de vous » (villes qui ont des établissements, filtre par ville), recherche, catégories, réservation rapide du dernier service, établissements recommandés avec leur prochain créneau |
| **Réserver** | `book.tsx` | S'ouvre avec « Voir les créneaux » : choix du jour (14 jours), du professionnel et d'un créneau libre ; alerte possible si rien n'est libre |
| **Mes RDV** | `appointments.tsx` | À venir / historique, statut (en attente, confirmé, refusé…), déplacer, annuler, ajouter à l'agenda du téléphone, laisser un avis |

L'en-tête (menu, titre, cloche des notifications) reste fixe quand on fait défiler la page.

### Menu de gauche (`src/components/navigation/app-drawer-content.tsx`)

| Partie | Contenu |
|---|---|
| En-tête | « Sérénité RDV » et un bouton ✕ pour fermer |
| Carte du client | Photo, nom, e-mail (ouvre le profil) |
| Mon compte | **Profil** (`(app)/profile.tsx`) : bandeau bleu, photo centrée (voir en grand, changer, retirer), informations, mot de passe, suppression du compte |
| Paramètres | **Notifications** (`settings/notification-preferences.tsx` : boîte de réception, push, SMS, e-mail, créneaux libérés) · **Réservations** (`settings/bookings.tsx` : rappels, mes rendez-vous, alertes de créneaux) · **Langue** et **Thème**, choisis directement dans le menu · **Aide et confidentialité** (se déplie : centre d'aide, conditions d'utilisation, confidentialité) |
| Bas du menu | Se déconnecter, numéro de version |

---

## 3. Comment se passe une réservation

1. Le client choisit un service dans **Explorer**, puis « Voir les créneaux ».
2. Il choisit un jour, un professionnel (ou « peu importe ») et un créneau libre. Les créneaux sont calculés par l'API : horaires de l'établissement, fermetures et rendez-vous déjà pris.
3. La demande part avec le statut **« En attente »** : « Demande envoyée. Le professionnel va confirmer votre rendez-vous. »
4. Quand le propriétaire **confirme** ou **refuse** depuis le web, le client reçoit une notification (cloche et boîte de réception).
5. Après le rendez-vous, le client peut laisser un avis dans **Mes RDV**.

Les messages d'erreur de l'API sont traduits en français dans `src/utils/api-error-message.ts` (par exemple « L'établissement est fermé sur ce créneau »).

---

## 4. Organisation du code

```
src/
  app/                 écrans ; chaque fichier est une route (Expo Router)
    auth/              avant la connexion
    (app)/             après la connexion (menu de gauche)
      client/(tabs)/   les trois onglets
      settings/        pages ouvertes depuis le menu
      profile.tsx      profil
  components/          composants par domaine : auth, client, account, navigation, ui
  services/            appels à l'API (auth, catalogue, réservations, notifications…)
  lib/api/client.ts    client HTTP : jeton, renouvellement, paramètre api-version
  providers/           session, notifications, bandeau de succès
  hooks/               useAuth, useApiQuery, useAvatarUpload…
  constants/           couleurs, tailles, typographie (aucune couleur écrite en dur dans les écrans)
  validation/          schémas Zod des formulaires
  types/               types des réponses de l'API
```

La session (jeton d'accès + refresh token) est gardée sur le téléphone ; le jeton est renouvelé automatiquement quand il expire.

---

## 5. Ce qui reste à faire

- **Langue anglaise et thème sombre** : les choix s'affichent dans le menu, mais l'application reste en français et en thème clair.
- **Connexion avec Google** : le bouton existe (`components/auth/social-login.tsx`) et affiche « bientôt disponible ».
- **Notifications push** : demandent un build EAS ; avec Expo Go, l'application utilise la boîte de réception et le bandeau en direct.
- **Publication** : build EAS (Android / iOS) pointant vers l'URL publique de l'API.
- Le fichier de l'introduction s'appelle `aniamtion.tsx` (faute de frappe dans le nom, sans effet sur l'application).
