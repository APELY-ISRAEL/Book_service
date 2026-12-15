# Sérénité RDV

Plateforme de prise de rendez-vous pour les petits établissements (salons, coachs, espaces d'étude…).

- Le **client** trouve un service et envoie une demande de réservation depuis l'application mobile.
- Le **propriétaire** confirme ou refuse la demande depuis son espace web, gère son agenda, ses services et son équipe.
- L'**administrateur** valide les établissements, gère les catégories et surveille la plateforme depuis la console web.

Chaque dossier a son propre README, avec ce qui est fait et ce qu'il reste à faire.

## Les dossiers

| Dossier | Rôle | Technologies | Port local |
|---|---|---|---|
| [`api/`](api/README.md) | API REST commune au mobile et au web : comptes, établissements, services, créneaux, réservations, avis, notifications, e-mails, administration. Base de 31 tables. | Fastify 5, TypeScript, Zod, PostgreSQL, Drizzle ORM, JWT, Swagger | 3000 (`/docs`) |
| [`admin/`](admin/README.md) | Application web avec deux espaces : l'**espace propriétaire** (tableau de bord, agenda, réservations à confirmer, services, équipe, clients, avis, comptabilité, abonnement) et la **console d'administration** (établissements, utilisateurs, catégories, modération, journal). | Next.js 16, React 19, Tailwind CSS 4, shadcn/ui | 3001 |
| [`mobile/`](mobile/README.md) | Application des clients : explorer, réserver, suivre et noter ses rendez-vous, notifications, rappels, alertes de créneaux. | Expo 58, React Native, Expo Router | Expo Go |
| `.github/workflows/` | `release.yml` : à chaque tag `v*`, vérifie l'API, le web et le mobile puis crée la release GitHub. | GitHub Actions | — |

```
mobile (client) ──┐
                  ├──► api ──► PostgreSQL
admin (web)  ─────┘      └──► e-mails (Brevo), photos (S3 / R2)
```

## Le parcours d'une réservation

1. Le client choisit un service, un jour et un créneau libre sur le mobile.
2. La réservation est créée **« En attente »** et le propriétaire reçoit « Nouvelle demande de réservation… À confirmer ».
3. Le propriétaire **confirme** ou **refuse** dans *Réservations* (web).
4. Le client est prévenu dans l'application (et par e-mail).
5. Après le rendez-vous, le propriétaire le marque terminé et le client peut laisser un avis.

Le client et le propriétaire peuvent annuler ou déplacer un rendez-vous selon les règles de l'établissement. Un propriétaire peut activer « Confirmation automatique » dans *Paramètres* ; elle est désactivée par défaut.

## Démarrage rapide

Prérequis : Node.js 22, Docker (pour PostgreSQL), Expo Go sur le téléphone.

```bash
docker run -d --name postgres-dev --restart unless-stopped -p 127.0.0.1:5432:5432 -e POSTGRES_PASSWORD=postgres postgres:17
```
```bash
cd api && npm install && npm run db:migrate && npm run db:seed && npm run dev
```
```bash
cd admin && npm install && npm run dev
```
```bash
cd mobile && npm install && npx expo start
```

Fichiers d'environnement (jamais commités) : `api/.env`, `admin/.env.local` (`NEXT_PUBLIC_API_URL`), `mobile/.env` (`EXPO_PUBLIC_API_URL`). Le détail est dans chaque README.

`db:seed` ne crée que les rôles, le premier administrateur et les paramètres de la plateforme : les catégories se créent dans la console admin et les établissements par leurs propriétaires.

## État du projet

**Fait et vérifié** (TypeScript et lint sans erreur sur les trois applications) :
- l'API complète et documentée ;
- le parcours client sur mobile ;
- l'espace propriétaire et la console d'administration ;
- la confirmation des réservations par le propriétaire ;
- les notifications dans l'application et par e-mail ;
- les invitations d'équipe par lien à usage unique, la double authentification des admins.

**Reste à faire :**
- connexion avec Google (boutons présents, pas encore branchés) ;
- stockage des photos (variables `S3_*` à renseigner) ;
- domaine d'envoi des e-mails (`MAIL_FROM`) ;
- tarifs des abonnements et paiement en ligne ;
- notifications push (build EAS) ;
- mise en ligne : API sur AWS EC2 (pm2 + Caddy), web sur Vercel, base sur Neon, mobile via EAS.

## Publier une version

Une fois sur GitHub, activer *Settings › Actions › General › Workflow permissions › Read and write permissions*, puis :

```bash
git tag -a v1.0.0 -m "Version 1.0.0"
```
```bash
git push origin v1.0.0
```
