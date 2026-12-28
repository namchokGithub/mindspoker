# Changelog

Finished work, latest first. Remaining work is in `docs/IMPLEMENTATION_PLAN.md`.

## 0.5.0-beta - 2026-12-28

Unfinished runs from 0.4.0-beta cannot be continued. Profiles, coins, relics, and records are kept.

### Added

- Opponents in rounds 3 and 6, and in every third round of Endless. After each play or sacrifice that does not win the round, the opponent reveals a card that may raise the target. Beating one pays $3. Challenges do not have opponents.
- Three quests about beating opponents, worth 60 coins.
- Eight more relics. Broken Compass lets a straight skip a rank, Echo Crystal rewards playing the same hand type twice in a row, and each class has a relic of its own.
- A short tutorial in the first run of a new profile that is not a challenge. Five steps light up one part of the page at a time and explain it, and it can be skipped at once. Profiles from before do not see it.
- A guide in the main menu, with the same five steps and all poker hands.
- Class stories. Each class has two scenes with their own goals, which together pay for the relic of that class.
- Summon the Flora Deity: a magic ring on the table remembers the selected hand and its score, and shows how much more or less the next selection scores. Tapping the remembered hand selects it again.
- Music for the menu, the table, opponents, and the shop. It fades from one track to the next.
- Volume settings for everything, the music, and the sound effects. The first volume is 67%.
- A button on the gameplay page and in the shop that turns the sound on or off.
- A seventh chapter of the story, after all class stories, and three relics that only the story gives.
- A shared link to the game shows a picture of the main menu.

### Changed

- The first targets of rounds 3 and 6 are lower, because opponents can raise them.
- New colors, buttons, and panels: magenta for main actions, gold for selection and results, and gold frames on dialogs.
- A new main menu in a magical palace hall, with moving fog, light, sparks, and floating cards. The profile and its class are in one corner, and the settings in the other.
- The Quests page shows the story as a timeline, with the current quest largest and a button to work on it. Wide screens show the chosen chapter beside the timeline. Completed quests take less space.
- The Relics page shows the three slots at the top, apart from the collection. The collection can be filtered by status and class, and starts with the class of the player. Every relic has an icon.
- The gameplay page is a fixed stage. The table, hand, and buttons keep their places in every state, and the hand always stays on one line. Phones held sideways have their own layout.
- Winning a round, choosing a reward, the shop, and the end of a run appear above the table instead of below it. The contracts are inside the shop, which is a window on wide screens.
- The table has straight sides and round ends, with a padded rim and an inner track. Upright phones show half of it, as seen from the seat of the player.
- On wide screens, the number of selected cards is right below the table, and the buttons are centered below the hand.
- The chips, the multiplier, and the score on the table count up and down when they change.
- Moving light on the table, with golden dust, and sparks for each scoring step. Each poker hand has its own golden sigil, which is richer for better hands and wakes up when the hand is played. Playing also sends light around the edge of the table.
- Cards tilt under the pointer and glow when selected. They fly from a pile on the table to the hand, to the table when selected or played, and back to the hand, with golden stars falling from them, and discarded cards break into sparks. Drawn cards turn from their back to their face on the way, played cards turn around once, and evolving cards change while their back is in front. Cards that score again show ghosts.
- Double-clicking the pile on the table shuffles it, just for fun. The order of the cards does not change.
- The play button is a golden plaque with lilies, wider than the others. It glows when a hand can be played, and flashes when the cards leave.
- The stats of the round are a royal scoreboard with a double gold frame. The score is larger and gold, its progress is a line of light in the bottom edge, and the frame glows when the score reaches the target.
- After a discard, five face-down cards appear on the table, and the player chooses the new cards from them. One button chooses for the player.
- Scoring shows where the points come from. Each card glows with what it adds above it, modifiers light up and send magic to the card or the score they change, and the final score bursts into gold that flies to the total.
- Effects grow with what happens. Strong plays send out a pulse of magic and legendary ones an explosion, in the color of the hand, gold bursts from the score when it reaches the target, and winning a round or a run has its own celebration.
- The palace behind the table is brighter. The glass of its window slowly changes, and on wide screens cards float beside the table. Light glows around the table.
- New cards on ivory paper with golden lilies. Jacks, queens, and kings are slimes from the royal court, in the color of their suit. The rank and suit are larger, and the cards of opponents have a new back.
- Special and evolved cards have a golden seal at the bottom left instead of a badge with a name. Each seal has its own animation, which plays when the effect of the card counts.
- The deck, the guide, and the history open in the same book window, with golden lilies in its corners. On phones it slides up from the bottom. The rules of opponents and contracts use it too.
- The deck shows its numbers at the top, and can be filtered by cards left to draw and by each special or evolved kind. Selecting a card shows what it does. Wide screens show each suit in one row.
- The guide is a compact list. Each poker hand has the color of its magic, and only upgraded hands show their level. Wide screens show all ten hands at once, and on phones a hand opens to show its description.
- The history is a timeline of rounds. The latest round is open, the others open with a tap, and every event has an icon for its type.
- Chips and the multiplier have their own colors on the table, in the guide, and in the history.
- New sounds for buttons, windows, cards, scoring, special and evolved cards, each poker hand, opponents, the shop, quests, and the end of a round or a run. They follow the animations: each dealt card is heard, and the notes rise while the score grows.
- The Settings page has the palace behind it, and explains each setting.
- The Profiles page shows the emblem of the class and the progress of each profile.
- The first visit is in Thai, whatever the browser's language. A saved language does not change.
- The Relics page marks relics that only work from the next run, because the run in progress started without them.
- Text can no longer be selected, so a double click does not highlight it. Text fields still work as usual.

### Fixed

- The row of relics and modifiers can be scrolled with a mouse, by dragging it or with the wheel.
- Money from a won round, new cards, and the state of the buttons change after the scoring, so they no longer give away the result.
- A run with relics can be continued after the page is reloaded. Before, it was lost.
- Opening the game in a second tab stops the first one, which can take over again with one button. Before, the tabs overwrote each other's progress.
- Selecting the first card no longer freezes the picture for a moment.
- Dialogs no longer grow or slide when the system asks for less motion. Before, only the setting in the game stopped this.
- On upright phones, the details of the score no longer run under the pile of cards.

## 0.4.0-beta - 2026-12-27

Runs and records from earlier versions are removed. Settings are kept.

### Added

- Four challenges: No Discards, Small Hand, No Shop, and Two Suits. Each has its own targets, ends after round 6, and is marked in the menu once completed.
- Thai and English. The first visit uses the browser's language, and it can be changed in Settings.
- Sacrifice. Once per round, a hand can be given up to evolve some of its cards for the rest of the run, with Might or Resonance. Evolved cards stay in the hand.
- Two more evolutions. Vigil multiplies the score while the card is held, and Tribute earns money when the card is discarded.
- Poker Contracts. Between rounds, the player can stake money on winning the next round under a rule, such as never discarding.
- Profiles. Up to five on one device, each with its own run, records, and completed challenges. The first visit asks for a name.
- Classes. Wanderer has the normal rules, Gambler gets better contracts but less money, and Alchemist evolves more cards but has fewer discards. Challenges do not use them.
- Quests. Ten goals that count across runs and pay coins. Three of them unlock more classes: Strategist, Merchant, and Trickster.
- Relics. Eight permanent items per profile, bought with coins from quests and won runs. Up to three can be used in a run. Challenges do not use them.
- Hard difficulty, with targets for players who use three relics.
- A story in six chapters. Each chapter has a goal, pays coins, and can be read again on the Quests page.

### Changed

- Targets in Normal and in every challenge are higher, because Sacrifice makes runs easier.

## 0.3.0-beta - 2026-12-25

Unfinished runs from 0.2.0-beta cannot be continued. Settings and records are kept.

### Added

- Wild cards, which count as every suit
- Removing cards from the deck in the shop, down to 40 cards

## 0.2.0-beta - 2026-12-25

The first demo.

### Added

- **Engine:** Six-round runs, 10 poker hands, modifiers and their effects, hand levels, seeded randomness, and exact replays
- **Rewards:** A choice of one modifier or hand level out of three after each round
- **Shop:** Money, modifiers, hand levels, new items for a rising price, and four special cards (Bonus, Power, Crystal, and Echo)
- **Modes:** Easy and Normal difficulties, endless mode, and replaying a run with the same seed
- **Records:** The most rounds won for each difficulty
- **Saves:** Runs, settings, and records are kept in the browser
- **Interface:** Poker table, score animation that can be skipped, hand guide, run history, deck view, and reduced motion
- **Look and sound:** Theme based on the mascot, animated logo, and sound effects
- **Version number:** Shown on the main menu and in Settings
- **Deployment:** GitHub Pages, from the `release` branch
