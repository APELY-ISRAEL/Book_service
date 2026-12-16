# API — Sérénité RDV

API REST commune à l'**application mobile** (clients) et à l'**application web** (propriétaires et administrateurs).
Elle porte toutes les règles métier : comptes, établissements, créneaux, réservations, avis, notifications et administration.

**Technologies :** Node.js 22 · Fastify 5 · TypeScript · Zod 4 (validation) · PostgreSQL 17 · Drizzle ORM · JWT · Swagger (documentation) · Brevo / Resend (e-mails) · S3 / Cloudflare R2 (photos).

---

## 1. Lancer l'API

**Prérequis :** Node.js 22 et PostgreSQL 17 (par exemple avec Docker).

1. Démarrer PostgreSQL :

   ```bash
   docker run -d --name postgres-dev --restart unless-stopped -p 127.0.0.1:5432:5432 -e POSTGRES_PASSWORD=postgres postgres:17
   ```

2. Créer le fichier `api/.env` à partir de l'exemple (les valeurs fournies suffisent en local) :

   ```bash
   cp .env.example .env
   ```

3. Installer, créer les tables, ajouter les données de départ, lancer :

   ```bash
   npm install
   ```
   ```bash
   npm run db:migrate
   ```
   ```bash
   npm run db:seed
   ```
   ```bash
   npm run dev
   ```

4. L'API répond sur http://localhost:3000 et sa **documentation interactive** est sur http://localhost:3000/docs.

En local, avec le `.env` d'exemple :
- les e-mails ne partent pas (aucune clé) et **tous les codes de vérification valent `123456`** (`DEV_OTP_CODE`) ;
- le premier administrateur est `admin@serenite-rdv.local` / `Admin1234!` (variables `SEED_ADMIN_*`).

> Chaque requête doit porter le paramètre `?api-version=v1` (Swagger l'ajoute tout seul).

| Commande | Effet |
|---|---|
| `npm run dev` | Serveur avec rechargement automatique |
| `npm run typecheck` | Vérification TypeScript |
| `npm run build` puis `npm start` | Compile dans `dist/` puis lance la version compilée |
| `npm run db:generate` | Crée une migration SQL à partir des changements de `src/db/schema.ts` |
| `npm run db:migrate` | Applique les migrations en attente (`drizzle/`) |
| `npm run db:seed` | Rôles, premier administrateur, paramètres de la plateforme — **aucune donnée métier** : les catégories sont créées par les admins et les établissements par leurs propriétaires |
| `npm run db:studio` | Interface web pour parcourir la base |

---

## 2. Fonctionnalités

| Domaine | Contenu |
|---|---|
| Comptes | Inscription client et propriétaire, code à 6 chiffres par e-mail (activation, mot de passe oublié), connexion, jeton d'accès court + refresh token (rotation et détection de réutilisation), profil, photo, changement de mot de passe, suppression du compte |
| Établissements | Création par le propriétaire, validation par un admin (`pending` → `active` / `suspended`), badge « vérifié », photos, paramètres, fermetures exceptionnelles |
| Services | Prix, durée, professionnels qui les réalisent, photos, mise en ligne |
| Équipe | Membres et rôles (`owner`, `manager`, `staff`), invitations par lien à usage unique |
| Disponibilités | Horaires de l'établissement ou d'un professionnel, calcul des créneaux libres |
| Réservations | Demande, confirmation ou refus par le propriétaire, annulation, déplacement, « confirmer ma présence », passage à `COMPLETED` |
| Après le rendez-vous | Avis (note, commentaire, réponse du propriétaire, signalement, modération), favoris, alertes de créneau libéré |
| Activité | Notifications dans l'application, e-mails, préférences par canal, jetons push, encaissements, notes privées sur les clients |
| Abonnements | Offres Essentiel, Pro, Réseau (`src/lib/plans.ts`), période d'essai |
| Administration | Comptes admin avec double authentification (TOTP), sessions révocables, journal d'audit, statistiques, modération, paramètres de la plateforme |

---

## 3. Règles métier principales

### Cycle d'une réservation

```
client réserve ──► PENDING ──(propriétaire confirme)──► ACCEPTED ──(après l'heure)──► COMPLETED ──► avis
                      │                                     │
                      └──(propriétaire refuse)──► REJECTED  └──(client ou propriétaire)──► CANCELLED
```

- Par défaut, **chaque demande doit être confirmée par le propriétaire** (`autoConfirm = false`). Il peut activer « Confirmation automatique » dans ses paramètres.
- À chaque changement de statut, l'autre partie reçoit une notification.
- Le client peut annuler ou déplacer jusqu'au délai fixé par l'établissement (`cancellationDelayHours`).
- Un propriétaire ne peut pas réserver dans son propre établissement.
- Code : `src/services/booking.service.ts`.

### Calcul des créneaux libres

Un créneau est proposé seulement s'il respecte tout ceci (`src/services/availability.service.ts`) :

- il tient entièrement dans une plage d'ouverture du jour ;
- l'établissement n'est pas fermé ce jour-là (`shop_closures`) ;
- il ne chevauche aucun rendez-vous déjà pris ;
- il respecte le délai minimum avant réservation (`minNoticeHours`) et l'horizon maximum (`bookingHorizonDays`).

Les horaires utilisés sont ceux du **professionnel** s'il a un planning hebdomadaire ou une ligne pour ce jour précis ; sinon, ceux de l'**établissement**. Les créneaux avancent par pas de `SLOT_STEP_MINUTES` (15 min par défaut), dans le fuseau `SHOP_TIMEZONE`.

---

## 4. Base de données

- **31 tables**, toutes définies dans `src/db/schema.ts` (seule source de vérité).
- Migrations SQL générées dans `drizzle/` (`0000` à `0003`).
- Pour modifier la base : changer `schema.ts`, lancer `npm run db:generate`, relire le SQL produit, puis `npm run db:migrate`. Ne jamais modifier à la main les fichiers de `drizzle/`.

---

## 5. Organisation du code

Une requête traverse toujours : **controller → service → repository → base**.

```
src/
  server.ts          point d'entrée Fastify (CORS, Swagger, routes)
  db/schema.ts       les 31 tables
  contracts/v1/      schémas Zod des requêtes et des réponses (validation + documentation)
  controllers/       routes HTTP, un fichier par domaine
  services/          règles métier
  repositories/      accès à la base (interfaces + implémentation postgres/)
  entities/          types déduits du schéma
  middleware/        authentification client/propriétaire et admin
  plugins/           Swagger, validation Zod, injection des repositories
  lib/               e-mails, chiffrement, TOTP, dates, offres
  functions/         modèles d'e-mails (React Email)
  storage/           URL signées S3 / R2 pour les photos
  scripts/seed.ts    données de départ
drizzle/             migrations SQL
```

Les imports internes se terminent par `.js` (`module: NodeNext`).

---

## 6. Variables d'environnement (`api/.env`)

| Usage | Variables |
|---|---|
| Serveur | `PORT` (3000), `HOST` (`0.0.0.0` pour être joignable depuis le téléphone), `NODE_ENV`, `LOG_LEVEL`, `CORS_ORIGIN` |
| Base | `DATABASE_URL` (une seule ligne active) |
| Jetons | `JWT_SECRET`, `ADMIN_JWT_SECRET`, `JWT_ACCESS_TTL_SECONDS`, `JWT_REFRESH_TTL_DAYS` |
| Liens dans les e-mails | `OWNER_APP_URL`, `ADMIN_APP_URL` |
| E-mails | `BREVO_API_KEY` (ou `EMAIL_KEY` pour Resend), `MAIL_FROM` |
| Photos (S3 ou R2) | `S3_ENDPOINT`, `S3_BUCKET`, `S3_REGION`, `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY` |
| Créneaux | `SHOP_TIMEZONE`, `SLOT_STEP_MINUTES` |
| Premier admin (`db:seed`) | `SEED_ADMIN_EMAIL`, `SEED_ADMIN_PASSWORD`, `SEED_ADMIN_FIRST_NAME`, `SEED_ADMIN_LAST_NAME` |
| Divers | `TOTP_ISSUER` (nom affiché dans l'application d'authentification, « Sérénité RDV » par défaut) |
| Développement | `DEV_OTP_CODE` : tous les codes reçus par e-mail valent cette valeur (jamais en production) |

---

## 7. Mise en ligne

- API sur **AWS EC2**, lancée avec **pm2** derrière **Caddy** (HTTPS automatique).
- Base PostgreSQL sur **Neon** (`DATABASE_URL` de Neon dans le `.env` du serveur).
- Après chaque mise à jour du code : `npm run build`, `npm run db:migrate` si le schéma a changé, puis redémarrer avec pm2.

---

## 8. Ce qui reste à faire

- **Stockage des photos** : aucune variable `S3_*` n'est renseignée, l'envoi de photos est donc désactivé.
- **E-mails** : définir un domaine d'envoi vérifié (`MAIL_FROM`) pour que tous les destinataires les reçoivent.
- **Tarifs** des abonnements à fixer dans `src/lib/plans.ts` ; paiement en ligne non branché.
- **Connexion avec Google** : route à ajouter.
- **Tests automatisés** : aucun pour l'instant ; les vérifications se font avec Swagger (`/docs`).
