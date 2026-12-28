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
- ZzFX + Tone.js
- IndexedDB + Dexie.js
- Zod
- Vitest + Playwright
- pnpm
- GitHub Pages (demo deployment)
- PixiJS for background effects
- dnd-kit (optional, not installed)

## Getting Started

Requires Node.js 22.22+ (22.x), 24.x, or 26+, and pnpm.

```bash
pnpm install
pnpm dev
```

## Localization & Glossary

All UI and game text lives in [`src/i18n/`](src/i18n/) (`en.ts` and `th.ts`). This repository includes the [`glossary-forge`](https://github.com/AppleBoiy/glossary-forge) skill locally at `.agents/skills/glossary-forge/` (configured in [`.l10n.json`](.l10n.json)) to mine recurring terms and check Thai translation consistency.

```bash
python3 -B .agents/skills/glossary-forge/scripts/glossary.py mine    # Mine candidates → l10n/glossary.csv
python3 -B .agents/skills/glossary-forge/scripts/glossary.py check   # Check inconsistent term usage
python3 -B .agents/skills/glossary-forge/scripts/glossary.py report  # Generate l10n/glossary.html
```

Generated term base and review report live in [`l10n/glossary.csv`](l10n/glossary.csv) and [`l10n/glossary.html`](l10n/glossary.html).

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

Early Development, version 0.5.0-beta — a full six-round run is playable in Easy, Normal, or Hard, in Thai or English. After each round, players choose a modifier or a hand level, spend money in the shop, and can stake money on a contract. In rounds 3 and 6, an opponent can raise the target during the round. Once per round, a hand can be sacrificed to evolve its cards. A won run can continue in endless mode, where targets keep growing until the player loses. Four challenges change the rules of a run. Each profile picks one of six classes, completes quests and a seven-chapter story to earn coins, and buys relics for later runs. Any run can be replayed from its seed. Up to five profiles and the settings are saved in the browser. Scoring is animated, and all music and sound effects are made in code.

Finished work is listed in [`CHANGELOG.md`](CHANGELOG.md), and remaining work in [`docs/IMPLEMENTATION_PLAN.md`](docs/IMPLEMENTATION_PLAN.md).

## License

Not yet determined.

---

© _2026 Namchok Singhachai._
