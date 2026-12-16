# Sérénité RDV

Plateforme de prise de rendez-vous pour les petits établissements (salons de coiffure, coachs, espaces d'étude…).

- Le **client** trouve un service et envoie une demande de réservation depuis l'**application mobile**.
- Le **propriétaire** confirme ou refuse la demande depuis son **espace web**, et gère son agenda, ses services et son équipe.
- L'**administrateur** valide les établissements, gère les catégories et surveille la plateforme depuis la **console web**.

```
mobile (clients) ───────────────┐
                                ├──► api ──► PostgreSQL
admin (propriétaires + admins) ─┘
```

## Les trois parties

Chaque dossier a son README détaillé : installation, fonctionnalités, organisation du code et travail restant.

| Dossier | Rôle | Technologies | README |
|---|---|---|---|
| `api/` | API REST commune : comptes, établissements, créneaux, réservations, avis, notifications, administration (31 tables) | Fastify 5, TypeScript, PostgreSQL, Drizzle, Swagger | [api/README.md](api/README.md) |
| `admin/` | Application web : espace propriétaire et console d'administration | Next.js 16, React 19, Tailwind CSS 4, shadcn/ui | [admin/README.md](admin/README.md) |
| `mobile/` | Application des clients | Expo 58, React Native, Expo Router | [mobile/README.md](mobile/README.md) |

## Lancer le projet en local

**Prérequis :** Node.js 22, Docker (pour PostgreSQL), et Expo Go sur un téléphone pour l'application mobile.
Chaque dossier contient un `.env.example` prêt pour le local : il suffit de le copier.

1. **API** en premier (port 3000) : voir [api/README.md](api/README.md).
2. **Web** (port 3001) : voir [admin/README.md](admin/README.md).
3. **Mobile** (Expo Go) : voir [mobile/README.md](mobile/README.md).

**Pour essayer rapidement :**
- console admin : http://localhost:3001/login avec `admin@serenite-rdv.local` / `Admin1234!` ;
- les comptes client et propriétaire se créent depuis les écrans d'inscription ; en local, **le code reçu par e-mail vaut toujours `123456`** ;
- parcours : l'admin crée une catégorie → le propriétaire crée son établissement → l'admin le valide → le propriétaire ajoute un service et ses horaires (*Agenda*) → le client réserve sur le mobile → le propriétaire confirme dans *Réservations*.

## Mise en ligne

API sur AWS EC2 (pm2 + Caddy), base sur Neon, web sur Vercel, mobile via EAS. À chaque tag `v*`, le workflow `.github/workflows/release.yml` vérifie les trois applications puis crée la release GitHub.
