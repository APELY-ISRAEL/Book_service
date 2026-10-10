# API booking_service

API backend du projet **booking_service**, construite avec **Fastify** et **TypeScript**, avec une base **PostgreSQL** locale et **Drizzle ORM**.

## Démarrage rapide

```bash
# 1. Démarrer PostgreSQL (après un redémarrage de WSL)
sudo service postgresql start

# 2. Installer les dépendances
npm install

# 3. Créer le fichier .env à partir du modèle
cp .env.example .env

# 4. Appliquer les migrations sur la base
npm run db:migrate

# 5. Lancer le serveur en mode développement (rechargement automatique)
npm run dev

# L'API tourne sur http://localhost:3000 par défaut
```

## Dépendances

À installer si elles ne sont pas déjà dans `package.json` :

```bash
npm install fastify drizzle-orm pg dotenv zod
npm install -D typescript tsx drizzle-kit @types/node @types/pg
```

## Scripts

| Commande | Description |
|---|---|
| `npm run dev` | Démarre le serveur avec rechargement à chaud (`tsx watch`) |
| `npm run build` | Compile le TypeScript vers `dist/` |
| `npm start` | Exécute la version compilée (`dist/server.js`) |
| `npm run db:generate` | Génère un fichier de migration SQL à partir des changements de `schema.ts` |
| `npm run db:migrate` | Applique les migrations en attente sur la base |
| `npm run db:studio` | Ouvre Drizzle Studio (navigateur de base de données visuel) |

## Variables d'environnement

Elles sont définies dans le fichier `.env` (à la racine de `api/`, **jamais envoyé sur GitHub**). `.env.example` sert de modèle sans valeurs réelles.

| Variable | Par défaut | Description |
|---|---|---|
| `PORT` | `3000` | Port du serveur |
| `DATABASE_URL` | — | Chaîne de connexion PostgreSQL |
| `NODE_ENV` | `development` | Environnement d'exécution |

Exemple de `.env` (connexion locale, sans mot de passe) :

```
DATABASE_URL=postgresql://israel@localhost:5432/booking_service
PORT=3000
NODE_ENV=development
```

## Base de données

L'API utilise **PostgreSQL** en local, avec **Drizzle ORM** pour des requêtes typées. Le schéma est défini dans `src/db/schema.ts`, qui est la seule source de vérité.

| Élément | Valeur |
|---|---|
| Base | `booking_service` |
| Utilisateur | `israel` |
| Mot de passe | aucun (connexions locales en mode `trust` dans `pg_hba.conf`) |
| Hôte / port | `localhost` / `5432` |

Créer la base si elle n'existe pas encore :

```bash
sudo -u postgres createdb -O israel booking_service
```

> Le mode sans mot de passe ne convient qu'à une machine de développement. Ne l'utilise jamais sur un serveur partagé ou public.

### Interagir avec la base

**Option 1 : `psql`**

```bash
psql -h localhost -U israel -d booking_service
```

| Commande `psql` | Effet |
|---|---|
| `\dt` | Liste les tables |
| `\d nom_table` | Structure d'une table |
| `\l` | Liste des bases |
| `\q` | Quitter |

**Option 2 : Drizzle Studio**

```bash
npm run db:studio
```

Ouvre une interface web pour parcourir les tables et modifier des lignes.

## Migrations

Le schéma Drizzle (`src/db/schema.ts`) est la source de vérité. Les migrations font passer la base d'un état du schéma à un autre.

```bash
# 1. Modifier src/db/schema.ts (ajouter, retirer ou modifier des colonnes ou des tables)

# 2. Générer une migration (compare schema.ts avec l'état de la base)
npm run db:generate
# → crée un fichier SQL daté dans ./drizzle/

# 3. Relire le SQL généré
cat drizzle/*.sql

# 4. Appliquer les migrations en attente
npm run db:migrate
```

### Règles de migration

| Règle | Justification |
|---|---|
| Ne jamais modifier à la main les fichiers de `./drizzle/` | Drizzle Kit suit l'état appliqué ; une modification manuelle provoque une dérive |
| Toujours générer les migrations à partir des changements de `src/db/schema.ts` | `schema.ts` est la source de vérité |
| Versionner les fichiers de migration dans Git | Permet des déploiements reproductibles |
| Un seul changement logique par migration | Simplifie les retours en arrière et les relectures |

### Changements destructifs

Pour renommer une colonne, changer son type ou la supprimer, procéder en plusieurs migrations :

- **Renommer** : ajouter la nouvelle colonne, migrer les données, puis supprimer l'ancienne (deux migrations distinctes).
- **Changer de type** : ajouter une colonne avec le nouveau type, recopier les données, échanger, puis supprimer l'ancienne.
- **Supprimer** : vérifier qu'aucun code ne référence la colonne, puis générer la migration.

## Structure du projet

Les dossiers marqués *(à créer)* seront ajoutés au fil du développement.

```
api/
  src/
    server.ts            # Point d'entrée de l'application Fastify
    config/
      env.ts             # Lecture et validation des variables d'environnement
    db/
      index.ts           # Client Drizzle
      schema.ts          # Définition des tables (source de vérité)
    entities/            # Types issus du schéma (InferSelectModel) (à créer)
    contracts/
      v1/                # Schémas Zod des requêtes et réponses (à créer)
    controllers/         # Déclaration des routes, un fichier par domaine (à créer)
    services/            # Logique métier (à créer)
    repositories/        # Accès aux données (à créer)
  drizzle/               # Migrations SQL générées
  drizzle.config.ts      # Configuration de Drizzle Kit
  tsconfig.json          # Configuration TypeScript
  .env                   # Valeurs locales (non versionné)
  .env.example           # Modèle des variables d'environnement
```

## Architecture

Les données sont organisées en couches. Une requête traverse :

```
controller  →  service  →  repository  →  base de données
```

- **Controllers** : enregistrent les routes Fastify et valident les entrées avec les contrats.
- **Services** : contiennent les règles métier.
- **Repositories** : seul endroit où l'on parle à la base, via Drizzle.
- **Entités** : types TypeScript déduits automatiquement du schéma, sans les écrire à la main.
- **Contrats** : schémas Zod des corps de requête et des réponses, séparés des entités pour ne pas exposer la structure interne de la base.

```ts
// src/entities/booking.entity.ts
import type { InferSelectModel } from 'drizzle-orm';
import { bookings } from '../db/schema.js';

export type BookingEntity = InferSelectModel<typeof bookings>;
```

Les imports entre fichiers du projet se terminent par `.js` (`module: NodeNext`), même si les fichiers sources sont en `.ts`.

### Ajouter un champ à une table

1. Modifier la table dans `src/db/schema.ts`.
2. `npm run db:generate`, puis relire le SQL généré.
3. `npm run db:migrate`.
4. Le type d'entité se met à jour tout seul.
5. Mettre à jour les contrats si le champ est exposé par l'API.

### Ajouter une nouvelle table

1. Ajouter la table dans `src/db/schema.ts`.
2. Créer `src/entities/<nom>.entity.ts` avec `InferSelectModel`.
3. Créer les contrats `src/contracts/v1/<nom>/<nom>.requests.ts` et `<nom>.responses.ts`.
4. Créer le repository, le service et le controller correspondants.
5. `npm run db:generate`, puis `npm run db:migrate`.