# Mobile — Sérénité RDV (application client)

Application des clients : trouver un service, réserver un créneau libre, suivre ses rendez-vous.
Expo 58 · React Native · Expo Router · TypeScript. Les données viennent de l'API (`../api`).

## Ce qui est fait

| Écran | Fichier | Contenu |
|---|---|---|
| Introduction animée | `src/app/aniamtion.tsx` | À chaque lancement, « Passer » pour continuer |
| Bienvenue | `src/app/auth/welcome.tsx` | Premier lancement |
| Connexion, inscription | `auth/login.tsx`, `auth/register.tsx` | E-mail et mot de passe, force du mot de passe, CGU |
| Code de vérification | `auth/otp.tsx` | Code à 6 chiffres reçu par e-mail |
| Mot de passe oublié | `auth/email.tsx`, `auth/reset-password.tsx` | Code puis nouveau mot de passe |
| Explorer | `(app)/client/(tabs)/explore.tsx` | Ville, recherche, catégories, réservation rapide, recommandations |
| Réserver | `(app)/client/(tabs)/book.tsx` | Jour, professionnel, créneau libre ; alerte si aucun créneau |
| Mes RDV | `(app)/client/(tabs)/appointments.tsx` | À venir / historique, statut, modifier, annuler, ajouter à l'agenda, noter |
| Menu, profil | `(app)/profile.tsx` | Informations, photo, mot de passe |
| Paramètres | `(app)/settings/` | Notifications, rappels et confirmation de présence, alertes de créneaux, aide et mentions |

**Réservation :** la demande part avec le statut « En attente ». Le message « Demande envoyée. Le professionnel va confirmer votre rendez-vous. » s'affiche, puis le client est prévenu quand le propriétaire confirme ou refuse.

Barre d'onglets : l'onglet actif est signalé par la couleur de son icône. Police Plus Jakarta Sans, icônes Lucide.

## Lancer en local

L'API doit tourner et être joignable depuis le téléphone (`HOST=0.0.0.0`).

```bash
npm install
npx expo start      # scanner le QR code avec Expo Go
```

Fichier `mobile/.env` :

```
EXPO_PUBLIC_API_URL=http://<adresse IP du PC>:3000
```

Le téléphone et le PC doivent être sur le même réseau Wi-Fi. Avec `npx expo start --tunnel`, renseigner obligatoirement cette variable.

| Commande | Effet |
|---|---|
| `npx expo start` | Lance Metro (Expo Go, émulateur ou `w` pour le navigateur) |
| `npx expo lint` | ESLint |
| `npx tsc --noEmit` | Vérification TypeScript |

## Organisation

```
src/app/          écrans (routage par fichiers d'Expo Router)
src/components/   composants par domaine (auth, client, account, navigation, ui…)
src/services/     appels à l'API (auth, réservations, établissements…)
src/providers/    session et état global
src/constants/    couleurs, tailles, typographie
src/validation/   schémas des formulaires
```

## Ce qu'il reste à faire

- **Connexion avec Google** : le bouton « Continuer avec Google » existe (`components/auth/social-login.tsx`), il affiche « bientôt disponible ».
- **Notifications push** : nécessitent un build EAS ; avec Expo Go, l'application utilise la boîte de réception et le bandeau en direct.
- **Publication** : build EAS (Android / iOS) qui pointe vers l'URL publique de l'API.
- Le fichier de l'écran d'introduction s'appelle `aniamtion.tsx` (faute de frappe dans le nom, sans effet sur l'application).
