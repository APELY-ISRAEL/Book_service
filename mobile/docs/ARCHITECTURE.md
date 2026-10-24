# Application mobile — architecture et écrans d'authentification

Ce document explique comment est organisé le code de `mobile/src/` : l'écran d'intro, les 6 écrans d'authentification, le kit de composants et la couche API (actuellement désactivée).

---

## 1. Vue d'ensemble

| Élément | Choix |
|---|---|
| Framework | Expo **SDK 58** (React Native 0.88, React 19.3) |
| Navigation | **Expo Router** : chaque fichier de `src/app/` est un écran |
| Formulaires | **react-hook-form** + **zod** (validation) |
| Icônes | **lucide-react-native** (mêmes icônes que les maquettes) |
| Police | **Plus Jakarta Sans** (`@expo-google-fonts/plus-jakarta-sans`) |
| Animations | **react-native-reanimated** (déjà fourni par le template) |
| Stockage sécurisé | **expo-secure-store** (prévu pour les jetons, désactivé pour l'instant) |

Source des maquettes : le canevas « Sérénité RDV · Accueil et authentification » sur claude.ai.

### Règle d'organisation

Chaque responsabilité a son dossier, et **aucun fichier ne mélange tout** :

- un **écran** (`app/`) assemble des composants et gère la navigation ;
- un **composant** (`components/`) affiche un élément réutilisable ;
- son **style** est dans `styles/`, dans un fichier au même nom (`button.tsx` → `button.styles.ts`) ;
- les **couleurs, tailles et polices** sont dans `constants/`, jamais écrites en dur dans un style.

---

## 2. Arborescence

```
mobile/src/
├── app/                        ← ROUTES (1 fichier = 1 écran)
│   ├── _layout.tsx             Layout racine : polices, splash, Stack
│   ├── index.tsx               « / » → redirige vers l'intro
│   ├── aniamtion.tsx           Écran d'intro animé
│   ├── auth/
│   │   ├── _layout.tsx         Stack des écrans d'auth
│   │   ├── welcome.tsx         0 · Accueil
│   │   ├── login.tsx           1 · Connexion
│   │   ├── register.tsx        2 · Création de compte
│   │   ├── otp.tsx             3 · Vérification du compte (code à 6 chiffres)
│   │   ├── email.tsx           4 · Mot de passe oublié (saisie de l'e-mail)
│   │   └── reset-password.tsx  5 · Nouveau mot de passe (code + mot de passe)
│   └── (tabs)/                 Onglets (template Expo) après connexion
│       ├── _layout.tsx
│       ├── home.tsx
│       └── explore.tsx
│
├── components/
│   ├── ui/                     Kit générique, réutilisable partout
│   ├── form/                   Les champs du kit reliés à react-hook-form
│   ├── auth/                   Blocs propres aux écrans d'auth
│   └── intro/                  Blocs de l'écran d'intro
│
├── styles/                     Tous les StyleSheet, rangés comme components/
│   ├── ui/  auth/  intro/
│   └── screens/                Styles propres à un écran
│       ├── intro.styles.ts
│       └── auth/
│
├── constants/                  Tokens de design et données fixes
│   ├── colors.ts               Palette + couleurs par rôle + ombres
│   ├── typography.ts           Polices et styles de texte
│   ├── layout.ts               Arrondis et tailles
│   ├── animation.ts            Durées de l'intro
│   ├── countries.ts            Indicatifs téléphoniques
│   └── app.ts                  Nom de l'app, durée de validité du code
│
├── validation/                 Schémas zod (mêmes règles que l'API)
├── types/                      Types TypeScript des données de l'API
├── utils/                      Petites fonctions pures (téléphone, masquage)
├── hooks/                      Hooks React (compte à rebours…)
│
│   ── Couche API (COMMENTÉE pour l'instant, voir §8) ──
├── config/env.ts               URL de l'API
├── lib/api/                    Client HTTP + classe d'erreur
├── lib/storage/                Stockage sécurisé
├── services/                   Appels aux routes /auth/* + persistance de session
├── providers/auth-provider.tsx Contexte de session (connecté ou non)
└── hooks/use-auth.ts           Accès à ce contexte
```

---

## 3. Parcours de navigation

```
 Lancement
    │
    ▼
 index.tsx ──redirige──▶ aniamtion.tsx (intro ~2,8 s, ou « Passer »)
                              │ replace
                              ▼
                        auth/welcome
                  ┌───────────┴────────────┐
      « Commencer l'expérience »    « Se connecter »
                  ▼                        ▼
           auth/register ◀──lien──▶ auth/login ──▶ (tabs)/home
                  │                     │   ▲
                  ▼                     │   │
              auth/otp ──── activé ─────┼───┘ (bandeau « compte activé »)
                                        │
                           « Mot de passe oublié ? »
                                        ▼
                                   auth/email
                                        ▼
                               auth/reset-password ──▶ auth/login
                                                    (bandeau « mot de passe mis à jour »)
```

- `router.replace` remplace l'écran courant : on ne peut pas revenir à l'intro avec le bouton retour.
- `router.push` empile un écran, et le bouton retour y ramène.
- Le **bouton retour** (`BackButton`) fait `router.back()`. S'il n'y a pas d'historique (lien direct, rafraîchissement sur le web), il va sur l'écran indiqué par `fallback`.
- Les messages de confirmation passent par l'URL : `/auth/login?notice=activated&email=…`.

> **Pourquoi `(tabs)/home.tsx` et pas `index.tsx` ?** Les parenthèses créent un *groupe* qui n'apparaît pas dans l'URL. `(tabs)/index.tsx` occupait donc `/`, la même route que `app/index.tsx`. En renommant l'onglet `home`, `/` reste libre pour rediriger vers l'intro.

---

## 4. Design system

### 4.1 Couleurs — `constants/colors.ts`

Il y a deux niveaux :

1. **`Palette`** : les valeurs brutes relevées dans les maquettes (`primary: '#1A7365'`, `ink: '#12302B'`…).
2. **`AppColors`** : des noms qui décrivent le **rôle** de la couleur (`text`, `textMuted`, `border`, `borderFocus`, `error`…). **Les composants n'utilisent que ces noms.**

Pour changer le vert principal partout, il suffit de modifier `Palette.primary`.

| Rôle | Couleur | Usage |
|---|---|---|
| `primary` | `#1A7365` | Boutons, liens, sélection |
| `primaryDark` | `#0F4F45` | Fond de l'intro, hero de l'accueil, splash |
| `accent` | `#7FE0C8` | Menthe : pastille « en direct », barre de progression |
| `text` / `textMuted` | `#12302B` / `#4E665F` | Texte principal / secondaire |
| `background` / `surface` | `#F4F7F6` / `#FFFFFF` | Fond d'écran / cartes et champs |
| `error` | `#B42318` | Messages et bordures d'erreur |

`Shadows` regroupe les ombres, et les couleurs translucides (`onDarkSubtle`, `backdrop`…) sont aussi dans `AppColors`.

### 4.2 Typographie — `constants/typography.ts`

- `FontAssets` : les fichiers de police, chargés **une seule fois** dans `app/_layout.tsx`.
- `FontFamily` : une famille par graisse. Android ignore `fontWeight` avec une police personnalisée, donc on change la famille au lieu de la graisse.
- `TextVariants` : les styles de texte prêts à l'emploi : `display` (titres 28 px), `title`, `body`, `bodyStrong`, `label`, `small`, `caption`, `button`, `input`.

### 4.3 Tailles — `constants/layout.ts`

`Radius` (arrondis) et `Sizes` : `touch: 44` est la zone tactile minimale, `input: 52` la hauteur d'un champ, `button: 56` celle d'un bouton, `screenPadding: 24` la marge latérale.

---

## 5. Les composants

### 5.1 Kit générique — `components/ui/`

| Composant | Rôle | Props principales |
|---|---|---|
| `AppText` | **Le seul `Text` à utiliser**, avec la police et les couleurs de la marque | `variant`, `color` |
| `Button` | Bouton plein, contour ou lien, avec état de chargement | `title`, `variant: primary \| outline \| ghost`, `size`, `loading`, `iconLeft`, `iconRight` |
| `TextField` | Champ avec libellé, icône, anneau de focus et erreur | `label`, `icon`, `error`, `hint`, `invalid`, `accessory` |
| `PasswordField` | `TextField` avec un œil pour afficher ou masquer | comme `TextField` |
| `PhoneField` | Indicatif (liste de pays) + numéro | `dialCode`, `onDialCodeChange` |
| `CountryPicker` | Bouton `+33 ⌄` qui ouvre une liste de pays en bas de l'écran | `value`, `onChange` |
| `Checkbox` | Case à cocher, avec un libellé texte ou riche | `checked`, `onChange`, `label`, `error` |
| `ChoiceCard` | Carte sélectionnable, à choix unique | `icon`, `title`, `selected` |
| `OtpInput` | 6 cases : passage automatique à la suivante, retour arrière, collage du code entier | `value`, `onChange`, `onComplete` |
| `InfoBanner` | Encadré d'information ou d'erreur | `tone: soft \| outline \| error`, `icon` |
| `IconBadge` | Grand carré vert pâle avec une icône | `icon` |
| `BackButton` | Bouton retour rond | `fallback`, `label` |
| `TextLink` | Lien texte vers une route | `href`, `replace` |
| `FieldMessage` | Message d'erreur ou d'aide sous un champ | `error`, `hint` |
| `Screen` | Cadre d'écran : zones sûres (encoche), clavier, défilement | `children` |

> **Astuce `Screen` :** le contenu prend toute la hauteur. Un bloc avec `marginTop: 'auto'` se place donc en bas de l'écran ; c'est ce qu'utilise le style `form.footer`.

### 5.2 Champs de formulaire — `components/form/`

`FormTextField`, `FormPasswordField`, `FormPhoneField` et `FormCheckbox` sont des **adaptateurs** : ils relient un champ du kit à react-hook-form avec `useController`. Grâce à eux, un écran n'écrit qu'une ligne par champ :

```tsx
<FormTextField control={control} name="email" label="E-mail" icon={Mail} />
```

La valeur, la mise à jour et le message d'erreur sont gérés automatiquement.

### 5.3 Blocs d'authentification — `components/auth/`

| Composant | Rôle |
|---|---|
| `AuthHeader` | Bouton retour + icône (optionnelle) + titre + sous-titre, en haut de chaque écran |
| `AuthSwitchLink` | « Pas encore de compte ? **Créer un compte** » |
| `PasswordStrength` | Jauge à 5 segments + 5 pastilles de critères, mises à jour à chaque frappe |
| `RolePicker` | « Je suis » : Particulier / Étudiant (`CLIENT`) ou Professionnel (`PROPRIETAIRE`) |
| `ResendCodeButton` | « Renvoyer le code dans 00:59 », désactivé pendant le compte à rebours |
| `BrandLogo` | Logo + nom de l'application |
| `WelcomeHero` | Illustration de l'accueil : aperçu de créneaux, notification, catégories |
| `FeatureHighlights` | Les 3 avantages sous le titre de l'accueil |

### 5.4 Intro — `components/intro/`

| Composant | Animation |
|---|---|
| `IntroLogo` | Le logo apparaît avec un rebond (`withSpring`) et une légère rotation, puis la coche menthe « confirme » |
| `PulseRings` | 3 anneaux qui grandissent et s'effacent en boucle (`withRepeat`), décalés dans le temps |
| `IntroProgress` | Barre qui se remplit pendant toute la durée de l'intro |

---

## 6. Les écrans

Les écrans suivent tous la même structure :

```tsx
export default function XxxScreen() {
  const { control, handleSubmit, formState } = useForm<XxxForm>({
    resolver: zodResolver(xxxSchema),   // validation
    defaultValues: { ... },
  });

  const onSubmit = handleSubmit(async (values) => {
    // API — appel au serveur (commenté)
    router.push(...);                   // navigation
  });

  return (
    <Screen>
      <AuthHeader ... />
      <View style={form.form}>…champs…</View>
      <View style={form.footer}><Button onPress={() => onSubmit()} /></View>
    </Screen>
  );
}
```

`handleSubmit` valide d'abord tout le formulaire avec le schéma zod. Si un champ est invalide, son message s'affiche sous le champ et `onSubmit` n'est pas appelé.

| Écran | Champs | Validation | Bouton → |
|---|---|---|---|
| **intro** (`aniamtion.tsx`) | — | — | `welcome`, automatiquement ou par « Passer » |
| **welcome** | — | — | `register` / `login` |
| **login** | e-mail, mot de passe, « se souvenir de moi » | `loginSchema` | `(tabs)/home` |
| **register** | rôle, prénom, nom, e-mail, indicatif + portable, mot de passe, 2 consentements | `registerSchema` | `otp?email=…` |
| **otp** | code à 6 chiffres (envoi automatique quand la 6e case est remplie) | `otpSchema` | `login?notice=activated` |
| **email** | e-mail | `forgotPasswordSchema` | `reset-password?email=…` |
| **reset-password** | code, nouveau mot de passe, confirmation | `resetPasswordSchema` | `login?notice=password-reset` |

### Écarts volontaires par rapport aux maquettes

Ils viennent de ce que fait l'API (`api/src/contracts/v1`) :

- **Ajouté :** l'écran `reset-password`. L'API demande le code **et** le nouveau mot de passe, mais aucune maquette ne prévoyait cet écran.
- **Ajouté :** les critères « une minuscule » et « un caractère spécial » dans la jauge, parce que l'API refuse un mot de passe sans eux.
- **Ajouté :** une liste d'indicatifs (FR, TG, BE, CH, CI, SN, BJ, CA). Le numéro est envoyé au format international `+33612345678`.
- **Adapté :** les codes sont envoyés **par e-mail**, pas par SMS (l'API n'envoie pas de SMS). La connexion se fait par e-mail uniquement.
- **Retiré :** biométrie, Apple, Google, FranceConnect, appel vocal, choix SMS, sélecteur FR/EN, parce qu'aucune route de l'API ne les gère.

---

## 7. Validation — `validation/`

- `fields.ts` reprend **les mêmes règles que** `api/src/contracts/v1/shared/fields.ts`, avec des messages en français : e-mail, nom (2 à 50 caractères), numéro, code (6 chiffres), mot de passe.
- `PASSWORD_RULES` est **une seule liste** qui sert à deux endroits : la validation zod **et** la jauge `PasswordStrength`. Si une règle change dans l'API, il suffit de la modifier ici.
- `auth.schemas.ts` contient un schéma par formulaire, ainsi que le type TypeScript du formulaire (`LoginForm`, `RegisterForm`…).

---

## 8. Couche API (désactivée)

En attendant que l'API soit testée, **tout le code qui appelle le serveur est en commentaire**. Rien n'a été supprimé.

### Les fichiers concernés

| Fichier | Rôle quand il sera réactivé |
|---|---|
| `config/env.ts` | URL de l'API : `EXPO_PUBLIC_API_URL`, sinon l'IP de la machine Metro, port 3000 |
| `lib/api/client.ts` | `fetch` avec `?api-version=v1` ajouté automatiquement, JSON, délai max de 15 s, jeton `Bearer` |
| `lib/api/api-error.ts` | `ApiError` : statut HTTP, message, détails par champ |
| `lib/storage/secure-storage.ts` | Keychain (iOS) ou Keystore (Android), et `localStorage` sur le web |
| `services/auth.service.ts` | Une fonction par route : `signup`, `login`, `activateAccount`, `resendOtp`, `forgotPassword`, `resetPassword`, `refresh`, `logout` |
| `services/session-store.ts` | Enregistre et relit la session (jetons + utilisateur) |
| `providers/auth-provider.tsx` | Contexte global : `user`, `isAuthenticated`, `signIn`, `signOut`, restauration de la session au démarrage |
| `hooks/use-auth.ts` | `useAuth()` pour lire ce contexte dans un écran |
| `utils/api-error-message.ts` | Traduit les erreurs de l'API en français (« E-mail ou mot de passe incorrect. »…) |

### Réactiver l'API

1. Décommenter les 9 fichiers ci-dessus. Chacun commence par un bandeau « INTÉGRATION API DÉSACTIVÉE ».
2. Décommenter chaque bloc marqué `API —`. Pour les retrouver tous :
   ```bash
   grep -rn "API —" src
   ```
   On en trouve dans `app/_layout.tsx` (le `AuthProvider`), `app/(tabs)/_layout.tsx` (la protection des onglets), `app/auth/_layout.tsx`, `app/(tabs)/home.tsx` et dans chaque écran `app/auth/*`.
3. Dans chaque écran, supprimer la ligne de navigation « factice » qui suit le bloc `API —`. Le `router.push` / `replace` est déjà inclus dans le bloc décommenté.
4. Côté API : `JWT_SECRET` doit faire au moins 32 caractères dans `api/.env`. Avec une valeur vide, la connexion renvoie une erreur 500.
5. Sur un vrai téléphone, si l'IP de Metro ne suffit pas (réseau de WSL), créer `mobile/.env` avec :
   ```
   EXPO_PUBLIC_API_URL=http://<IP-du-PC>:3000
   ```

### Ce qui se passera une fois réactivée

- **Connexion :** les jetons sont gardés de façon sécurisée si « Se souvenir de moi » est coché. Si le compte n'est pas encore activé (erreur 403), l'app renvoie un code et ouvre l'écran OTP.
- **Onglets :** un utilisateur non connecté qui ouvre les onglets est renvoyé vers `welcome`, et un utilisateur connecté ne voit plus les écrans d'auth.
- **Pas encore fait :** le renouvellement automatique du jeton d'accès quand il expire (`authService.refresh` existe, mais rien ne l'appelle).

---

## 9. Écran d'intro en détail

`app/aniamtion.tsx` ; les durées sont réglables dans `constants/animation.ts`.

| Temps | Ce qui apparaît |
|---|---|
| 0 ms | Fond vert foncé (même couleur que le splash natif, donc pas de flash) |
| 150 ms | Le logo rebondit, et les anneaux commencent à pulser |
| 650 ms | La coche menthe apparaît, et le nom « Sérénité RDV » arrive par le bas |
| 900 ms | La barre de progression et « Passer » apparaissent |
| 950 ms | Le slogan arrive par le bas |
| 2 800 ms | Passage à `welcome` avec un fondu |

- Toucher l'écran, ou « Passer », va tout de suite à `welcome`.
- **Animation réduite :** si l'option est activée dans le téléphone, il n'y a ni rebond ni anneaux, et l'intro dure 1,2 s (`useReducedMotion`).
- Le splash natif (`app.json` → `expo-splash-screen`, fond `#0F4F45`) reste affiché jusqu'au chargement des polices, puis `SplashScreen.hideAsync()` dans `app/_layout.tsx` le masque.

---

## 10. Recettes

**Ajouter un écran d'auth**
1. Créer `src/app/auth/mon-ecran.tsx`, qui exporte un composant par défaut.
2. Si l'écran a un formulaire, ajouter son schéma dans `validation/auth.schemas.ts`.
3. Mettre ses styles dans `src/styles/screens/auth/mon-ecran.styles.ts`, et réutiliser `form-screen.styles.ts` pour la mise en page commune.
4. Y aller avec `router.push('/auth/mon-ecran')`.

**Ajouter un composant réutilisable**
1. Créer `components/ui/mon-composant.tsx` et `styles/ui/mon-composant.styles.ts`.
2. Ne prendre les couleurs que dans `AppColors`, et le texte que via `AppText`.

**Changer une couleur de la marque :** modifier `Palette` dans `constants/colors.ts`.

**Changer la durée de l'intro :** modifier `IntroTiming.total` dans `constants/animation.ts`.

---

## 11. Commandes utiles

```bash
npx expo start            # lancer (scanner le QR code avec Expo Go SDK 58)
npx tsc --noEmit          # vérifier les types
npx eslint src            # lint
npx expo install <pkg>    # ajouter une librairie (versions compatibles avec le SDK)
```

- `.npmrc` contient `legacy-peer-deps=true`, pour contourner un conflit de dépendance optionnelle de `@hookform/resolvers`.
- Erreurs connues qui viennent du template Expo, pas de ce code : un avertissement de type dans `app-tabs.web.tsx`, et une règle de lint dans `hooks/use-color-scheme.web.ts`.
- Si Expo Go demande une mise à jour : le projet est en SDK 58, il faut donc Expo Go 58 (voir https://expo.dev/go).
