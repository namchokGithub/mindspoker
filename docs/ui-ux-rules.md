# UI/UX Rules

Rules for all MindsPoker screens and components. The visual direction describes the current theme; the other sections are requirements.

## Cards

- Keep rank and suit readable at all times, including when cards overlap or use foil or holographic effects.
- Do not use color alone to show suit, rarity, or state. Add an icon, text, or shape.
- Make these states visually distinct: default, hover, focus, selected, disabled, and scoring.

## Input

- Make tap or click the primary input. Anything revealed on hover must also be available on touch and keyboard.
- Text cannot be selected, so a double click or a drag never highlights it. Only text fields allow it.
- Treat dragging as optional. Provide tap and keyboard alternatives with the same result.
- Give buttons and cards a tappable area of at least 44×44 CSS pixels. The hand is the one exception: it always stays on one line, so on narrow screens its cards overlap. At least 24px of each card must stay exposed at 320px wide, with its rank and suit.
- Explain why an action is unavailable, using visible text near the control.
- Keep keyboard focus visible and give icon-only buttons an accessible name.

## Layout

- Support widths from 320px without horizontal page scrolling.
- Hide all scrollbars. Scrolling must still work by touch, wheel, and keyboard. Lists that scroll sideways must also work by dragging with a mouse (`useDragScroll`).
- Keep Score, Target, Hands, and Discards visible throughout gameplay, except behind an open dialog.
- The gameplay page is a fixed stage (`GameStage`). The size and place of each zone depend only on the viewport, never on the content or the state of the game. Zones stay mounted and reserve their space when empty, and long content scrolls inside its zone. The sizes are in `.game-stage` in `src/index.css`.
- Show results, rewards, and the shop as overlays above the stage (`StageOverlay`), one for each `StagePhase`. In the wide layout, the shop is a window with a fixed height, so it does not move while the player buys. On smaller screens, it covers the screen. They ignore taps for 400ms after they open, so a rapid tap cannot confirm anything.
- Show everything that can be looked up during a run, such as the deck, the poker hands, the history, and the rules of an opponent, in the compendium window (`CompendiumDialog`). It has one size for each kind of data. Its header and close button stay in place, and only `CompendiumScroll` scrolls. Below 640px it is a sheet that slides up from the bottom edge, and above that it fades in and grows from 97%. The guide in the main menu uses it too, with the steps of the tutorial above the poker hands.
- `Tutorial` runs once for each new profile, while the first run that is not a challenge waits for a play. Each step in `src/content/tutorial.ts` lights up one zone of the stage, and its card sits right next to that zone without covering it. Both are placed in the grid of the stage, so they move nothing else. Between the steps, the light and the card glide to the next zone in 350ms. The guide shows the same texts as a list, so they must also make sense without the light.
- Opening, using, or closing a menu must never move the table, a card, or anything else on the gameplay page. A menu is an overlay on its own layer, and the page behind it cannot scroll. The compendium window also keeps its own size while it is used.
- The stage has three layouts: narrow, wide, and phone landscape. The narrow layout shows half of a table, whose sides are out of view. The number of selected cards is right below the table in the wide layout, and between the buttons in the others. The sound button is the last one in the header, but on phones held sideways it is above the buttons on the right, because the header has no room.
- On mobile, place the hand and primary actions in the lower half of the screen.

## Animation

- Use 150–200ms for hover and selection, and 200–450ms for drawing, playing, and discarding. Springs should settle in a similar time.
- Cards move between real places with `flyFrom`: from the pile on the table to the hand, and from the hand to a slot on the table when they are selected or played. Cards that are no longer selected fly back to the hand, and so do evolved cards after they change on the table. They leave one after another, and a few golden stars fall from each on its way. The button of a card in the hand does not move with it, so it can be tapped at once.
- After a discard, `DrawOptions` puts five face-down cards in the slots of the table, and the player chooses as many as they draw (`useDrawChoice`). The engine has already drawn the cards, so the choice only decides which place shows each one, and it never shows the cards that were not chosen. One button chooses the rest, and selecting a card in the hand ends the choice at once.
- `turnCard` turns a card with CSS transforms, and shows its back while it is seen from behind. Drawn cards leave the pile face down and turn before they reach the hand. Played cards turn around once. Evolving cards wait with their back in front while their look changes. Selected cards and cards that go back only lean, because that happens often and the card must stay readable.
- `CardEffects` adds PixiJS light above the cards for discards, evolutions, cards that score again, modifiers that change the score, and final scores. It draws nothing at other times.
- `playSeal` plays the seal of a special or evolved card at the scoring step that shows its effect. A Wild card adds nothing by itself, so its seal plays when the card first scores. Resonance also sends a beam to the other card with its rank, and Vigil plays in the hand. When Tribute earns money, a copy of the discarded card plays its seal and fades away. A seal takes about 0.8 seconds at most, changes only transform and opacity, and never moves at other times.
- Numbers on the table count to a new value in 250ms, and the final score in 400ms (`RollingNumber`). Screen readers get only the value itself.
- Let players speed up or skip scoring sequences.
- Calculate results in the engine first. Animation only presents them, and game state must never depend on an animation finishing.
- `useScoreSequence` tells each play in the same order: every card or modifier that adds to the score, then the final score flying to the total. A step lights up its card or modifier, shows what it adds, and changes the numbers. `useScoringLights` adds the PixiJS light between them.
- Effects grow with the importance of the event. `getPlayImpact` rates a play as normal, strong, or legendary by its hand and by its share of the target. A stronger play gets a violet pulse, and a legendary one an arcane explosion. Reaching the target bursts gold from the total, a won round gets a golden shower, and a won run the royal celebration (`CelebrationLayer`, behind the panel of the overlay). A stronger effect never takes longer, and none shows before the final score.
- Show everything that gives away the result of a play, such as new cards, money, and disabled controls, when the final score arrives at the total. Only the overlays wait a moment longer, because they cover the total.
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
- **Chips and multiplier:** Candle (`chips`) and rose (`multiplier`), always through `ScoreFactors`, so they look the same on the table, in the guide, and in the history. Gold stays for the final score
- **Violet:** Magic and evolution only (`arcane`)
- **Panels:** `panel` for content, and `panel-royal`, with a double gold frame, for dialogs
- **Scene:** `PalaceBackdrop` puts the palace hall behind a page. Its still picture must look complete alone, because the PixiJS effects do not run with reduced motion or without fast WebGL. Text over it needs a panel or dark shading. Pages with a lot to read use `isQuiet`, which is darker and has no effects. The gameplay page adds `hasPlayEffects`: slow light from the window, and floating cards beside the table on wide screens
- **Stories:** `StoryJournal` shows a timeline. From 768px, the open entry is in a panel beside it. Below that, it opens under its title, and the current quest is always open. Do not nest anything else that opens and closes inside it
- **Play button:** `PlayButton` is the hero of the gameplay page and is used only there. It is a golden plaque with curved, pointed ends and lilies, 48–52px high and more than 1.5 times as wide as the buttons next to it (in phone landscape, the buttons are stacked and equally wide). It uses the heading font. It glows softly when a hand can be played, light runs over it once when no more cards can be selected, and it flashes just before the cards leave. When disabled, it loses its color and glow, but not its place or size. Sorting and clearing are quiet utility buttons
- **Scoreboard:** `RunStats` is a royal scoreboard: a double gold frame with cut corners on dark plum, thin gold dividers with small diamonds, and bold Cinzel numbers. The score is gold and 15% larger than the others. The progress to the target is a line of golden light in the bottom edge. The score counts up while the line fills, and the frame glows once the score reaches the target. None of this changes the size or place of anything
- **Royal buttons:** `RoyalButton`, with a carved gold frame, for the few main actions of a page with a scene. Use one `primary` at most, and `Button` everywhere else
- **Card face:** Ivory paper with a gold frame, lilies, and a thin magic circle, drawn as one SVG by `CardFace`. The rank and suit are large at the top left, because the next card can cover the rest, and small and upside down at the bottom right. The suits or the picture are in the middle. Jacks, queens, and kings are slimes in the color of their suit, and their pictures are in `public/images/cards`. The places of all parts are in `card-layout.ts`. A page with cards needs `CardDefs` once, for the shared gradients and shapes. Cards at most 26px wide show only the rank and suit (`isCompact`), as in the guide
- **Special cards:** A round seal with a gold rim at the bottom left, where overlapping cards do not cover it. Each type has its own picture and enamel color in `SEALS` (`card-seals.tsx`). The name is not on the card, but the accessible name always includes it. A Wild card shows all four suits instead of one
- **Evolved cards:** A violet seal in the shape of a gem, and a violet frame with a star around the card. The same name rules apply as for special cards
- **Table:** Magenta felt with a dark rim, gold lines, and flat SVG chips. It is a racetrack with straight sides, round ends, and an inner track. The narrow layout shows a half table from the seat of the player, with a round far end, a straight near edge, plain felt, and chips in its near right corner. `DeckPile`, on the right above the chips, gets lower as cards are drawn. It is decoration, because the deck button has the number. A double click riffles it for show, without changing the order of the cards. Card slots show the selected hand faintly, and the played hand in full. `TableEffects` adds PixiJS light on the felt, behind the cards and text: golden dust, a burst for each scoring step, the sigil of the poker hand, and light around the gold edge when a hand is played. None of it carries information, because it does not run with reduced motion. The sigils look like carved gold that magic wakes up. All share an antique gold frame with runes, gems, and suit coins. The seal inside is different for each hand and gets richer with its rank, and its colors are in `ARCANE_GRADIENTS`. Lines stay sharp, and glow is secondary. A sigil is faint while cards are selected, gathers power with each scoring step, releases it with the final score, and fades. It always stays behind the cards, with shade between it and the score. `.table-glow` puts the candle and magenta light of the logo around the table
- **Summoning ring:** `HandMemo` is a helper at the bottom left of the table, in the row of the score details. It is a golden ring of runes with a star of light inside (`SummoningRing`), and acts like the sigils. It is faint without a hand, and awake, with a comet along its edge, while it holds one. When it is used, its runes spin, its light flashes, and an echo and a few stars fly out for at most two seconds. It does the same with less power when the selection becomes better than the remembered hand. Without motion, only its light changes. A tap remembers the selected hand and clears the selection. The bubble beside it shows that hand, its score now, and the difference to the current selection with an arrow and a color (`leaf` for more, `multiplier` for less). A tap on the bubble selects the hand again. The hand is forgotten when one of its cards leaves the hand, or in the next round. The ring never changes the game, and it keeps its place while the row shows a button. The nature slime (`NatureSlime`), which was here before, is kept but not used
- **Type:** Cinzel for English headings, card ranks, and the scoreboard, Chakra Petch for Thai headings (600) and game titles / scores / multipliers (700), and IBM Plex Sans Thai for buttons (500–600) and body, descriptions, tooltips, and story text (400)
- **Avoid:** Casino-style green felt and heavy 3D effects
