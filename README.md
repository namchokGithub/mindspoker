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
- Cloudflare Pages (planned deployment)
- PixiJS and dnd-kit (optional, not installed)

## Getting Started

Requires Node.js 22.22+ (22.x), 24.x, or 26+, and pnpm.

```bash
pnpm install
pnpm dev
```

## Deployment

The game is a static site for Cloudflare Pages. It is not deployed yet. Connect the repository in the Cloudflare dashboard with these settings:

- **Build command:** `pnpm build`
- **Build output directory:** `dist`
- **Environment variable:** `PNPM_VERSION`, set to the version in `packageManager` in `package.json`

`.node-version` selects Node.js 24. Do not add a top-level `404.html`: without one, Pages serves the app for every route.

## Development Principles

- Engine-first
- Local-first
- Web-first
- Modular architecture
- Deterministic game logic
- Data-driven game content

## Project Status

Early Development — a full six-round run is playable in Easy or Normal. Players choose a modifier or a hand level after each round, and any run can be replayed from its seed. Runs and settings are saved in the browser. Scoring is animated with sound effects. The shop is a placeholder, and special cards are not implemented.

## License

Not yet determined.

---

© _2026 Namchok Singhachai._
