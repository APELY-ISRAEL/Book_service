# API — Sérénité RDV

API REST commune à l'application mobile (clients) et à l'application web (propriétaires et administrateurs).
Fastify 5 · TypeScript · Zod 4 · PostgreSQL · Drizzle ORM · JWT · Swagger.

## Ce qui est fait

| Domaine | Contenu |
|---|---|
| Comptes | Inscription client et propriétaire, code OTP par e-mail (activation, mot de passe oublié), connexion, jeton d'accès court + refresh token avec rotation et détection de réutilisation, profil, photo, changement de mot de passe |
| Établissements | Création par le propriétaire, validation par un admin (`pending` → `active` / `suspended`), badge « vérifié », photos, paramètres, fermetures |
| Services | Prix, durée, professionnels qui les réalisent, photos, mise en ligne |
| Équipe | Membres et rôles (`owner`, `manager`, `staff`), invitations par lien à usage unique |
| Disponibilités | Horaires de l'établissement ou d'un professionnel, calcul des créneaux libres |
| Réservations | Création, confirmation ou refus par le propriétaire, annulation, déplacement, « confirmer ma présence », passage à `COMPLETED` |
| Après le rendez-vous | Avis (note, commentaire, réponse du propriétaire, signalement et modération), favoris, alertes de créneau libéré |
| Activité | Notifications in-app, e-mails (Brevo ou Resend), préférences par canal, jetons push, encaissements et caisse du jour, notes privées sur les clients |
| Abonnements | Offres Essentiel, Pro, Réseau (`src/lib/plans.ts`), période d'essai |
| Administration | Comptes admin avec double authentification (TOTP), sessions révocables, journal d'audit, statistiques, modération, paramètres de la plateforme |

Base : **31 tables**, définies dans `src/db/schema.ts` (seule source de vérité), migrations dans `drizzle/` (0000 à 0003).

### Cycle d'une réservation

```
client réserve ──► PENDING ──(propriétaire confirme)──► ACCEPTED ──(après l'heure)──► COMPLETED ──► avis
                      │                                     │
                      └──(propriétaire refuse)──► REJECTED  └──(client ou propriétaire)──► CANCELLED
```

- Par défaut, **chaque demande doit être confirmée par le propriétaire** (`autoConfirm = false` à la création des paramètres de l'établissement). Le propriétaire peut activer « Confirmation automatique » dans *Paramètres*.
- À chaque changement, l'autre partie reçoit une notification.
- Le client peut annuler ou déplacer jusqu'au délai fixé par l'établissement (`cancellationDelayHours`).
- Un créneau libéré prévient les clients qui ont posé une alerte sur cette période.
- Les règles sont dans `src/services/booking.service.ts`.

## Lancer en local

Prérequis : Node.js 22, PostgreSQL 17 (par exemple avec Docker).

```bash
docker run -d --name postgres-dev --restart unless-stopped -p 127.0.0.1:5432:5432 -e POSTGRES_PASSWORD=postgres postgres:17
```

```bash
npm install
npm run db:migrate   # applique les migrations de drizzle/
npm run db:seed      # rôles, premier admin, paramètres plateforme (aucune donnée métier)
npm run dev          # http://localhost:3000, documentation sur http://localhost:3000/docs
```

## Scripts

| Commande | Effet |
|---|---|
| `npm run dev` | Serveur avec rechargement automatique |
| `npm run typecheck` | Vérification TypeScript |
| `npm run build` puis `npm start` | Compile dans `dist/` puis lance la version compilée |
| `npm run db:generate` | Crée une migration SQL à partir des changements de `schema.ts` |
| `npm run db:migrate` | Applique les migrations en attente |
| `npm run db:seed` | Données de départ (rôles, premier admin, paramètres plateforme) |
| `npm run db:studio` | Interface web pour parcourir la base |

## Variables d'environnement (`api/.env`, jamais commité)

| Usage | Variables |
|---|---|
| Serveur | `PORT` (3000), `HOST` (`0.0.0.0` pour le téléphone), `NODE_ENV`, `LOG_LEVEL`, `CORS_ORIGIN` |
| Base | `DATABASE_URL` |
| Jetons | `JWT_SECRET`, `ADMIN_JWT_SECRET`, `JWT_ACCESS_TTL_SECONDS`, `JWT_REFRESH_TTL_DAYS` |
| Liens dans les e-mails | `OWNER_APP_URL`, `ADMIN_APP_URL` |
| E-mails | `BREVO_API_KEY` (ou `EMAIL_KEY` pour Resend), `MAIL_FROM` |
| Photos (S3 ou Cloudflare R2) | `S3_ENDPOINT`, `S3_BUCKET`, `S3_REGION`, `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY` |
| Créneaux | `SHOP_TIMEZONE`, `SLOT_STEP_MINUTES` |
| Premier admin (`db:seed`) | `SEED_ADMIN_EMAIL`, `SEED_ADMIN_PASSWORD`, `SEED_ADMIN_FIRST_NAME`, `SEED_ADMIN_LAST_NAME` |
| Divers | `TOTP_ISSUER`, `DEV_OTP_CODE` (développement uniquement) |

> Le fichier `.env` actuel contient **plusieurs lignes `DATABASE_URL`** (locale et deux bases Neon). Seule la dernière est prise en compte : n'en garder qu'une.

## Organisation

```
src/
  server.ts          point d'entrée Fastify (CORS, Swagger, routes /v1)
  db/schema.ts       les 31 tables
  contracts/v1/      schémas Zod des requêtes et réponses
  controllers/       routes, un fichier par domaine
  services/          règles métier
  repositories/      accès à la base (interfaces + implémentation postgres/)
  entities/          types déduits du schéma
  middleware/        authentification client/propriétaire et admin
  lib/               e-mails, chiffrement, TOTP, dates, offres
  functions/         modèles d'e-mails (React Email)
  storage/           URL signées S3 / R2
  scripts/seed.ts    données de départ
drizzle/             migrations SQL
```

Une requête traverse `controller → service → repository → base`. Les imports internes se terminent par `.js` (`module: NodeNext`).

**Modifier la base :** changer `src/db/schema.ts`, `npm run db:generate`, relire le SQL, puis `npm run db:migrate`. Ne jamais modifier à la main les fichiers de `drizzle/`.

## Ce qu'il reste à faire

- **Stockage des photos** : aucune variable `S3_*` n'est renseignée, l'envoi de photos est donc désactivé.
- **E-mails** : définir un domaine d'envoi vérifié (`MAIL_FROM`) pour que tous les destinataires les reçoivent.
- **Tarifs** des abonnements à fixer dans `src/lib/plans.ts` ; paiement en ligne (Stripe / FedaPay prévus dans le modèle) non branché.
- **Connexion avec Google** : pas encore côté API (route à ajouter).
- **Établissements existants** : ceux créés avant ce changement gardent « Confirmation automatique » activée ; le propriétaire peut la désactiver dans *Paramètres*.
- Pas de tests automatisés : les vérifications se font avec Swagger (`/docs`).
- Mise en ligne : EC2 (pm2 + Caddy) avec la base sur Neon.
