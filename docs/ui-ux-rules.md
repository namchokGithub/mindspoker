# UI/UX Rules

Rules for all MindsPoker screens and components. The visual direction describes the current theme; the other sections are requirements.

## Cards

- Keep rank and suit readable at all times, including when cards overlap or use foil or holographic effects.
- Do not use color alone to show suit, rarity, or state. Add an icon, text, or shape.
- Make these states visually distinct: default, hover, focus, selected, disabled, and scoring.

## Input

- Make tap or click the primary input. Anything revealed on hover must also be available on touch and keyboard.
- Treat dragging as optional. Provide tap and keyboard alternatives with the same result.
- Give buttons and cards a tappable area of at least 44×44 CSS pixels. For overlapping cards, measure only the exposed area.
- Explain why an action is unavailable, using visible text near the control.
- Keep keyboard focus visible and give icon-only buttons an accessible name.

## Layout

- Support widths from 320px without horizontal page scrolling.
- Hide all scrollbars. Scrolling must still work by touch, wheel, and keyboard.
- Keep Score, Target, Hands, and Discards visible throughout gameplay, except behind an open dialog.
- Selecting cards must not move the hand.
- On mobile, place the hand and primary actions in the lower half of the screen.

## Animation

- Use 150–200ms for hover and selection, and 200–350ms for drawing and discarding. Springs should settle in a similar time.
- Let players speed up or skip scoring sequences.
- Calculate results in the engine first. Animation only presents them, and game state must never depend on an animation finishing.
- Keep state correct when input is rapid or interrupts an animation.
- Respect both the system reduced-motion preference and the in-game setting. Remove movement, but keep all information.

## Color and Typography

- Use semantic theme tokens. Do not put raw color values in components.
- Meet a contrast ratio of at least 4.5:1 for normal text, and 3:1 for large text and meaningful icons.
- Use decorative fonts for headings and card ranks only.
- Use `tabular-nums` for scores and other changing numbers.
- Use Lucide or custom SVG icons, not emoji.

## Languages

- Put every text the player can see or hear in `src/i18n`, including accessible names. Do not write text in components.
- Keep names of poker hands, modifiers, special cards, evolutions, contracts, opponents, classes, and relics in English in the Thai version.
- Check new screens in every language at 320px. Do not rely on the length or word order of English.
- Let each language build its own sentences. Do not join translated parts in components, except a label and its value.

## Visual Direction

The creative direction is in `docs/THEME_CONCEPT.md`: a royal casino with arcane magic and a playful mascot. There is one dark theme. Its tokens, and the `panel` and `panel-royal` styles, are in `src/index.css`.

- **Background:** Midnight plum (`background`), with royal wine for panels (`card`)
- **Primary actions:** Magenta (`primary`) with a gold edge. Use it for fills only, because it is too dark for text or icons on panels
- **Other actions:** Wine with a faint gold edge (`secondary` buttons), or a plain outline for the least important ones
- **Gold:** Selection, results, progress, and prices (`gold`), and thin trim. Do not use it to fill buttons
- **Violet:** Magic and evolution only (`arcane`)
- **Panels:** `panel` for content, and `panel-royal`, with a double gold frame, for dialogs
- **Scene:** `PalaceBackdrop` puts the palace hall behind a page. Its still picture must look complete alone, because the PixiJS effects do not run with reduced motion or without fast WebGL. Text over it needs a panel or dark shading. Pages with a lot to read use `isQuiet`, which is darker and has no effects
- **Stories:** `StoryJournal` shows a timeline. From 768px, the open entry is in a panel beside it. Below that, it opens under its title, and the current quest is always open. Do not nest anything else that opens and closes inside it
- **Royal buttons:** `RoyalButton`, with a carved gold frame, for the few main actions of a page with a scene. Use one `primary` at most, and `Button` everywhere else
- **Card face:** Ivory with a gold edge
- **Special cards:** A magenta badge with an icon for each type. Cards at least 72px wide also show the name, and the accessible name always includes it. A Wild card shows all four suits instead of one
- **Evolved cards:** A dark square badge with a violet icon, with the same name rules as special cards
- **Table:** Magenta felt with a dark rim, gold lines, and flat SVG chips. Card slots show the selected or played hand
- **Type:** Cinzel for English headings and card ranks, Chakra Petch for Thai headings (600) and game titles / scores / multipliers (700), and IBM Plex Sans Thai for buttons (500–600) and body, descriptions, tooltips, and story text (400)
- **Avoid:** Casino-style green felt and heavy 3D effects
