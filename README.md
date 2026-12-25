# MindsPoker

A single-player poker roguelike deckbuilder inspired by Balatro and Silver Palace.

## Overview

MindsPoker combines classic poker mechanics with roguelike progression, strategic deckbuilding, powerful card modifiers, and satisfying score combinations.

## Core Features

- Poker-based scoring system
- Strategic deckbuilding
- Special cards and modifiers
- Card synergies and combinations
- Roguelike progression
- Seeded random generation
- Local save system
- Interactive card animations

## Tech Stack

- React + TypeScript + Vite
- Tailwind CSS v4 + shadcn/ui
- Custom TypeScript Game Engine
- React Router
- Zustand
- Motion
- Lucide React
- Howler.js
- IndexedDB + Dexie.js
- Zod
- Vitest + Playwright
- pnpm
- GitHub Pages (demo deployment)
- PixiJS and dnd-kit (optional, not installed)

## Getting Started

Requires Node.js 22.22+ (22.x), 24.x, or 26+, and pnpm.

```bash
pnpm install
pnpm dev
```

## Deployment

The demo is a static site on GitHub Pages: <https://namchokgithub.github.io/mindspoker/>

`.github/workflows/deploy.yml` runs linting and tests, then builds and deploys every push to `release`. It can also be started from the **Actions** tab. In the repository settings, **Pages > Source** must be **GitHub Actions**, and the `github-pages` environment must allow the `release` branch.

## Development Principles

- Engine-first
- Local-first
- Web-first
- Modular architecture
- Deterministic game logic
- Data-driven game content

## Project Status

Early Development, version 0.3.0-beta — a full six-round run is playable in Easy or Normal. After each round, players choose a modifier or a hand level and spend money in the shop, which also sells special cards and removes cards from the deck. A won run can continue in endless mode, where targets keep growing until the player loses. Four challenges change the rules of a run. Any run can be replayed from its seed. Runs, settings, the most rounds won, and completed challenges are saved in the browser. Scoring is animated with sound effects.

Finished work is listed in [`CHANGELOG.md`](CHANGELOG.md), and remaining work in [`docs/game-core/IMPLEMENTATION_PLAN.md`](docs/game-core/IMPLEMENTATION_PLAN.md).

## License

Not yet determined.

---

© _2026 Namchok Singhachai._
