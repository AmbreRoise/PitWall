# 🏎️ PitWall

PitWall est un **dashboard de données Formule 1**, construit en **React/TypeScript**, réalisé en projet personnel pour démontrer des compétences front-end concrètes : consommation d'API, gestion d'état, routing, design system cohérent et temps réel.

## ✨ Fonctionnalités

- **Standings** — Classements pilotes/constructeurs sous forme d'onglets, sélecteur de saison, tableaux dont l'en-tête reste fixe au défilement.
- **Teams** — Recherche + liste des écuries dans une sidebar, panneau de détail (stats, pilotes de l'écurie).
- **Drivers** — Même logique que Teams : sidebar + détail avec stats de carrière, résultats de saison par année, gestion des abandons (DNF).
- **Tracks** — Grille de circuits avec filtres combinés (nom, pays, ville) et page de détail dédiée.
- **Races** — Timeline de la saison (cartes de courses défilables horizontalement) + zone de détail par manche : podium, résultats par session (FP1/2/3, qualifs, course, sprint), avec cache et détection automatique des sprints.
- **Compare** — Comparaison de deux pilotes côte à côte, recherche avec autocomplétion, barres de progression opposées montrant l'avantage de l'un sur l'autre (points, victoires, podiums, position).
- **Live** — Suivi en direct d'une session (position, écarts, dernier tour, pneus, arrêts), bannière drapeaux/direction de course, météo ; sinon affichage de la prochaine session à venir.

## 🛠️ Stack technique

- **React** + **TypeScript**
- **React Router v7**
- **[f1api.dev](https://f1api.dev)** — données historiques et statiques (pilotes, écuries, circuits, résultats, classements)
- **[OpenF1](https://openf1.org)** — données de session en direct (timing, météo, direction de course)

L'accès aux API passe par des wrappers dédiés :
- `f1api.ts` pour les données historiques
- `openf1api.ts` pour le temps réel

Les deux wrappers partagent un seul fichier de types, `types.ts`.

## 🎨 Design

Design réalisé avec l'aide d'une IA. Thème sombre cohérent piloté par des variables CSS custom (`index.css`) :
- Couleur d'accent `--f1-red: #E10600`
- Palette de fonds (`--bg-sidebar`, `--bg-elevated`, `--bg-primary`...)
- Rayons de bordure standardisés (`--radius-sm/md/lg`)

Chaque nouvelle page réutilise les classes de composants existantes (`.standings-table`, `.tabs-pill`, `.team-badge`, etc.) plutôt que d'introduire de nouveaux styles ad hoc.

## 🚀 Démarrage

```bash
git clone https://github.com/AmbreRoise/PitWall.git
cd pitwall
bun install
bun run dev
```

## 📁 Structure du projet

```
src/
├── api/
│   ├── f1api.ts          # Wrapper pour f1api.dev
│   ├── openf1api.ts      # Wrapper pour OpenF1 (live)
│   └── types.ts          # Types partagés par les deux wrappers
├── routes/
│   ├── Standings.tsx
│   ├── Teams.tsx / Team.tsx
│   ├── Drivers.tsx / Driver.tsx
│   ├── Tracks.tsx / Track.tsx
│   ├── Races.tsx / Round.tsx
│   ├── Compare.tsx
│   ├── Live.tsx
│   └── root.tsx
├── index.css
└── main.tsx
```
