# Plan de tests — API Sérénité RDV (local)

À faire **en local**, avant le déploiement. Coche chaque case quand le résultat attendu est obtenu.

## 0. Préparation

- [ ] `api/.env` enregistré (Ctrl+S) : `DATABASE_URL` (branche Neon **dev**), `JWT_SECRET`, `ADMIN_JWT_SECRET`, `EMAIL_KEY`, `S3_*`, `SEED_ADMIN_*`
- [ ] Le bucket S3 existe bien sous le nom écrit dans `S3_BUCKET`, dans la région `S3_REGION` (console S3 → Compartiments)
- [ ] `cd ~/Book_service/api && npm run dev` → pas d'erreur au démarrage
- [ ] `GET /health` → `{"status":"ok"}`
- [ ] Swagger ouvert : http://localhost:3000/docs

**Rappels Swagger**
- Chaque appel : paramètre `api-version` = `v1` (sinon **400**).
- Routes protégées : bouton **Authorize** → coller le `accessToken`.
- Garder 3 jetons dans un bloc-notes : **ADMIN**, **PROPRIO**, **CLIENT**.
- Les e-mails n'arrivent que sur l'adresse du compte Resend → utiliser `ton-email+proprio@gmail.com`, `ton-email+client@gmail.com`.
- Le code à 6 chiffres est aléatoire : le récupérer dans l'e-mail reçu.
- Après **toute** modification de `.env` : arrêter (Ctrl+C) et relancer `npm run dev`.

**Lire les erreurs**

| Code | Signification |
|---|---|
| 400 | Champ invalide : la réponse dit lequel |
| 401 | Jeton manquant ou expiré : se reconnecter |
| 403 | Mauvais rôle pour cette route |
| 404 | Ressource introuvable (mauvais id) |
| 409 | Règle métier refusée (créneau pris, statut impossible, ressource encore utilisée…) |
| 500 | Bug : noter la route + l'erreur affichée dans le terminal de `npm run dev` |

---

## 1. Admin — section `admin/*` de Swagger

### 1.1 Connexion et profil
- [ ] `POST /admin/auth/login` `{ "email": SEED_ADMIN_EMAIL, "password": SEED_ADMIN_PASSWORD }` → 200 + `accessToken` → **jeton ADMIN**
- [ ] Mauvais mot de passe → 401
- [ ] `GET /admin/me` → ton profil, `role: "super_admin"`
- [ ] `PATCH /admin/me` (prénom) → modifié
- [ ] `GET /admin/me/sessions` → la session en cours apparaît

### 1.2 Catégories (`admin/categories`)
- [ ] `POST /admin/categories` `{ "name": "Coiffure", "description": "Coupes et soins" }` → 201, **noter l'id**
- [ ] Même nom une 2ᵉ fois → 409
- [ ] `GET /categories` (public, sans jeton) → « Coiffure » apparaît
- [ ] `PATCH /admin/categories/{id}` → description modifiée
- [ ] Créer 2–3 autres catégories (Barbier, Esthétique, Ongles…)

### 1.3 Équipe admin (`admin/admins`)
- [ ] `POST /admin/admins` `{ "email": "ton-email+admin@gmail.com", "firstName": "Alice", "lastName": "Admin", "role": "admin" }` → 201
- [ ] E-mail **« Votre accès à la console administrateur »** reçu, avec le bouton
- [ ] Copier le `token` du lien → `POST /admin/auth/activate` `{ token, password }` → compte activé
- [ ] Connexion avec ce nouvel admin → 200 ; il ne peut **pas** créer d'admin → 403
- [ ] `PATCH /admin/admins/{id}` `{ "isActive": false }` puis `true`

### 1.4 Mot de passe oublié (admin)
- [ ] `POST /admin/auth/forgot-password` `{ email }` → 200
- [ ] E-mail **« Réinitialisez votre mot de passe administrateur »** reçu
- [ ] `POST /admin/auth/reset-password` `{ token, newPassword }` → reconnexion avec le nouveau mot de passe

### 1.5 Double authentification (2FA)
- [ ] `POST /admin/me/2fa/setup` → `secret` + `otpauthUrl`
- [ ] Ajouter le secret dans Google Authenticator (saisie manuelle de la clé)
- [ ] `POST /admin/me/2fa/enable` `{ code }` (code de l'appli) → activée
- [ ] `POST /admin/auth/login` **sans** `totpCode` → refusé ; **avec** `totpCode` → 200
- [ ] `POST /admin/me/2fa/disable` → désactivée (pour ne pas te bloquer pendant les tests)

### 1.6 Réglages, stats, journal
- [ ] `GET /admin/settings` → nom « Sérénité RDV », e-mail support
- [ ] `PATCH /admin/settings` → modification enregistrée
- [ ] `GET /platform/status` (public) → reflète les réglages
- [ ] `GET /admin/stats` → compteurs cohérents
- [ ] `GET /admin/audit-logs` → les actions faites plus haut apparaissent

> Les sections 1.7 à 1.9 se font **après** les parties propriétaire et client (il faut des données).

### 1.7 Salons et propriétaires
- [ ] `GET /admin/shops` → le salon du propriétaire apparaît
- [ ] `PATCH /admin/shops/{id}/verification` `{ "isVerified": true }` → badge vérifié
- [ ] `PATCH /admin/shops/{id}/status` `{ "status": "suspended", "reason": "test" }`
  - [ ] Le salon disparaît de `GET /shops` (public)
  - [ ] Le client ne peut plus réserver → 409
- [ ] Remettre `{ "status": "active" }` → le salon réapparaît
- [ ] `GET /admin/owners` et `GET /admin/owners/{id}` → le propriétaire, son profil, ses salons

### 1.8 Utilisateurs
- [ ] `GET /admin/users` → client et propriétaire listés
- [ ] `PATCH /admin/users/{id}/status` `{ "isActive": false }` → le client ne peut plus se connecter ; remettre `true`

### 1.9 Avis et abonnements
- [ ] `GET /admin/avis?moderationStatus=reported` → l'avis signalé (voir 3.8)
- [ ] `PATCH /admin/avis/{id}/moderation` `{ "decision": "removed" }` → l'avis disparaît de `GET /avis`
- [ ] `GET /admin/subscriptions` → liste (vide ou avec l'essai du propriétaire)

### 1.10 Déconnexion
- [ ] `POST /admin/auth/logout` → l'ancien jeton ADMIN donne 401

---

## 2. Propriétaire — sections `auth`, `me`, `shops`, `services`, `staff`, `owner`

### 2.1 Compte
- [ ] `POST /auth/signup`
  ```json
  { "firstName": "Paul", "lastName": "Proprio", "phone": "+33612345601",
    "email": "ton-email+proprio@gmail.com", "password": "Test1234!Aa",
    "city": "Paris", "role": "PROPRIETAIRE" }
  ```
  → 201
- [ ] E-mail **« Activez votre compte »** reçu avec le code
- [ ] `POST /auth/activate-account` `{ email, code }` → activé
- [ ] `POST /auth/login` → **jeton PROPRIO**
- [ ] Connexion **avant** activation (autre compte) → refusée
- [ ] `POST /auth/resend-otp` → nouvel e-mail
- [ ] `GET /me/owner-profile` → profil propriétaire créé automatiquement
- [ ] `PATCH /me/owner-profile` `{ "companyName": "Salon Test SARL", "billingEmail": "..." }` → infos enregistrées
- [ ] `GET /owner/setup-status` → étapes restantes (salon, services, horaires…)

### 2.2 Salon
- [ ] `POST /shops`
  ```json
  { "categoryId": "<id Coiffure>", "name": "Salon Test", "address": "1 rue de Paris",
    "postalCode": "75001", "ville": "Paris", "phone": "+33140000000" }
  ```
  → 201, `status: "pending"`, **noter l'id du salon**
- [ ] `GET /me/shops` → le salon apparaît
- [ ] `GET /shops` (public) → le salon n'apparaît **pas** tant qu'il n'est pas validé
- [ ] `PATCH /admin/shops/{id}/status` `{ "status": "active" }` avec le **jeton ADMIN** → 200
- [ ] `GET /shops` (public) → le salon apparaît ; `GET /shops?categoryId=...` filtre bien
- [ ] `PATCH /shops/{id}` (description) → modifiée
- [ ] `GET /shops/{shopId}/settings` → valeurs par défaut (autoConfirm, préavis 2 h, délai d'annulation…)
- [ ] `PATCH /shops/{shopId}/settings` `{ "autoConfirm": false }` → les nouvelles réservations seront **PENDING** (à remettre à `true` après le test 3.5)

### 2.3 Photos du salon (S3)
- [ ] `POST /shops/{shopId}/photos/upload-url` `{ "contentType": "image/jpeg", "sizeBytes": <taille> }` → `uploadUrl` + `objectKey`
- [ ] Dans le terminal :
  `curl -X PUT --upload-file photo.jpg -H "Content-Type: image/jpeg" "<uploadUrl>"` → aucune sortie = OK
- [ ] `POST /shops/{shopId}/photos` `{ "objectKey": "..." }` → photo enregistrée
- [ ] Le fichier apparaît dans le bucket (console S3)
- [ ] `GET /shops/{shopId}/photos` → l'URL s'ouvre dans le navigateur
- [ ] Ajouter une 2ᵉ photo → `PUT /shops/{shopId}/photos/order` → ordre changé
- [ ] `DELETE /shops/{shopId}/photos/{photoId}` → supprimée

### 2.4 Services
- [ ] `POST /shops/{shopId}/services` `{ "name": "Coupe homme", "price": 25, "durationMinutes": 30 }` → **noter l'id**
- [ ] Créer un 2ᵉ service (`"durationMinutes": 60`)
- [ ] `GET /shops/{shopId}/services` (public) et `GET /me/shops/{shopId}/services` (proprio)
- [ ] `PATCH /services/{id}` `{ "isActive": false }` → le service n'est plus réservable ; remettre `true`
- [ ] Photos de service : `POST /services/{serviceId}/photos/upload-url` → curl → `POST /services/{serviceId}/photos`

### 2.5 Horaires
- [ ] `POST /shops/{shopId}/availabilities` `{ "dayOfWeek": "MONDAY", "startTime": "09:00", "endTime": "18:00" }`
- [ ] Faire de même pour les autres jours (au moins celui de demain et d'après-demain)
- [ ] Créneau qui chevauche (MONDAY 17:00–19:00) → 409
- [ ] `endTime` avant `startTime` → 400
- [ ] `GET /shops/{shopId}/availabilities` → triés du lundi au dimanche
- [ ] Exception d'un jour : `{ "dayOfWeek": ..., "specificDate": "2026-11-11", "startTime": "10:00", "endTime": "12:00" }` → ce jour-là, seuls ces créneaux sont proposés

### 2.6 Fermetures
- [ ] `POST /shops/{shopId}/closures` `{ "fromDate": "2026-11-05", "toDate": "2026-11-05", "reason": "Congés" }` → plus aucun créneau ce jour-là (`GET /availabilities/slots`)
- [ ] `DELETE /closures/{id}` → les créneaux reviennent

### 2.7 Équipe (staff)
- [ ] `POST /shops/{shopId}/staff` `{ "name": "Léa", "color": "#8A6D5B" }` → professionnel créé
- [ ] `PUT /services/{serviceId}/staff` `{ "staffIds": ["<id Léa>"] }` → Léa réalise ce service
- [ ] `GET /services/{serviceId}/staff` et `GET /staff/{staffId}/services`
- [ ] Horaires propres à Léa : `POST /shops/{shopId}/availabilities` avec `"staffId"`
- [ ] `GET /availabilities/slots?serviceId=...&date=...&staffId=...` → créneaux de Léa uniquement
- [ ] `POST /shops/{shopId}/invitations` `{ "email": "ton-email+staff@gmail.com" }`
  - [ ] E-mail **« Rejoignez l'équipe de … »** reçu
  - [ ] `GET /invitations/preview?token=...` → nom du salon
  - [ ] (avec un compte du même e-mail) `POST /invitations/accept` → rattaché à l'équipe
- [ ] `DELETE /invitations/{id}` sur une autre invitation → révoquée

---

## 3. Client — sections `auth`, `me`, `bookings`, `avis`

### 3.1 Compte
- [ ] `POST /auth/signup` (même modèle, `"role": "CLIENT"`, **autre téléphone**, adresse `+client`) → e-mail → `activate-account` → `login` → **jeton CLIENT**
- [ ] Même e-mail ou même téléphone qu'un compte existant → 409
- [ ] `GET /me`, `PATCH /me` (ville), `PATCH /me/password`
- [ ] `POST /auth/refresh` avec le `refreshToken` → nouveau jeton
- [ ] `POST /auth/logout` → le refreshToken ne marche plus

### 3.2 Mot de passe oublié
- [ ] `POST /auth/forgot-password` `{ email }` → e-mail **« Réinitialisez votre mot de passe »**
- [ ] `POST /auth/reset-password` `{ email, code, newPassword }` → 200
- [ ] L'**ancien** jeton CLIENT donne 401 (normal : la réinitialisation déconnecte partout) → se reconnecter

### 3.3 Avatar (S3)
- [ ] `POST /me/avatar/upload-url` `{ "contentType": "image/jpeg", "sizeBytes": <taille> }`
- [ ] `curl -X PUT ...` (comme 2.3)
- [ ] `PUT /me/avatar` `{ "objectKey": "..." }` → `GET /me` renvoie un `avatarUrl` qui s'ouvre
- [ ] Mauvais type (`"image/gif"`) → 400
- [ ] `DELETE /me/avatar` → avatar retiré

### 3.4 Recherche et favoris
- [ ] `GET /shops?search=Salon`, `?ville=Paris`, `?categoryId=...`
- [ ] `GET /shops/{id}`, `GET /services?...`, `GET /shops/{shopId}/rating`
- [ ] `POST /me/favoris` `{ "shopId": ... }` → `GET /me/favoris` → `DELETE /me/favoris/{shopId}`

### 3.5 Réservation
- [ ] `GET /availabilities/slots?serviceId=...&date=<après-demain>` → liste de créneaux
- [ ] Créneau dans moins de 2 h → refusé (préavis minimum)
- [ ] `POST /bookings` `{ "serviceId": "...", "startAt": "<un créneau>", "comment": "Première visite" }` → 201
  - [ ] `autoConfirm: true` → statut **ACCEPTED**, e-mail **« Réservation confirmée »** au client
  - [ ] `autoConfirm: false` → statut **PENDING**
  - [ ] Le propriétaire reçoit l'e-mail **« Nouvelle réservation »** / **« Nouvelle demande de réservation »**
- [ ] Même créneau une 2ᵉ fois → 409
- [ ] Le créneau disparaît de `GET /availabilities/slots`
- [ ] `GET /me/bookings` → la réservation apparaît
- [ ] Le propriétaire ne peut pas réserver dans **son propre** salon → 400

### 3.6 Cycle de vie (alterner jetons PROPRIO / CLIENT)
- [ ] (PENDING) Proprio `PATCH /bookings/{id}/status` `{ "status": "ACCEPTED" }` → e-mail au client
- [ ] (PENDING) Proprio `{ "status": "REJECTED" }` → e-mail au client
- [ ] (ACCEPTED) Proprio `{ "status": "REJECTED" }` → **409** : normal, une réservation acceptée s'annule (`CANCELLED`), elle ne se refuse pas
- [ ] Client `PATCH /bookings/{id}/reschedule` `{ "startAt": "<autre créneau>" }` → e-mail **« Rendez-vous déplacé »** au proprio
- [ ] Client `POST /bookings/{id}/confirm-presence` → `presenceConfirmedAt` rempli
- [ ] Client `{ "status": "CANCELLED" }` → e-mail **« Rendez-vous annulé par le client »** au proprio
- [ ] `COMPLETED` sur un rendez-vous pas encore commencé → 409

### 3.7 Alertes de créneau
- [ ] Un 2ᵉ client : `POST /me/slot-alerts` `{ "shopId": ..., "serviceId": ..., "dateFrom": "<jour>", "dateTo": "<jour>" }` pour le jour d'une réservation existante (l'auteur de la réservation n'est pas prévenu de sa propre annulation)
- [ ] Annuler cette réservation → e-mail **« Un créneau s'est libéré »** à l'alerte
- [ ] `GET /me/slot-alerts` → alerte marquée notifiée

### 3.8 Avis
> Un avis n'est possible que sur une réservation **COMPLETED**, donc commencée. Pour tester : réserver le créneau le plus proche (≥ 2 h), attendre l'heure, puis le proprio met `COMPLETED`.
- [ ] `POST /avis` `{ "bookingId": ..., "rating": 5, "comment": "Super" }` → 201
- [ ] 2ᵉ avis sur la même réservation → 409
- [ ] `GET /avis?shopId=...`, `GET /shops/{shopId}/rating` → note moyenne
- [ ] `PATCH /avis/{id}` → modifié
- [ ] Proprio `POST /avis/{id}/report` `{ "reason": "Faux avis" }` → visible dans `GET /admin/avis` (1.9)

### 3.9 Notifications
- [ ] `GET /me/notifications`, `GET /me/notifications/unread-count`
- [ ] `POST /me/notifications/read` `{ "ids": [...] }` → compteur à 0
- [ ] `PATCH /me/notification-preferences` `{ "preferences": [{ "channel": "email", "enabled": false }] }` → plus d'e-mails de réservation (les notifications in-app restent) ; remettre `true`
- [ ] `POST /me/push-tokens` `{ "token": "test-token", "platform": "android" }` puis `POST /me/push-tokens/unregister` → 200

---

## 4. Propriétaire — tableau de bord et clients (après quelques réservations)
- [ ] `GET /owner/bookings` (filtre `status`)
- [ ] `GET /shops/{shopId}/agenda?from=2026-11-01&to=2026-11-08` (et `&staffId=...`) → réservations + fermetures
- [ ] `GET /owner/dashboard` → chiffres du jour/semaine cohérents
- [ ] `GET /shops/{shopId}/clients` → le client apparaît
- [ ] `PUT /shops/{shopId}/clients/{userId}/note` `{ "note": "Préfère le matin" }` → `GET` → `DELETE`
- [ ] `POST /shops/{shopId}/payments` `{ "bookingId": ..., "amount": 25, "method": "cash" }` (paiement sur place) → `GET /shops/{shopId}/payments/summary`
- [ ] `GET /subscription-plans`, `GET /me/subscription`
- [ ] `POST /me/subscription/checkout` → **503** attendu (paiement en ligne pas encore branché)

## 5. Sécurité et erreurs
- [ ] N'importe quelle route **sans** `api-version` → 400
- [ ] Route proprio avec le jeton CLIENT → 403
- [ ] Route admin avec un jeton CLIENT → 401
- [ ] Modifier le salon d'un autre propriétaire → 403 ou 404
- [ ] Supprimer une catégorie utilisée par un salon → 409
- [ ] Supprimer un salon qui a des réservations → 409
- [ ] Aucune erreur 500 dans le terminal de `npm run dev` pendant toute la session

## 6. E-mails reçus (récapitulatif)
- [ ] Activation du compte (code)
- [ ] Mot de passe oublié — app (code)
- [ ] Invitation admin (lien)
- [ ] Mot de passe oublié — admin (lien)
- [ ] Invitation d'un professionnel (lien)
- [ ] Nouvelle réservation / demande (proprio)
- [ ] Réservation confirmée / refusée / annulée / déplacée
- [ ] Créneau libéré
- [ ] Rendu correct sur téléphone **et** ordinateur, pas dans les spams

## 7. Avant le déploiement
- [ ] Toutes les cases ci-dessus cochées, ou les échecs notés et corrigés
- [ ] `npm run typecheck` et `npm run build` sans erreur
- [ ] Répétition en mode production : `NODE_ENV=production npm start` → démarrage OK
- [ ] Vider le bucket S3 des photos de test
- [ ] Branche Neon `production` : migrations + seed (base propre)
- [ ] `git push` de tout le code (y compris les migrations dans `api/drizzle/`)
