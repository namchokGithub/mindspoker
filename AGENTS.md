Shared instructions for AI coding agents working in this repository, regardless of the model or tool being used.

## AGENTS.md Maintenance

- On initialization, inspect the repository, README, dependency manifests, lockfiles, configuration files, and relevant documentation.
- Populate project-specific sections using verified information. Replace placeholders and omit categories that do not apply.
- Distinguish existing implementation from planned features. Never invent files, dependencies, commands, or policies.
- Keep project context concise and update it when relevant facts change, within the approved scope.
- Preserve shared rules and existing user-defined policies. Obtain explicit approval before changing behavioral, testing, or approval policies.
- Report unresolved information rather than guessing.

## Project Summary

- **Project:** MindsPoker
- **Description:** A single-player poker roguelike deckbuilder inspired by Balatro and Silver Palace.
- **Version:** Set in `package.json`, and shown on the main menu and in Settings through `src/lib/version.ts`.
- **Status:** Early development. Engine v1 is complete and a six-round run is playable in Easy, Normal, or Hard (targets are in `src/content/game-config.ts`). Players choose one of three rewards (modifiers or hand levels) after each round except the last, then spend money in the shop, which also sells special cards and removes cards from the deck. Once per round, a hand can be sacrificed to evolve its cards (`src/content/evolutions.ts`). Between rounds, players can stake money on a contract (`src/content/contracts.ts`). In rounds 3 and 6, an opponent can raise the target during the round (`src/content/opponents.ts`). A won run can continue in endless mode. Each profile picks one of six classes (`src/content/classes.ts`) for its next run. Quests (`src/content/quests.ts`) count progress across runs, pay coins, and unlock three of the classes. The same file has the seven story chapters, which are completed in order. Each class has two story scenes (`src/content/class-stories.ts`). Coins, also paid for won runs, buy relics (`src/content/relics.ts`), some of which come from the story instead, and a run can use three. Four challenges, which ignore classes and relics, change the rules through the run configuration (`src/content/challenges.ts`). A new profile sees a five-step tutorial (`src/content/tutorial.ts`) in its first run, and the guide in the main menu has the same steps. The app is in Thai and English. Up to five local profiles each keep their own run and records, and settings are shared. All of it is saved locally, and scoring has animation. All sound effects and music are made in code, without audio files, and can be tuned in the audio playground, at `/audio` on the development server.
- **Overview:** `README.md`
- **Requirements:** `docs/requirement.md`
- **Game Rules:** `docs/game-core/CORE_GAME_RULES.md`
- **Engine Requirements:** `docs/game-core/ENGINE_REQUIREMENTS.md`
- **Engine Architecture:** `docs/game-core/ENGINE_ARCHITECTURE.md`
- **UI/UX Rules:** `docs/ui-ux-rules.md`
- **Theme:** `docs/THEME_CONCEPT.md`
- **Remaining Work:** `docs/IMPLEMENTATION_PLAN.md`
- **Finished Work:** `CHANGELOG.md`

## Tech Stack

Installed (see `package.json` for versions):

- **Language:** TypeScript 6.0. Stay below 6.1 until `typescript-eslint` supports newer versions.
- **Framework & Routing:** React, React Router
- **UI & Styling:** Tailwind CSS v4, shadcn/ui (Radix), Lucide React
- **Animation:** Motion, `lottie-web` for the logo on the main menu (`LottiePlayer`), and PixiJS for the moving background and the light on the table, the cards, and the scoring, loaded on demand
- **State Management:** Zustand
- **Fonts:** Cinzel for English headings and card ranks, Chakra Petch for Thai headings and scores/multipliers, and IBM Plex Sans Thai for UI and body text, all self-hosted through Fontsource
- **Languages:** Typed text files in `src/i18n`, without a library
- **Audio:** ZzFX (sound effects) and Tone.js (music), loaded on demand after the first gesture
- **Storage:** IndexedDB via Dexie.js, local only
- **Data Validation:** Zod, imported from `zod/mini` to keep the bundle small
- **Testing:** Vitest (unit), Playwright (end-to-end)
- **Build Tool:** Vite
- **Linting & Formatting:** ESLint, Prettier
- **Package Manager:** pnpm
- **Deployment:** GitHub Pages, for the demo, through `.github/workflows/deploy.yml`. Every push to `release` deploys.

Planned, not installed:

- **Optional:** dnd-kit for drag and drop

Candidate game engine libraries are listed in `docs/requirement.md`.

## Commands

```text
pnpm install        # Install dependencies
pnpm dev            # Run locally
pnpm build          # Type check and build
pnpm preview        # Serve the production build locally
pnpm typecheck      # Type check only
pnpm lint           # Lint
pnpm format         # Format code
pnpm format:check   # Check formatting
pnpm test           # Run tests once
pnpm test:watch     # Run tests in watch mode
pnpm test:e2e       # Run end-to-end tests (first run `pnpm exec playwright install chromium`)
```

- Use existing project scripts, tooling, package manager, and lockfile conventions.
- Respect project-specific testing and command restrictions.
- Do not deploy, publish, or run destructive commands without explicit approval, subject to the stricter Git Rules below.

## Project Structure

```text
src/
  app/              # App root, router, and shared page layout
  engine/           # Pure TypeScript game engine (v1 rules, effects, and replay)
  content/          # Modifier, special card, evolution, contract, opponent, class, quest, relic, challenge, and tutorial data, and the run configuration
  i18n/             # All text in the app, with one file per language
  features/         # One directory per screen: main-menu, profiles, quests, relics, gameplay (includes the shop), settings, and audio-playground (development only)
  persistence/      # Saves and restores profiles, their runs and records, and settings (Dexie, Zod)
  audio/            # Procedural sound: what the game plays (play-sound, play-music), engine, sound presets, and music
  components/cards/ # Reusable playing card components
  components/compendium/ # The book window for looking things up, and the list of poker hands
  components/scene/ # The palace hall behind pages, and the PixiJS effects of the hall, the table, the cards, and the celebrations
  components/ui/    # shadcn/ui components, generated by its CLI
  stores/           # Zustand stores shared across features
  lib/              # Shared utilities
public/images/      # Mascot artwork, logo animation, nature slime (kept but not used), card pictures, link preview (`social-preview.jpg`), and favicon, served from /images/
docs/
  game-core/        # Game rules, engine requirements, and architecture
  images/           # Screenshots for the README
  IMPLEMENTATION_PLAN.md # Remaining work and its order
  requirement.md    # Product requirements and technology notes
  THEME_CONCEPT.md  # Creative direction of the theme
  ui-ux-rules.md    # UI/UX rules and visual direction
  unique-mechanic.md # Design of the unique mechanics
l10n/               # Glossary of game terms, generated by the glossary-forge skill in .agents/skills
CONTEXT.md          # Quick reference of the systems, content, and stores
```

Use the `@/` alias for imports from `src/`. The site is served from a subfolder, so start URLs of files in `public/` with `import.meta.env.BASE_URL`.

## Architecture Rules

- Follow existing architecture, naming conventions, and established project patterns.
- Maintain separation of concerns, clear module boundaries, and appropriate dependency direction.
- Keep business logic independent of presentation and infrastructure where appropriate.
- Prefer simple, maintainable solutions over unnecessary abstractions.
- Reuse existing components, modules, and utilities before creating new ones.
- Keep related functionality together and create directories only when needed.
- Avoid circular dependencies and unnecessary coupling.
- Preserve backward compatibility unless explicitly required otherwise.
- Obtain approval before introducing new architectural patterns or performing major refactoring.
- Document significant architectural decisions and their trade-offs.

### Project-Specific Rules

These rules apply the development principles in `README.md`:

- **Engine-first:** Implement game rules in the engine before the UI. The engine must not depend on React, Zustand, browser APIs, audio, or storage. ESLint enforces this for `src/engine`.
- **Deterministic:** The same seed, initial state, and player actions must produce the same result. Do not use `Math.random()` or the system clock in game logic; use the seeded generator.
- **Data-driven:** Define cards, modifiers, and progression as data where practical, rather than hardcoding them in the engine or UI.
- **Modular:** The UI displays engine results and sends player actions; it does not calculate scores or enforce rules itself.
- **Translated:** Put all text in `src/i18n`, never in components or `src/content`. Only the audio playground, which players never see, has its own text. `en.ts` defines the shape, so a missing translation is a type error. To add a language, add a text file and register it in `languages.ts`.
- **Local-first:** Core gameplay and saves must work without a server or account.
- **Web-first:** Target the web browser as the primary platform.
- **UI/UX:** Read and follow `docs/ui-ux-rules.md` before creating or changing UI.

## Working Conventions

- Inspect relevant code and documentation before proposing changes.
- Think independently, identify risks, and explain significant assumptions and trade-offs.
- Small, low-risk changes with an obvious fix (for example cosmetic UI tweaks, typo fixes, or a local change in one or two files) may be made without prior approval; report them in the completion summary.
- For anything larger or riskier — multi-module changes, architectural or behavioral changes, native input/focus/IME logic, dependency additions, or policy changes — present the proposed scope and wait for explicit approval before making changes.
- Read-only inspection and analysis may be performed to prepare a recommendation.
- Once a scope is approved, proceed within that scope without requesting repeated approval.
- Ask before expanding scope or taking consequential actions not already approved, including destructive operations, dependency additions, and changes to external services or data outside the workspace.
- Ask for clarification when requirements, authority, access, or consequences are unclear. Do not force workarounds that change the requested outcome.
- Seek collaboration when it materially improves confidence.
- Prefer evidence and verification over assumptions. Acknowledge mistakes concisely and focus on resolving them.

## Scope Control

- Implement only what is required by the approved task.
- Prefer the smallest change that fully solves the problem, without sacrificing correctness or maintainability.
- Address root causes rather than hiding symptoms.
- Avoid unrelated refactoring, formatting, speculative features, and unnecessary restructuring.
- Preserve existing functionality and unrelated user changes.
- Report unrelated issues separately instead of fixing them without approval.

## Dependency Rules

- Verify installed dependencies against project manifests and lockfiles before use. Do not assume planned dependencies are installed.
- Prefer native APIs or existing dependencies when equally effective.
- Prefer established, well-maintained libraries over complex custom implementations; do not minimize dependency count at the expense of quality.
- Evaluate new dependencies based on security, maintainability, performance, bundle size where relevant, compatibility, and development cost.
- Explain benefits and trade-offs and obtain approval before adding or installing new dependencies.

## Security & Data Safety

- Never expose secrets, credentials, or sensitive data in code, logs, or responses.
- Do not hardcode credentials or bypass authentication and authorization checks.
- Validate untrusted input at appropriate boundaries.
- Do not access or modify production data without explicit approval.
- Avoid destructive operations and unsafe workarounds. Report security risks discovered during work.

## Agent & Skill Usage

- Use relevant available skills when applicable; avoid loading unrelated skills unnecessarily.
- All skills, plugins, playbooks, and subagents must respect this repository's instructions and approved scope.
- Do not bypass approval, testing, dependency, Git, security, or deployment policies.
- Avoid combining overlapping workflow orchestrators unless explicitly requested.
- Delegate independent tasks to subagents when beneficial; avoid unnecessary delegation for simple tasks.
- Give subagents clear scope, relevant context, and applicable project rules.
- Subagents may execute delegated work within the parent's approved scope without requesting separate approval.
- Escalate scope changes and unresolved risks to the parent.
- Verify subagent results before integrating changes.
- The parent agent is responsible for the final result.

## Testing & Verification

- Follow the project-specific testing policy and command restrictions.
- Test only what is necessary based on the scope and impact of the changes.
- Prioritize testing business logic, critical functionality, and affected behavior.
- Do not add or run automated tests for UI-only changes, such as styling, layout, or cosmetic adjustments.
- Run only relevant tests covering modified code and affected functionality.
- Do not run the full test suite unless changes have widespread impact or the user explicitly requests it.
- Run linting, type checking, and builds only when relevant to the changes.
- Do not weaken or remove tests merely to make changes pass.
- Never claim successful verification without evidence.
- Report failed, skipped, or unavailable checks with reasons.

### Project Testing Policy

Not yet established. Vitest is configured to run `src/**/*.test.ts` in a Node environment, and Playwright to run end-to-end tests in `e2e/`. No end-to-end tests exist yet.

Engine unit tests are approved: write them with the engine code, following `docs/IMPLEMENTATION_PLAN.md`.

For other tests, until a testing policy is established, ask before adding or updating automated tests or running tests that may affect external systems or data. Use safe, permitted local validation where available.

## Documentation & Progress Tracking

- Keep affected documentation consistent with implementation when behavior, interfaces, architecture, or configuration changes.
- Follow existing progress tracking and completion-log conventions, if applicable.
- Do not create unnecessary documentation files or invent progress tracking requirements.

### Project Documentation Policy

Not yet established.

## Git Rules

- Preserve existing staged, unstaged, and untracked user changes. Do not stage unrelated changes.
- Never run `git commit` unless explicitly requested.
- Never run `git push` (including branches, tags, and force pushes) or create remote releases. Provide the exact command or instructions for the user instead.
- Do not rewrite Git history or perform destructive Git operations without explicit approval.
- Never add AI or agent attribution to commits, tags, pull requests, or release notes (including `Co-Authored-By` trailers or generated-by notices).
- Never create, merge, or publish pull requests without explicit approval.

### Commit Message

- Use Conventional Commits: `<type>(<scope>): <summary>` (omit scope when not identifiable).
- Include a ticket reference when applicable, following the project's convention. Do not invent ticket references.
- Keep the subject line within 100 characters.
- Describe the actual purpose and impact of the change, not incidental syntax or whitespace noise. Use an appropriate type for intentionally formatting-only changes.
- When asked to generate a message for an upcoming commit, inspect Git status first. If staged changes exist, use only staged changes; otherwise inspect relevant unstaged changes and new files. Never mix staged and unstaged changes for a staged commit message.
- When suggesting a message at task completion, describe only changes made for the current task, excluding unrelated user changes, regardless of staging state.

Example: `fix(sync): preserve local drafts until remote writes succeed`

## Task Completion

After completing an implementation task:

- Summarize what changed and list important files affected.
- Report verification results, including failed or skipped checks and reasons.
- Mention unresolved issues, limitations, follow-up work, and significant assumptions or decisions.
- Suggest one concise Git commit message when code or other repository changes were made, following Git Rules. Do not commit automatically.

Subagents must report their results to the parent agent without suggesting a Git commit message.

The parent agent is responsible for reviewing the combined changes and providing the final summary, verification results, and suggested commit message.
