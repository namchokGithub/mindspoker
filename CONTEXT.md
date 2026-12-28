# MindsPoker — Project Context

> Quick-reference context for developers and AI agents. Follows the rules in [`AGENTS.md`](AGENTS.md) and reflects the verified state of the repository at **v0.5.0-beta**.

## 1. Project Summary

- **Name:** MindsPoker
- **Version:** `0.5.0-beta` (source of truth: `package.json`, surfaced via `src/lib/version.ts`)
- **Type:** Single-player poker roguelike deckbuilder inspired by Balatro and Silver Palace
- **Demo:** <https://namchokgithub.github.io/mindspoker/> (GitHub Pages via `.github/workflows/deploy.yml` on push to `release`)
- **Status:** Early development. Engine v1 is complete and a full 6-round run (plus endless mode) is playable locally in Thai and English, with local saves, profiles, classes, relics, quests, story chapters, sacrifice/evolution, contracts, shop, challenges, score animations, music, and sound effects. E2E tests are not yet implemented.

## 2. Tech Stack

### Installed (`package.json`)

- **Core:** React 19, TypeScript `~6.0.3` (stay `< 6.1` until `typescript-eslint` supports newer), Vite 8
- **Routing:** React Router 8 (`createBrowserRouter` with `basename: import.meta.env.BASE_URL`)
- **Styling & UI:** Tailwind CSS v4 (`@tailwindcss/vite`), shadcn/ui (`radix-ui`, `class-variance-authority`, `tw-animate-css`), Lucide React
- **Animation:** Motion 15, `lottie-web` (main menu logo animation only, through `LottiePlayer`), PixiJS 8 (`palace-effects.ts`, `table-effects.ts`, `card-effects.ts`, and `celebration-effects.ts` in `src/components/scene/`, loaded on demand)
- **State:** Zustand 5
- **Persistence & Validation:** Dexie.js 4 (IndexedDB), Zod 4 (imported from `zod/mini`)
- **Audio:** ZzFX (sound effects) and Tone.js (music), made in code without audio files
- **Fonts:** `@fontsource-variable/cinzel` (English headings, card ranks), `@fontsource/chakra-petch` (Thai headings 600, titles & scores/multipliers 700), `@fontsource/ibm-plex-sans-thai` (buttons 500–600, descriptions/tooltips/story 400)
- **i18n:** Custom typed dictionaries in `src/i18n/` (`en`, `th`) — no external i18n library
- **Testing & Quality:** Vitest 5 (unit), Playwright (E2E configured, no specs yet), ESLint 10, Prettier 3
- **Package Manager:** `pnpm` (requires Node.js `22.22+`, `24.x`, or `26+`)

### Planned (Not Installed)

- `dnd-kit` (optional drag-and-drop)

## 3. Commands

```bash
pnpm install        # Install dependencies
pnpm dev            # Run local dev server (vite --open)
pnpm build          # Type check + production build (tsc -b && vite build)
pnpm preview        # Preview production build
pnpm typecheck      # Type check only (tsc -b)
pnpm lint           # Run ESLint
pnpm format         # Format with Prettier
pnpm format:check   # Check Prettier formatting
pnpm test           # Run Vitest unit tests once
pnpm test:watch     # Run Vitest in watch mode
pnpm test:e2e       # Run Playwright E2E tests (install chromium first)
```

## 4. Architecture & Core Principles

1. **Engine-First & Isolated:** All game rules live in `src/engine/`. ESLint (`eslint.config.js`) enforces that `src/engine/**/*.ts`:
   - Can only import from within `src/engine` (or `vitest` in tests).
   - Cannot access browser globals (`window`, `document`, `navigator`, `localStorage`, `sessionStorage`, `indexedDB`, `fetch`, `performance`, `crypto`, `Date`).
   - Cannot call `Math.random()`.
   - External code must import from `@/engine` (public barrel `src/engine/index.ts`) only, never internal engine modules (except `@/engine/testing` in tests).
2. **Deterministic:** Seeded RNG (`sfc32` + `cyrb128` in `src/engine/rng.ts`) guarantees identical results and exact replays (`replayRun`) for the same seed, config, and action sequence.
3. **Data-Driven:** Game content (modifiers, enhancements, evolutions, contracts, opponents, classes, relics, quests, challenges, targets) is defined as data in `src/content/` and passed into the engine via `GameConfig`.
4. **Modular UI:** UI components display engine state/results and dispatch `GameAction`s through `useGameStore`. Use `previewHand`, `previewSacrifice`, and `ActionError` instead of duplicating rules in UI.
5. **Translated:** All user-facing text (including accessible names and content titles/descriptions) lives in `src/i18n/`. `en.ts` defines the `Messages` type; missing translations fail type checking.
6. **Local-First & Web-First:** Runs entirely in the browser with no backend or accounts. Use `@/` for `src/` imports and prefix `public/` asset URLs with `import.meta.env.BASE_URL`.

### Dependency Flow

```text
src/app, src/features ──> src/stores ──> src/engine (public index)
                                │
                                └──> src/content ──> src/engine (public index)
```

### Engine Public API (`src/engine/index.ts`)

- Lifecycle & Actions: `startRun`, `applyAction`, `previewHand`, `previewSacrifice`, `replayRun`, `ENGINE_VERSION`
- Config & Rules Helpers: `createDefaultConfig`, `getContractDefinition`, `getOpponentDefinition`, `getRaise`, `getMaxTargetScore`, `getActiveRules`, `getHandBase`, `getRoundMoney`, `getTargetScore`
- Types: re-exported from `src/engine/types.ts`

## 5. Repository Structure

```text
src/
  app/              # App root, router, page layout, replaced-tab guard page
  engine/           # Pure deterministic TS game engine + colocated *.test.ts
  content/          # Data definitions for rules, modifiers, cards, progression + tests
  i18n/             # Language registry (languages.ts), en.ts, th.ts, use-messages.ts
  features/         # Screen modules:
    main-menu/      #   Menu, logo with magic ring, profile badge, class picker
    gameplay/       #   Fixed game stage with its zones, and overlays for results, rewards, and the shop
    profiles/       #   Profile management (up to 5) and first-visit welcome screen
    quests/         #   Story timeline, class stories, side quests
    relics/         #   Loadout with 3 slots, collection with filters
    settings/       #   Language, audio, reduced motion, version info
    audio-playground/ # Tuning of all sounds at /audio (development only)
  persistence/      # Dexie DB, Zod-validated save/load modules, multi-tab claim logic
  stores/           # Shared Zustand stores (game, profiles, records, settings, tab, next-run-config)
  audio/            # Procedural sound effects and music (play-sound.ts, play-music.ts, sound-engine.ts)
  components/
    cards/          # Reusable playing card rendering, flights, flips, and seals
    compendium/     # The book window for looking things up, and the list of poker hands
    scene/          # Palace hall, and the PixiJS effects
    ui/             # shadcn/ui primitives (button, dialog, switch)
  lib/              # Shared utilities (version, formatting, random ID, run continuation check)
public/
  images/           # Mascot artwork, favicon, Lottie logo JSON, card pictures, nature slime (kept but not used)
docs/               # Requirements, implementation plan, UI/UX rules, unique mechanics, game-core specs
```

## 6. Routes (`src/app/router.tsx`)

| Path        | Component      | Purpose                                         |
| ----------- | -------------- | ----------------------------------------------- |
| `/`         | `MainMenuPage` | Start/continue run, difficulty/challenge, class |
| `/play`     | `GameplayPage` | Active run, scoring, rewards, shop, contracts   |
| `/profiles` | `ProfilesPage` | Create/switch/manage up to 5 local profiles     |
| `/quests`   | `QuestsPage`   | Cross-run quests and 7-chapter story            |
| `/relics`   | `RelicsPage`   | Buy relics with coins and equip up to 3 slots   |
| `/settings` | `SettingsPage` | Language, sound, volumes, reduced motion, version |
| `/audio`    | `AudioPlaygroundPage` | Tune sounds and music, development only  |
| `*`         | Redirect `/`   | Fallback to main menu                           |

Multi-tab safety: opening the app in a second tab marks the older tab as replaced (`useTabStore.isReplaced`), halts saves in the older tab, and displays `ReplacedTabPage` with a button to reclaim control (`src/persistence/claim-tab.ts`).

## 7. Game Systems & Content Inventory

- **Difficulties (`src/content/game-config.ts`):** 6 rounds + endless mode (`endlessGrowth: 1.5`).
  - `easy`: `[200, 300, 500, 900, 1500, 2200]`
  - `normal`: `[350, 600, 950, 1550, 2400, 3600]`
  - `hard`: `[450, 850, 1500, 2700, 4500, 7200]`
- **Poker Hands:** 10 hand types (`highCard` through `royalStraightFlush`), 9 levelable (`LeveledHandType`).
- **Modifiers (`src/content/modifiers.ts`):** 12 modifiers (`heart-boost`, `pair-double`, `full-discard`, `big-draw`, `round-growth`, `four-flush`, `heart-echo`, `short-straight`, `extra-card`, `spade-edge`, `court-cards`, `double-up`). Order matters for reward shuffle — append new ones at the end.
- **Special Cards / Enhancements (`src/content/enhancements.ts`):** 5 types (`bonus`, `power`, `crystal`, `echo`, `wild`). Sold in shop; deck removal allowed down to `minDeckSize: 40`.
- **Sacrifice & Evolutions (`src/content/evolutions.ts`):** Once per round (base), sacrifice a hand to evolve cards for the rest of the run: `power` (+40 chips on score), `resonance` (x1.75 mult on matching rank), `vigil` (x1.3 mult while held), `tribute` (+3 money on discard).
- **Poker Contracts (`src/content/contracts.ts`):** 5 between-round risk/reward bets (`perfectionist`, `swift`, `overkill`, `martyr`, `last-stand`), choosing from 2 (base).
- **Opponents (`src/content/opponents.ts`):** 4 opponents (`gatekeeper`, `moneylender`, `gravedigger` in round 3, `past-self` in round 6) that reveal a card after each play or sacrifice that does not win the round, which may raise the target. Every 3rd round in Endless. None in Challenges.
- **Summon the Flora Deity (`hand-memo.tsx`, `summoning-ring.tsx`):** A magic ring on the table that remembers the selected hand, to compare its score with the next selection. Display only: it uses `previewHand` and changes nothing in the game.
- **Classes (`src/content/classes.ts`):** 6 classes modifying `GameConfig`: `wanderer`, `gambler`, `alchemist`, plus 3 quest-unlocked classes (`strategist`, `merchant`, `trickster`). Ignored in Challenges.
- **Relics (`src/content/relics.ts`):** 19 permanent profile items (`royal-crown`, `old-key`, `merchants-coin`, `lost-hourglass`, `loaded-dice`, `blood-chalice`, `cursed-mirror`, `last-candle`, `broken-compass`, `echo-crystal`, plus one for each class: `travelers-map`, `high-rollers-ring`, `philosophers-stone`, `war-table`, `golden-ledger`, `jesters-mask`), bought with coins, and three given by the story: `stopped-watch`, `slimes-hat`, `book-of-names`; up to `RELIC_SLOTS = 3` equipped per run. Applied as starting modifiers + config changes. Ignored in Challenges.
- **Quests & Story (`src/content/quests.ts`):** 13 cross-run quests (paying coins; 3 unlock classes) + 12 class story scenes (`src/content/class-stories.ts`) + 7 sequential story chapters (`awakening`, `sacrifice`, `promise`, `ruined-city`, `past-life`, `last-bet`, `other-chair`), three of which give a relic.
- **Challenges (`src/content/challenges.ts`):** 4 rule-altering 6-round runs (`no-discards`, `small-hand`, `no-shop`, `two-suits`). No endless mode, no classes, no relics.

## 8. State, Persistence & Localization

- **Stores (`src/stores/`):**
  - `game-store.ts`: Holds current `GameState`, replay `actions`, and latest `eventBatch`; syncs events to `records-store`.
  - `profiles-store.ts`: Active profile and list of up to 5 profiles, each with its class and its bought and equipped relics.
  - `records-store.ts`: Per-profile stats (also counted per class), best rounds, completed challenges, and beaten opponents. Coins, completed quests, and story relics are derived from these.
  - `settings-store.ts`: Shared app settings (language, sound, volumes, reduced motion).
  - `tab-store.ts`: Tracks `isReplaced` for multi-tab protection.
  - `next-run-config.ts`: Pending run configuration between menu and gameplay.
  - `features/gameplay/selection-store.ts`: Local card selection state.
- **Persistence (`src/persistence/`):**
  - Dexie database `mindspoker` (schema v2) with single `entries` table keyed by `'settings' | 'profiles' | 'run:${profileId}' | 'records:${profileId}'`.
  - All persisted payloads are validated on read with Zod (`zod/mini`).
- **Localization (`src/i18n/`):**
  - Supported: `en` (English), `th` (ไทย). Thai is the default on the first visit, whatever the browser's language (`defaultLanguage`).
  - Game term names (poker hands, modifiers, special cards, evolutions, contracts, opponents, classes, relics) stay in English in the Thai UI per `docs/ui-ux-rules.md`.

## 9. UI/UX Guidelines (`docs/ui-ux-rules.md`)

- **Theme:** Single dark theme (direction in `docs/THEME_CONCEPT.md`, tokens and panel styles in `src/index.css`): plum background, wine panels, magenta primary actions and felt, gold for selection/results/trim, violet for evolution, ivory card faces with gold edges. Avoid green casino felt and heavy 3D effects.
- **Accessibility & Input:** Min width `320px` with no horizontal page scroll; hidden scrollbars with working touch/wheel/keyboard scroll; `>= 44x44px` tap targets; never rely on color alone; tap/click primary (hover info must work on touch/keyboard); respect system and in-game reduced motion; `tabular-nums` for changing numbers; Lucide/custom SVG icons only (no emoji).
- **Gameplay HUD:** Keep Score, Target, Hands, and Discards visible throughout gameplay; selecting cards must not shift the hand; scoring animation must be skippable and never gate engine state.

## 10. Current Focus & Remaining Work (`docs/IMPLEMENTATION_PLAN.md`)

- **Recently Added (0.5.0-beta in `CHANGELOG.md`):** Opponents with three quests; Broken Compass, Echo Crystal, and one relic for each class; class stories, a seventh chapter, and three relics from the story; the new theme, cards, and gameplay stage; music and sound effects; a tutorial and a guide; and a ring that remembers a hand.
- **Recently Fixed (0.5.0-beta in `CHANGELOG.md`):** Reloading a run with relics preserves progress; multi-tab overwrite protection with takeover button.
- **Next Up:**
  1. Playwright E2E tests in `e2e/`.
  2. Foil and Holographic card effects (CSS/SVG while keeping rank/suit readable).
  3. Fan hand layout (Motion + reduced motion).
- **Unique Mechanic Backlog:** Character art and story for opponents; story illustrations; Races.
- **Later / Optional:** `dnd-kit`, PWA, Tauri, Cloud Save.

## 11. Documentation Index

| Document                                   | Purpose                                             |
| ------------------------------------------ | --------------------------------------------------- |
| [`AGENTS.md`](AGENTS.md)                   | AI agent instructions, policies, git/testing rules  |
| [`README.md`](README.md)                   | Project overview, setup, deployment                 |
| [`CHANGELOG.md`](CHANGELOG.md)             | Completed features and version history              |
| [`docs/IMPLEMENTATION_PLAN.md`](docs/IMPLEMENTATION_PLAN.md) | Remaining work, priorities, and risks     |
| [`docs/requirement.md`](docs/requirement.md) | Product requirements and tech notes               |
| [`docs/ui-ux-rules.md`](docs/ui-ux-rules.md) | Mandatory UI/UX and visual direction rules        |
| [`docs/unique-mechanic.md`](docs/unique-mechanic.md) | Core mechanic design (Sacrifice, Evolution, etc.) |
| [`docs/game-core/CORE_GAME_RULES.md`](docs/game-core/CORE_GAME_RULES.md) | Authoritative game rules and numbers |
| [`docs/game-core/ENGINE_REQUIREMENTS.md`](docs/game-core/ENGINE_REQUIREMENTS.md) | Engine specs and public types |
| [`docs/game-core/ENGINE_ARCHITECTURE.md`](docs/game-core/ENGINE_ARCHITECTURE.md) | Engine module layout and data flow |
