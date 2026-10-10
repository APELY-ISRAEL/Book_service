# Booking API — Plateforme de réservation de services

API REST permettant de mettre en relation des clients avec des boutiques et des prestataires de services. Les clients peuvent rechercher des établissements, consulter leurs prestations et demander des réservations. Les propriétaires peuvent gérer leurs boutiques, leurs services et les demandes reçues.

Le projet est développé en commençant par le backend. Une application mobile React Native sera intégrée dans une prochaine étape.

## Objectifs du projet

- Concevoir une API REST structurée et maintenable.
- Mettre en place une authentification sécurisée.
- Gérer les rôles et les autorisations.
- Concevoir une base de données relationnelle avec PostgreSQL.
- Utiliser Drizzle ORM et Drizzle Kit pour accéder à la base et gérer les migrations.
- Gérer les disponibilités et éviter les doubles réservations.
- Préparer l'intégration future d'une application mobile.

## Stack technique

| Technologie | Rôle |
|---|---|
| Node.js | Environnement d'exécution |
| TypeScript | Typage statique |
| Fastify | Serveur et API REST |
| PostgreSQL | Base de données relationnelle |
| Drizzle ORM | Accès à la base de données |
| Drizzle Kit | Migrations et gestion du schéma |
| Zod | Validation des données |
| JWT | Authentification par jeton |
| bcryptjs | Hachage des mots de passe |
| Git et GitHub | Versionnement du code |
| Postman ou Bruno | Tests des endpoints |

### Application mobile prévue

- React Native
- Expo
- TypeScript

## Fonctionnalités prévues

### 1. Authentification et utilisateurs

- Inscription et connexion.
- Hachage des mots de passe.
- Authentification par JWT.
- Consultation et modification du profil.
- Gestion des rôles : `CLIENT` et `SHOP_OWNER`.

### 2. Boutiques

- Création et modification d'une boutique.
- Consultation des informations d'un établissement.
- Gestion des coordonnées géographiques.
- Recherche de boutiques.
- Consultation des boutiques à proximité.

### 3. Services

- Création et modification des prestations.
- Définition des prix et de la durée.
- Consultation des services proposés par une boutique.
- Activation et désactivation des prestations.

### 4. Réservations

- Consultation des créneaux disponibles.
- Création d'une demande de réservation.
- Acceptation ou refus d'une demande par le propriétaire.
- Annulation d'une réservation selon les règles définies.
- Consultation de l'historique des réservations.
- Prévention des doubles réservations.

### 5. Évolutions possibles

- Avis et notes des clients.
- Notifications de changement de statut.
- Recherche avancée par distance, prix et catégorie.
- Carte interactive.
- Tableau de bord pour les propriétaires.
- Assistant IA pour rechercher des services en langage naturel.

## Architecture du projet

```text
Application mobile (React Native + Expo)
                 |
                 v
          API REST Fastify
                 |
                 v
       Validation avec Zod
                 |
                 v
       Modules métier TypeScript
                 |
                 v
           Drizzle ORM
                 |
                 v
          PostgreSQL
```

Le backend est responsable de la validation des données, de l'authentification, des autorisations et des règles métier. L'application mobile communiquera avec lui par des requêtes HTTP.

## Structure du backend

```text
booking-api/
├── src/
│   ├── config/
│   │   └── env.ts
│   ├── db/
│   │   ├── index.ts
│   │   └── schema.ts
│   ├── modules/
│   │   ├── auth/
│   │   ├── users/
│   │   ├── shops/
│   │   ├── services/
│   │   └── bookings/
│   ├── plugins/
│   ├── app.ts
│   └── server.ts
├── drizzle/
├── .env.example
├── .gitignore
├── drizzle.config.ts
├── package.json
├── tsconfig.json
└── README.md
```

Les modules seront développés progressivement afin de séparer les responsabilités et de faciliter les tests et la maintenance.

## Prérequis

- Node.js en version LTS.
- npm.
- PostgreSQL.
- WSL 2 avec Ubuntu sous Windows, ou un environnement Linux équivalent.
- Git.
- Un outil de test d'API comme Postman ou Bruno.

## Installation

### 1. Cloner le dépôt

```bash
git clone <URL_DU_DEPOT>
cd booking-api
```

### 2. Installer les dépendances

```bash
npm install
```

### 3. Configurer PostgreSQL

Créer un utilisateur et une base de données dédiés au projet.

```sql
CREATE USER booking_user WITH PASSWORD 'CHANGE_ME';
CREATE DATABASE booking_db OWNER booking_user;
```

Ces commandes peuvent être exécutées dans le client PostgreSQL `psql` avec un compte autorisé à créer des utilisateurs et des bases.

### 4. Configurer les variables d'environnement

Créer un fichier `.env` à partir de `.env.example`.

```dotenv
NODE_ENV=development
PORT=3000
HOST=0.0.0.0

DATABASE_URL=postgresql://booking_user:CHANGE_ME@localhost:5432/booking_db

JWT_SECRET=REPLACE_WITH_A_LONG_RANDOM_SECRET
```

Remplacer les valeurs d'exemple par les valeurs locales appropriées. Le secret JWT doit être suffisamment long, aléatoire et conservé confidentiel.

Ne jamais publier le fichier `.env` sur GitHub.

### 5. Préparer la base de données

Après la configuration de Drizzle et la création du schéma :

```bash
npm run db:generate
npm run db:migrate
```

Pour ouvrir l'interface de consultation de la base :

```bash
npm run db:studio
```

### 6. Démarrer le serveur

En développement :

```bash
npm run dev
```

Après compilation :

```bash
npm run build
npm start
```

L'adresse locale de l'API sera, par défaut :

```text
http://localhost:3000
```

L'API doit être configurée et démarrée avant de pouvoir utiliser les routes métier.

## Endpoints prévus

Le préfixe des routes sera `/api/v1`.

| Méthode | Endpoint | Description |
|---|---|---|
| GET | `/health` | Vérifier l'état du serveur |
| POST | `/api/v1/auth/register` | Inscrire un utilisateur |
| POST | `/api/v1/auth/login` | Connecter un utilisateur |
| GET | `/api/v1/users/me` | Consulter son profil |
| PATCH | `/api/v1/users/me` | Modifier son profil |
| POST | `/api/v1/shops` | Créer une boutique |
| GET | `/api/v1/shops` | Rechercher des boutiques |
| GET | `/api/v1/shops/:id` | Consulter une boutique |
| PATCH | `/api/v1/shops/:id` | Modifier sa boutique |
| POST | `/api/v1/shops/:shopId/services` | Ajouter une prestation |
| GET | `/api/v1/shops/:shopId/services` | Lister les prestations |
| POST | `/api/v1/bookings` | Créer une réservation |
| GET | `/api/v1/bookings/me` | Consulter ses réservations |
| PATCH | `/api/v1/bookings/:id/status` | Modifier le statut d'une réservation |

Ces endpoints constituent la cible fonctionnelle du projet. Ils seront implémentés progressivement ; ils ne sont pas tous disponibles dès l'initialisation.

## Modèle de données envisagé

Les principales entités seront :

- **users** : comptes, identifiants et rôles.
- **shops** : établissements et coordonnées.
- **services** : prestations, prix et durées.
- **availability** : horaires et créneaux disponibles.
- **bookings** : réservations, dates et statuts.
- **reviews** : avis et notes, dans une évolution ultérieure.

Les relations, contraintes d'intégrité et règles de réservation seront définies dans le schéma PostgreSQL.

## Sécurité

- Les mots de passe ne sont jamais stockés en clair.
- Les variables sensibles sont conservées dans l'environnement du backend.
- Les données reçues sont validées côté serveur.
- Les routes privées nécessitent une authentification.
- Un propriétaire ne peut gérer que les boutiques qu'il est autorisé à administrer.
- Les règles de réservation sont vérifiées côté serveur.
- Les contraintes et transactions de la base protègent l'intégrité des réservations.

## Tests

Les endpoints seront testés avec Postman ou Bruno.

Les tests automatisés pourront couvrir :

- L'inscription et la connexion.
- Les autorisations par rôle.
- La création et la modification des boutiques.
- La validation des données.
- La création et l'annulation des réservations.
- Les conflits de créneaux.
- Les erreurs et les réponses HTTP.

## Feuille de route

- [ ] Initialiser le backend TypeScript et Fastify.
- [ ] Configurer PostgreSQL et Drizzle ORM.
- [ ] Créer les premières migrations.
- [ ] Implémenter l'inscription et la connexion.
- [ ] Mettre en place les rôles et les autorisations.
- [ ] Implémenter les boutiques et les services.
- [ ] Gérer les disponibilités et les réservations.
- [ ] Ajouter les tests automatisés.
- [ ] Préparer le déploiement du backend.
- [ ] Développer l'application mobile React Native + Expo.
- [ ] Connecter l'application mobile à l'API.
- [ ] Ajouter les fonctionnalités avancées.

## Contribution

Les améliorations, corrections et suggestions sont les bienvenues. Pour toute contribution, créer une branche dédiée et proposer une pull request.

## Licence

La licence sera définie avant la publication du projet.
