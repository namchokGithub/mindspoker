# UI/UX Rules

Rules for all MindsPoker screens and components. The visual direction is preliminary; the other sections are requirements.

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
- Keep Score, Target, Hands, and Discards visible throughout gameplay.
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
- Use decorative fonts for headings only.
- Use `tabular-nums` for scores and other changing numbers.
- Use Lucide or custom SVG icons, not emoji.

## Preliminary Visual Direction

Modern Fantasy with elegant card design. Exact colors and fonts are not decided; keep the neutral temporary theme until they are.

- **Background:** Deep navy or deep purple
- **Accent:** Gold, reserved for primary actions and rewards
- **Card face:** Ivory
- **Type:** Serif headings with sans-serif body text
- **Avoid:** Casino-style green felt and heavy 3D effects

## Known Gaps

Remove each item once it is fixed.

- On mobile, overlapping cards in `CardHand` expose only 32px of tappable width. Use two rows or expand the cards on tap.
- `PlayingCard` uses `text-red-600` instead of a semantic suit token.
- Disabled buttons in Gameplay and Shop do not explain why they are unavailable.
