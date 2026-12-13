# Sérénité RDV

Plateforme de prise de rendez-vous (coiffure, coaching, espaces d'étude) : une **appli mobile** pour les clients, un **espace pro web** pour les établissements, une **console d'administration** et une **API REST** commune.

| Dossier | Rôle | Stack |
|---|---|---|
| `api/` | API REST, seule à toucher la base | Node.js · Fastify 5 · Zod 4 · JWT · Drizzle ORM · PostgreSQL |
| `admin/` | Espace pro + console admin | Next.js 16 · React 19 · Tailwind 4 · shadcn/ui |
| `mobile/` | Appli client iOS / Android | Expo 58 · React Native 0.88 · Expo Router |
| `livrables/` | Maquettes (PDF) et diagrammes UML (draw.io) | — |

## Fonctionnalités

**Client (mobile)**
- Inscription avec code OTP par e-mail, connexion, mot de passe oublié, session sécurisée (refresh token).
- Explorer : recherche, catégories, prochain créneau libre, filtre « disponible aujourd'hui ».
- Réserver : jour, professionnel, créneau libre, confirmation ; déplacer ou annuler un RDV.
- Mes RDV : à venir / historique, ajout à l'agenda du téléphone, avis (note + commentaire) après un RDV terminé.
- Notifications : badge, bandeau en direct (RDV accepté, refusé, déplacé, rappel), boîte de réception.
- Paramètres : profil, photo, mot de passe, canaux de notification, rappels et confirmation de présence, alertes de créneaux libérés, aide et mentions, suppression du compte.

**Propriétaire et équipe (web, espace pro)**
- Création du compte et de l'établissement, horaires et fermetures, prestations et tarifs, photos.
- Réservations : accepter, refuser, terminer (le client est notifié).
- Équipe par invitation (lien à usage unique), agenda, clients, avis, comptabilité, abonnement.

**Admin plateforme (web, console)**
- Validation / suspension des établissements, catégories, utilisateurs, propriétaires, abonnements.
- Modération des avis, journal d'audit, administrateurs sur invitation (lien inutilisable après activation), 2FA.

## Lancer le projet en local

Prérequis : Node.js 22+, Docker (PostgreSQL), Expo Go sur le téléphone.

```bash
docker run -d --name postgres-dev --restart unless-stopped -p 127.0.0.1:5432:5432 -e POSTGRES_PASSWORD=postgres postgres:17
cd api && npm install && npm run db:migrate && npm run db:seed && npm run dev   # http://localhost:3000/docs
cd admin && npm install && npm run dev                                         # http://localhost:3001
cd mobile && npm install && npx expo start                                     # scanner le QR code
```

Variables d'environnement (fichiers `.env`, jamais commités) :

- `api/.env` : `DATABASE_URL`, `JWT_SECRET`, `ADMIN_JWT_SECRET`, `PORT`, `HOST`, `CORS_ORIGIN`, `OWNER_APP_URL`, `ADMIN_APP_URL`, `MAIL_FROM`, `BREVO_API_KEY`, `S3_ENDPOINT`, `S3_BUCKET`, `S3_REGION`, `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY`, `SEED_ADMIN_EMAIL`, `SEED_ADMIN_PASSWORD`.
- `admin/.env.local` : `NEXT_PUBLIC_API_URL`.
- `mobile/.env` : `EXPO_PUBLIC_API_URL=http://<IP du PC>:3000` (téléphone sur le même Wi-Fi).

## GitHub : dépôt et releases

1. **Pousser le code**
   ```bash
   git remote add origin https://github.com/<compte>/Book_service.git   # déjà fait si `git remote -v` l'affiche
   git push -u origin master
   ```
2. **Autoriser les releases automatiques** : sur GitHub, *Settings › Actions › General › Workflow permissions* → cocher **Read and write permissions**.
3. **Publier une version** : le workflow [`.github/workflows/release.yml`](.github/workflows/release.yml) se lance à chaque tag `v*`. Il vérifie l'API (TypeScript), le web (build) et le mobile (lint), puis crée la release avec les notes générées depuis les commits et joint le dossier `livrables/` (maquettes PDF, diagrammes draw.io) en `.zip`.
   ```bash
   git tag -a v1.0.0 -m "Version 1.0.0"
   git push origin v1.0.0
   ```
   La release apparaît dans l'onglet **Releases** du dépôt. Numérotation : `vMAJEUR.MINEUR.CORRECTIF` (ex. `v1.1.0` pour une nouvelle fonction, `v1.0.1` pour un correctif).
4. **Release manuelle** (sans workflow) :
   ```bash
   gh release create v1.0.0 --generate-notes --title "Sérénité RDV v1.0.0"
   ```

## Documentation

- API : Swagger sur `http://localhost:3000/docs` (chaque appel prend `?api-version=v1`).
- Dossier fonctionnel et schéma de la base : `docs/`.
- Maquettes : `livrables/maquettes/Maquettes-mobile.pdf` (8 écrans) et `Maquettes-web.pdf` (5 écrans). Sources HTML dans `livrables/maquettes/sources/`.
- Diagrammes (architecture, cas d'utilisation, classes, base de données, séquences, états, déploiement) : `livrables/diagrammes/` (un `.drawio` par diagramme, plus `serenite-rdv.drawio` qui les regroupe), à ouvrir avec [draw.io](https://app.diagrams.net). Pour le régénérer : `python3 livrables/diagrammes/sources/generer_diagrammes.py`.
