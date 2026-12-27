# Engine Requirements

เอกสารนี้กำหนดความสามารถและข้อกำหนดทางเทคนิคของ Core Game Engine โดยใช้ `CORE_GAME_RULES.md` เป็น Source of Truth สำหรับกติกาการเล่น

เป้าหมายคือสร้าง Engine ที่ทำงานได้อย่างอิสระ ทดสอบง่าย และสามารถต่อยอด Unique Mechanics ในอนาคตได้โดยไม่ต้องรื้อระบบหลัก

## Engine Principles

- ใช้ Pure TypeScript
- Framework-agnostic ไม่ขึ้นกับ React, Zustand หรือ Browser API
- แยก Game Logic ออกจาก UI, Animation และ Audio
- Deterministic Gameplay ผ่าน Seeded RNG
- Configuration-driven ไม่ Hardcode ค่าที่เกี่ยวข้องกับ Game Balance
- Engine เป็นผู้กำหนดกติกาและ Game State ทั้งหมด UI เปลี่ยน State โดยตรงไม่ได้
- ใช้ Pure Functions: รับ State กับ Action แล้วคืน State ใหม่ โดยไม่แก้ State เดิม

## Core Modules

| Module             | Responsibility                                       |
| ------------------ | ---------------------------------------------------- |
| `types.ts`         | Types ทั้งหมดที่ใช้ร่วมกัน                                  |
| `card.ts`          | สร้าง Deck                                            |
| `config.ts`        | ค่าเริ่มต้นและการตรวจสอบ Configuration                   |
| `rng.ts`           | Seeded RNG และการ Shuffle                            |
| `rules.ts`         | คำนวณกฎที่มีผลจาก Configuration และ Modifiers           |
| `evaluate-hand.ts` | ตรวจสอบ Poker Hand และ Scoring Cards                 |
| `score.ts`         | คำนวณคะแนนและ Scoring Steps                          |
| `contract.ts`      | ตรวจเงื่อนไขของ Contract                                |
| `opponent.ts`      | เลือก Opponent หงายไพ่ และคำนวณเป้าที่เพิ่ม               |
| `effects.ts`       | การทำงานของ Condition, Operation และ Retrigger       |
| `replay.ts`        | เล่น Run ซ้ำจาก Replay Record                          |
| `game.ts`          | Validation, Action, Events และความคืบหน้าของ Round/Run |

ข้อมูลของ Modifier และไพ่พิเศษแต่ละแบบอยู่นอก Engine ที่ `src/content/` และส่งเข้ามาผ่าน Configuration

แยก Module เพิ่มเมื่อมีความซับซ้อนจริงเท่านั้น

ดูโครงสร้างไฟล์ ความสัมพันธ์ระหว่าง Module และรูปแบบ State ใน `ENGINE_ARCHITECTURE.md`

## Engine Architecture

```text
Presentation Layer   React, Animation, Audio
        |  ^
        v  |
Application Layer    Zustand (เก็บ State ปัจจุบัน ไพ่ที่เลือก และ Action Log)
        |  ^
 Action |  | State + Events
        v  |
Core Game Engine     Pure Functions (src/engine)
```

การเลือกไพ่ การยกเลิกการเลือก และการเรียงไพ่ในมือเป็น UI State ซึ่งอยู่ใน Application Layer ไม่ใช่ Engine ส่วนลำดับ Modifier อยู่ใน Game State เพราะมีผลต่อคะแนน

## Game State Management

| State       | Required Data                                              |
| ----------- | ---------------------------------------------------------- |
| Metadata    | Schema Version, Run ID, Seed, Game Configuration ที่ใช้ใน Run |
| Run State   | Status, Current Round                                      |
| Round State | Current Score, Plays Remaining, Discards Remaining         |
| Card State  | Deck, Draw Pile, Hand, Played Pile, Discard Pile           |
| Rewards     | รางวัลที่รอให้เลือก                                            |
| Shop        | เงิน สินค้าที่ขาย และราคาครั้งถัดไป                               |
| Modifiers   | รายการ `ModifierInstance` ตามลำดับซ้ายไปขวา                  |
| RNG State   | State ปัจจุบันของแต่ละ Stream                                  |

- Target Score อ่านจาก Configuration ตาม Current Round ไม่เก็บซ้ำ
- Deck เก็บข้อมูลไพ่ทั้งหมด ส่วน Pile และ Hand เก็บเฉพาะ Card ID
- Game State ต้อง Serialize เป็น JSON ได้ เพื่อรองรับ Save/Load และ Replay
- Run ID ต้องส่งเข้ามาจากภายนอก เพราะ Engine สร้างค่าสุ่มหรืออ่านเวลาเองไม่ได้
- เก็บ Configuration ไว้กับ Run เพื่อไม่ให้การปรับ Balance ภายหลังกระทบ Save หรือ Replay เดิม
- การตรวจสอบข้อมูล Save จากภายนอกทำใน Persistence Layer ก่อนส่งเข้า Engine

## State Machine

```text
(ไม่มี Run) --startRun--> playing

playing  --playHand / discardHand / sacrificeHand--> playing
playing  --ถึงเป้าหมาย และยังมี Round ถัดไป--> roundWon
playing  --ถึงเป้าหมายใน Round สุดท้าย--> runWon
playing  --แพ้ Round--> runLost

roundWon --chooseReward--> roundWon   [เมื่อมีรางวัลให้เลือก]
roundWon --buyItem / rerollShop / removeCard--> roundWon   [เมื่อ Shop เปิดและเงินพอ]
roundWon --acceptContract--> roundWon   [เมื่อมี Contract เสนอและเงินพอ]
roundWon --nextRound--> playing       [เมื่อเลือกหรือข้ามรางวัลแล้ว]

runWon   --continueRun--> roundWon    [เมื่อเปิด Endless]
```

```ts
type GameStatus = 'playing' | 'roundWon' | 'runWon' | 'runLost'
```

- ก่อนเริ่ม Run ยังไม่มี Game State ให้ Application Layer แทนด้วย `null`
- `runLost` เป็นสถานะสุดท้าย ส่วน `runWon` เล่นต่อได้เมื่อ `endlessGrowth` ไม่เป็น `null`
- หลัง Round สุดท้ายใน `config.rounds` การชนะ Round ให้ `roundWon` เสมอ และไม่ส่ง `RUN_WON` ซ้ำ
- เริ่มใหม่ด้วย `startRun` โดยใช้ Seed เดิมเพื่อเล่นซ้ำ หรือ Seed ใหม่เพื่อเริ่ม Run ใหม่

## Engine API

```ts
type GameAction =
  | { type: 'playHand'; cardIds: string[] }
  | { type: 'discardHand'; cardIds: string[] }
  | { type: 'sacrificeHand'; cardIds: string[]; evolvedCardIds: string[]; evolutionId: string }
  | { type: 'reorderModifiers'; modifierIds: string[] }
  | { type: 'chooseReward'; optionIndex: number | null } // ลำดับใน rewardOptions, null คือข้าม
  | { type: 'buyItem'; itemIndex: number } // ลำดับใน shop.items
  | { type: 'rerollShop' }
  | { type: 'removeCard'; cardId: string }
  | { type: 'acceptContract'; definitionId: string }
  | { type: 'nextRound' }
  | { type: 'continueRun' }

type ActionResult =
  | { ok: true; state: GameState; events: GameEvent[] }
  | { ok: false; error: ActionError }

type ActionError =
  | 'INVALID_STATUS'
  | 'INVALID_CARD_COUNT'
  | 'DUPLICATE_CARD'
  | 'CARD_NOT_IN_HAND'
  | 'NO_PLAYS_REMAINING'
  | 'NO_DISCARDS_REMAINING'
  | 'NO_SACRIFICES_REMAINING'
  | 'LAST_PLAY'
  | 'HAND_CANNOT_EVOLVE'
  | 'INVALID_EVOLUTION'
  | 'INVALID_MODIFIER_ORDER'
  | 'INVALID_REWARD'
  | 'REWARD_PENDING'
  | 'INVALID_ITEM'
  | 'INVALID_CONTRACT'
  | 'NOT_ENOUGH_MONEY'
  | 'CARD_NOT_IN_DECK'
  | 'DECK_TOO_SMALL'

startRun(options: { runId: string; seed: string; config: GameConfig }): {
  state: GameState
  events: GameEvent[]
}
applyAction(state: GameState, action: GameAction): ActionResult
previewHand(state: GameState, cardIds: string[]): ScoringResult | null
previewSacrifice(state: GameState, cardIds: string[]): SacrificePreview | ActionError
```

- ทุก Action ต้องผ่าน Validation ก่อน และ Action ที่ไม่ถูกต้องต้องคืน Error โดยไม่เปลี่ยน State
- `cardIds` คงลำดับที่ส่งมา เพราะเป็นลำดับคิดคะแนน
- `reorderModifiers` ใช้ได้ในสถานะ `playing` และ `roundWon` และต้องส่ง ID ของ Modifier ทุกใบโดยไม่ซ้ำ
- `previewHand` รวมผลของ Modifier และต้องได้คะแนนตรงกับการเล่นจริง
- `previewHand` คืน `null` เมื่อไพ่ที่เลือกไม่ถูกต้อง
- `startRun` ต้องปฏิเสธ Configuration ที่ไม่ถูกต้องด้วยการ throw เพราะเป็นข้อผิดพลาดของโปรแกรม ไม่ใช่ของผู้เล่น

## Scoring Pipeline

```text
Validate Cards
  -> ย้ายไพ่ไป Played Pile และลด Plays
  -> Evaluate Poker Hand และ Identify Scoring Cards ด้วย Active Rules
  -> Base -> Scoring Cards + cardScored (รวม Retrigger) -> handScored -> Final Score
  -> Update Round Score
  -> Check Round Outcome
       จบ Round:    roundEnded
       ยังไม่จบ:     Draw Cards -> cardsDrawn -> ตรวจว่ามีไพ่ในมือ
```

```ts
interface ScoreValue {
  chips: number
  multiplier: number
}

type ScoringStep = { before: ScoreValue; after: ScoreValue } & (
  | { type: 'base' }
  | { type: 'card'; cardId: string; pass: number }
  | { type: 'retrigger'; cardId: string; pass: number; source: EffectSource }
  | {
      type: 'effect'
      source: EffectSource
      card?: { cardId: string; pass: number } // มีเฉพาะ cardScored
      operation: 'addChips' | 'addMultiplier' | 'timesMultiplier'
      amount: number
    }
)

interface ScoringResult {
  handType: PokerHandType
  handLevel: number
  scoringCardIds: string[]
  steps: ScoringStep[]
  totalChips: number
  multiplier: number
  finalScore: number
}
```

- `steps` เรียงตามลำดับการคำนวณจริง และใช้ข้อมูลชุดเดียวกันสำหรับ Debug และ Score Animation
- `before` ของ Step แรกเป็น 0 ทั้งคู่ และ `before` ของ Step ถัดไปต้องเท่ากับ `after` ของ Step ก่อนหน้า
- `after` ของ Step สุดท้ายต้องตรงกับ `totalChips` และ `multiplier`
- `pass` เริ่มจาก 1 และเพิ่มขึ้นทุกครั้งที่ไพ่ใบเดิมถูกคิดซ้ำ
- Step `retrigger` อยู่ก่อนรอบที่คิดซ้ำทุกรอบ และไม่เปลี่ยนค่าคะแนน
- `finalScore` ปัดเศษลง และไม่เกิน `Number.MAX_SAFE_INTEGER`
- Animation มีหน้าที่แสดงผลเท่านั้น ไม่คำนวณคะแนนหรือควบคุม Game Logic

## Modifier System

Modifier เป็นข้อมูลที่ Serialize เป็น JSON ได้ ไม่มี Function อยู่ภายใน

```ts
interface ModifierDefinition {
  id: string
  ruleChanges: RuleChange[]
  retriggers: Retrigger[]
  effects: Effect[]
}

interface ModifierInstance {
  id: string
  definitionId: string
  counters: Record<string, number>
}

interface Effect {
  trigger: 'cardsDrawn' | 'cardScored' | 'handScored' | 'cardsDiscarded' | 'roundEnded'
  conditions: Condition[] // ต้องผ่านทุกข้อ ถ้าว่างให้ทำงานเสมอ
  operations: Operation[]
}

type Condition =
  | { type: 'cardSuit'; suits: Suit[] }
  | { type: 'cardRank'; ranks: Rank[] }
  | { type: 'handType'; handTypes: PokerHandType[] }
  | { type: 'cardCount'; min: number }
  | { type: 'repeatedHand' } // มือก่อนหน้าใน Round นี้เป็นประเภทเดียวกัน ใช้ได้กับ handScored เท่านั้น

type Amount = number | { counter: string; times: number }

type Operation =
  | { type: 'addChips'; amount: Amount }
  | { type: 'addMultiplier'; amount: Amount }
  | { type: 'timesMultiplier'; amount: Amount }
  | { type: 'drawCards'; count: number }
  | { type: 'addCounter'; counter: string; amount: number }
```

### Effect Source

```ts
type EffectSource =
  | { type: 'modifier'; modifierId: string } // Instance ID
  | { type: 'card'; cardId: string } // ไพ่พิเศษหรือไพ่ที่วิวัฒนาการแล้ว ซึ่งมีผลกับคะแนนของตัวเอง
```

### Special Cards

```ts
interface EnhancementDefinition {
  id: string
  operations: { type: 'addChips' | 'addMultiplier' | 'timesMultiplier'; amount: number }[]
  retriggers: number
  anySuit: boolean // นับเป็นทุก Suit
}
```

- ไพ่พิเศษคือ `Card` ที่มี `enhancementId` ข้อมูลของแต่ละแบบอยู่ใน `src/content/enhancements.ts` และลำดับในไฟล์มีผลต่อการสุ่ม จึงให้เพิ่มแบบใหม่ต่อท้าย
- ในแต่ละรอบ ผลของไพ่ทำงานหลังเพิ่ม Chips ของไพ่ และก่อน `cardScored` ของ Modifier
- ทุกส่วนของ Engine ที่ตรวจ Suit ต้องใช้ `hasSuit` จาก `card.ts` เพื่อรองรับ `anySuit`
- Retrigger ของไพ่มาก่อน Retrigger ของ Modifier
- ไพ่ที่ซื้อได้ ID ถัดจากไพ่ใบสุดท้ายใน Deck และเข้า Draw Pile ทันที Round ถัดไปจะสับใหม่ทั้ง Deck

### Sacrifice and Evolution

```ts
type Operations = { type: 'addChips' | 'addMultiplier' | 'timesMultiplier'; amount: number }[]

type EvolutionDefinition =
  // needsMatchingRank: มีผลเมื่อมี Scoring Card อื่นที่ Rank เดียวกัน
  | { id: string; trigger: 'cardScored'; operations: Operations; needsMatchingRank: boolean }
  | { id: string; trigger: 'cardHeld'; operations: Operations }
  | { id: string; trigger: 'cardDiscarded'; money: number }

interface SacrificePreview {
  handType: PokerHandType
  eligibleCardIds: string[] // Scoring Cards ที่ไม่ใช่ไพ่พิเศษและยังไม่วิวัฒนาการ
  evolveCount: number // ต้องเลือกครบจำนวนนี้พอดี
}
```

- ไพ่ที่วิวัฒนาการแล้วมี `evolutionId` ข้อมูลของแต่ละเส้นทางอยู่ใน `src/content/evolutions.ts`
- ไพ่ใบเดียวมีทั้ง `enhancementId` และ `evolutionId` ไม่ได้
- `cardScored` ของไพ่ทำงานหลังเพิ่ม Chips ของไพ่ และก่อน `cardScored` ของ Modifier รวมถึงรอบที่คิดซ้ำ
- `cardHeld` ทำงานใบละครั้งตามลำดับใน Hand หลัง Scoring Cards ทั้งหมด และก่อน `handScored` ของ Modifier
- `cardDiscarded` เพิ่มเงินทันที และส่ง `EFFECT_TRIGGERED` ใบละครั้งต่อจาก `CARDS_DISCARDED`
- Sacrifice ไม่คิดคะแนน จึงไม่เกิด `cardScored` และ `handScored` แต่การจั่วทดแทนยังเกิด `cardsDrawn`
- ไพ่ที่วิวัฒนาการไม่ออกจาก Hand ส่วนไพ่ที่เหลือไป Played Pile
- `previewSacrifice` คืน `ActionError` เมื่อทำไม่ได้ และ Validation ของ `sacrificeHand` ใช้การตรวจเดียวกัน

### Contracts

```ts
interface ContractDefinition {
  id: string
  stake: number
  payout: number // รวมเงินเดิมพัน ต้องมากกว่า stake
  condition: {
    stat: 'playsUsed' | 'playsLeft' | 'discardsUsed' | 'sacrificesUsed' | 'scorePercent'
    comparison: 'atLeast' | 'atMost'
    value: number
  }
}

interface Contract {
  definitionId: string
  status: 'active' | 'completed' | 'failed'
}
```

- ข้อมูลของแต่ละ Contract อยู่ใน `src/content/contracts.ts` ลำดับในไฟล์มีผลต่อการสุ่ม จึงให้เพิ่มแบบใหม่ต่อท้าย
- เงื่อนไขคำนวณจาก Game State จึงไม่เก็บตัวนับเพิ่ม
- ตัดสินเมื่อชนะ Round และ `failed` ทันทีเมื่อเงื่อนไขกลับมาเป็นจริงไม่ได้แล้ว
- ผลอยู่ใน State จนเริ่ม Round ถัดไปหรือรับ Contract ใหม่

### Opponents

```ts
interface OpponentDefinition {
  id: string
  raisedBy: Condition // เฉพาะ cardSuit หรือ cardRank
  raisePercent: number // ของเป้าเริ่มต้นของ Round
  money: number // จ่ายเมื่อชนะ Round
}

interface OpponentState {
  definitionId: string
  hiddenCards: { rank: Rank; suit: Suit }[] // UI ห้ามแสดงหน้าไพ่
  revealedCards: { rank: Rank; suit: Suit; isRaise: boolean }[]
}
```

- `rounds[].opponentIds` คือ Opponent ที่สุ่มได้ใน Round นั้น ส่วน Endless ใช้ `endlessOpponentInterval`
- เลือก Opponent ของ Round ถัดไปเมื่อชนะ Round และเก็บใน `nextOpponentId`
- เป้าปัจจุบันอยู่ใน `state.targetScore` ส่วน `getTargetScore(config, round)` คือเป้าเริ่มต้น

### Rule Changes

```ts
interface GameRules {
  handSize: number
  flushSize: number
  straightSize: number
  straightGaps: 0 | 1 // จำนวน Rank ที่ขาดได้ใน Straight
  allPlayedCardsScore: boolean
}

type RuleChange =
  | { rule: 'handSize'; operation: 'add'; amount: number }
  | { rule: 'flushSize' | 'straightSize'; operation: 'set'; value: 3 | 4 | 5 }
  | { rule: 'straightGaps'; operation: 'set'; value: 0 | 1 }
  | { rule: 'allPlayedCardsScore'; operation: 'set'; value: boolean }

getActiveRules(state: GameState): GameRules
evaluateHand(cards: Card[], rules: GameRules, hasSuit?: (card: Card, suit: Suit) => boolean): HandEvaluation
```

- `getActiveRules` เริ่มจาก `config.rules` แล้วใช้ `ruleChanges` ของ Modifier จากซ้ายไปขวา
- คำนวณหนึ่งครั้งเมื่อเริ่ม Action และใช้ค่านั้นตลอด Action
- ไม่เก็บ Active Rules ใน Game State เพื่อไม่ให้มีกฎค้างเมื่อ Modifier เปลี่ยน
- ทุกส่วนของ Engine ต้องอ่านกฎเหล่านี้จาก Active Rules ไม่ใช่จาก Configuration โดยตรง

### Retriggers

```ts
interface Retrigger {
  conditions: Condition[] // ใช้ได้เฉพาะ cardSuit, cardRank, handType
  count: number
}
```

- รวม `count` ของ Retrigger ที่ผ่านเงื่อนไขจาก Modifier ทุกใบก่อนคิดไพ่แต่ละใบ แล้วไม่คำนวณใหม่ระหว่างคิดไพ่ใบนั้น
- รอบที่คิดซ้ำเรียงตามลำดับ Modifier จากซ้ายไปขวา
- Retrigger ใช้ Counter ไม่ได้ จำนวนรอบจึงจำกัดและรู้ล่วงหน้าเสมอ

### Trigger Compatibility

| Trigger          | Conditions                         | Operations                                                   |
| ---------------- | ---------------------------------- | ------------------------------------------------------------ |
| `cardsDrawn`     | `cardCount`                        | `drawCards`, `addCounter`                                    |
| `cardScored`     | `cardSuit`, `cardRank`, `handType` | `addChips`, `addMultiplier`, `timesMultiplier`, `addCounter` |
| `handScored`     | `handType`, `cardCount`            | `addChips`, `addMultiplier`, `timesMultiplier`, `addCounter` |
| `cardsDiscarded` | `cardCount`                        | `drawCards`, `addCounter`                                    |
| `roundEnded`     | ไม่มี                                | `addCounter`                                                 |

- `cardCount` หมายถึงจำนวนไพ่ที่จั่ว เล่น หรือทิ้งในครั้งนั้น ตาม Trigger
- `startRun` ต้อง throw เมื่อ Definition ใช้คู่ที่ไม่อยู่ในตาราง มี ID ซ้ำ มีจำนวนติดลบ หรือมี Rule Changes กับ Retriggers ที่ไม่ถูกต้อง
- Counter ที่ยังไม่มีค่าเริ่มจาก 0 และค่าใหม่มีผลกับ Effect ถัดไปทันที

### Execution Order

1. ทำ Trigger ทีละรายการตามลำดับที่เกิด (FIFO)
2. ในแต่ละ Trigger ให้ Modifier ทำงานตามลำดับใน Game State จากซ้ายไปขวา
3. ใน Modifier เดียวกัน ให้ Effects และ Operations ทำงานตามลำดับใน Definition
4. `drawCards` จั่วทันที แล้วต่อคิว `cardsDrawn` ใหม่ท้ายสุด

หลัง Discard ให้จั่วไพ่ทดแทนก่อน แล้วต่อคิว `cardsDiscarded` ตามด้วย `cardsDrawn`

เมื่อ Effect จั่วไพ่ครบ `maxEffectDrawsPerAction` แล้ว `drawCards` ที่เหลือใน Action นั้นไม่มีผล

### Adding Content

- Modifier ใหม่ที่ใช้ Trigger, Condition และ Operation ที่มีอยู่ เพิ่มได้ด้วยข้อมูลใน `src/content/` และข้อความทุกภาษาใน `src/i18n/`
- ความสามารถชนิดใหม่ต้องเพิ่ม Condition, Operation หรือ Rule ใน Engine หนึ่งครั้ง แล้วใช้ซ้ำได้
- Effect เปลี่ยน Game State ได้ผ่าน Operation เท่านั้น
- ห้ามเขียนเงื่อนไขเฉพาะ Modifier ID ใน Engine ถ้าจำเป็นต้องทำ แปลว่ายังขาด Operation

ยังไม่รองรับ และให้เพิ่มเมื่อมีการ์ดที่ต้องใช้จริง: คัดลอก Modifier อื่น, Effect แบบสุ่ม และไพ่ที่เป็นได้ทุก Rank

### Modifiers

Modifier 12 ใบอยู่ใน `src/content/modifiers.ts` ซึ่งเป็น Source of Truth ของค่า ส่วนชื่อและคำอธิบายอยู่ใน `src/i18n/` ชุดนี้ครอบคลุมทุก Trigger, Rule Changes และ Retrigger

ลำดับในไฟล์มีผลต่อการสุ่มรางวัล จึงให้เพิ่มใบใหม่ต่อท้าย

## Game Events

| Event                  | Trigger                                                            |
| ---------------------- | ------------------------------------------------------------------ |
| `RUN_STARTED`          | เริ่ม Run                                                            |
| `ROUND_STARTED`        | เริ่ม Round                                                          |
| `CARDS_DRAWN`          | จั่วไพ่อย่างน้อย 1 ใบ                                                   |
| `HAND_PLAYED`          | เล่นไพ่ พร้อม `ScoringResult`                                         |
| `CARDS_DISCARDED`      | ทิ้งไพ่                                                               |
| `HAND_SACRIFICED`      | Sacrifice พร้อมประเภทมือ ไพ่ที่วิวัฒนาการ และเส้นทาง                     |
| `MODIFIERS_REORDERED`  | เรียงลำดับ Modifier                                                  |
| `EFFECT_TRIGGERED`     | Operation นอกการคิดคะแนนทำงาน พร้อม `EffectSource`, Trigger และผลลัพธ์ |
| `EFFECT_LIMIT_REACHED` | `drawCards` ถูกข้ามเพราะครบขีดจำกัด                                    |
| `ROUND_WON`            | ชนะ Round รวมถึง Round สุดท้าย                                        |
| `REWARD_OFFERED`       | เสนอรางวัลหลัง `ROUND_WON`                                           |
| `REWARD_CHOSEN`        | เลือกหรือข้ามรางวัล                                                    |
| `MONEY_EARNED`         | ได้เงินจากการชนะ Round                                                |
| `SHOP_OPENED`          | เปิด Shop พร้อมรายการสินค้า                                             |
| `ITEM_BOUGHT`          | ซื้อของ พร้อมราคาที่จ่าย                                                  |
| `SHOP_REROLLED`        | เปลี่ยนสินค้า พร้อมราคาที่จ่าย                                              |
| `CARD_REMOVED`         | ลบไพ่ออกจาก Deck พร้อมข้อมูลไพ่และราคาที่จ่าย                              |
| `CONTRACTS_OFFERED`    | เสนอ Contract สำหรับ Round ถัดไป                                       |
| `CONTRACT_ACCEPTED`    | รับ Contract พร้อมเงินเดิมพัน                                           |
| `CONTRACT_COMPLETED`   | ทำสำเร็จ พร้อมเงินที่ได้                                                 |
| `CONTRACT_FAILED`      | ผิดเงื่อนไข พร้อมเงินที่เสีย                                               |
| `OPPONENT_REVEALED`    | Opponent หงายไพ่ พร้อมเป้าหลังหงาย                                     |
| `OPPONENT_BEATEN`      | ชนะ Opponent พร้อมจำนวนครั้งที่เป้าเพิ่มและเงินที่ได้                       |
| `RUN_WON`              | ชนะ Run ส่งต่อจาก `ROUND_WON`                                        |
| `RUN_CONTINUED`        | เล่นต่อใน Endless หลังชนะ Run                                         |
| `RUN_LOST`             | แพ้ Round ซึ่งทำให้จบ Run                                              |

- Effect ที่ทำงานระหว่างคิดคะแนนอยู่ใน `steps` ส่วน `addCounter` ทุกครั้งส่ง `EFFECT_TRIGGERED`
- Action คืน Events ตามลำดับที่เกิดขึ้น Engine ไม่มีระบบ Subscribe เอง
- ใช้ Typed Events เพื่อให้ UI, Animation และ Audio รับผลลัพธ์ได้ โดย Engine ไม่ต้องรู้จักระบบเหล่านั้น
- Events ใช้แสดงผลเท่านั้น State ที่คืนมาเป็นข้อมูลที่ถูกต้องเสมอ

## Random Number Generator

- ใช้อัลกอริทึม `sfc32` ที่เขียนไว้ใน Engine และแปลง Seed ด้วย `cyrb128` เพื่อให้ผลไม่เปลี่ยนตามเวอร์ชันของ Library
- Shuffle ด้วย Fisher–Yates โดยเริ่มจากลำดับไพ่ใน Deck เสมอ
- แยก Stream ตามการใช้งาน เช่น `shuffle` โดยสร้างจาก Seed กับชื่อ Stream เพื่อไม่ให้ Random Events ใหม่เปลี่ยนลำดับไพ่
- มี Stream `shuffle` สำหรับไพ่, `reward` สำหรับรางวัล, `shop` สำหรับสินค้า `contract` สำหรับ Contract และ `opponent` สำหรับ Opponent การซื้อของจึงไม่เปลี่ยนไพ่หรือรางวัลที่สุ่มได้

## Replay

```ts
interface ReplayRecord {
  engineVersion: number
  runId: string
  seed: string
  config: GameConfig
  actions: GameAction[]
}

replayRun(record: ReplayRecord): { state: GameState; events: GameEvent[] }
```

- Application Layer บันทึกเฉพาะ Action ที่สำเร็จ ตามลำดับที่เกิด
- `config` มี Modifier และ Enhancement Definitions ครบ จึงเล่นซ้ำได้แม้เนื้อหาเกมเปลี่ยนไปแล้ว
- เพิ่ม `engineVersion` ทุกครั้งที่การเปลี่ยน Engine ทำให้ผลลัพธ์ของ Input เดิมเปลี่ยน
- `replayRun` ต้อง throw เมื่อ `engineVersion` ไม่ตรง หรือมี Action ที่ไม่ถูกต้อง
- เมื่อต้องการ Debug ทีละขั้น ให้เรียก `startRun` แล้วใช้ `applyAction` กับ Action ทีละรายการ

## Configuration System

ค่าที่เกี่ยวข้องกับกติกาและ Game Balance ต้องแยกเป็น Configuration ที่ Serialize เป็น JSON ได้

```ts
interface GameConfig {
  deck: { rank: Rank; suit: Suit }[]
  rules: GameRules
  minSelectedCards: number
  maxSelectedCards: number
  playsPerRound: number
  discardsPerRound: number
  rankChips: Record<Rank, number>
  pokerHands: Record<PokerHandType, ScoreValue> // ค่าที่ Level 1
  handLevelGains: Record<LeveledHandType, ScoreValue> // ค่าที่เพิ่มต่อ Level
  rounds: { targetScore: number }[]
  endlessGrowth: number | null // ตัวคูณ Target Score ต่อ Round ใน Endless, null คือปิด
  modifierDefinitions: ModifierDefinition[]
  startingModifierIds: string[] // Definition ID ซ้ำกันได้
  rewardPool: Exclude<Reward, { type: 'card' }>[] // สำหรับรางวัลและ Shop ห้ามซ้ำ
  enhancementDefinitions: EnhancementDefinition[]
  cardPool: string[] // Enhancement ID ของไพ่พิเศษใน Shop ห้ามซ้ำ
  rewardChoices: number
  roundMoney: number
  moneyPerPlayLeft: number
  shop: {
    size: number // จำนวนจาก rewardPool
    cardSize: number // จำนวนไพ่พิเศษ และ Shop จะปิดเมื่อไม่มีของขาย
    cardPrice: number
    modifierPrice: number
    handLevelPrice: number
    rerollPrice: number
    rerollPriceIncrease: number
    removalPrice: number
    removalPriceIncrease: number
    minDeckSize: number // ลบไพ่ได้เมื่อ Deck มีมากกว่านี้
  }
  sacrificesPerRound: number // 0 คือปิด
  sacrificeEvolutions: Record<PokerHandType, number> // จำนวนไพ่ที่วิวัฒนาการของแต่ละมือ
  evolutionDefinitions: EvolutionDefinition[]
  contractDefinitions: ContractDefinition[]
  contractChoices: number // จำนวนที่เสนอ, 0 คือปิด
  opponentDefinitions: OpponentDefinition[]
  endlessOpponentInterval: number // ทุกกี่ Round ใน Endless, 0 คือปิด
  maxEffectDrawsPerAction: number
}
```

- `maxSelectedCards` ต้องไม่เกิน 5 เพราะกติกา Poker Hand กำหนดไว้สำหรับไพ่ไม่เกิน 5 ใบ
- ค่าเริ่มต้นใช้ Deck มาตรฐาน 52 ใบ โดย `startingModifierIds`, `rewardPool` และ `cardPool` ว่าง และปิดระบบเงิน, Shop กับ Sacrifice แอปกำหนดค่าเหล่านี้ใน `src/content/game-config.ts`
- `deck` มีไพ่ซ้ำได้ Engine สร้าง Instance ID ของไพ่และ Modifier จากลำดับในรายการ จึงได้ ID เดิมทุกครั้ง ไพ่ที่ได้เพิ่มใช้ `nextCardIndex` เพื่อไม่ให้ซ้ำกับ ID ของไพ่ที่ลบไปแล้ว

## Engine Invariants

กฎที่ Engine ต้องรักษาไว้ตลอดเวลา เพื่อป้องกัน State Corruption

- Card Instance ID และ Modifier Instance ID ต้องไม่ซ้ำกัน
- ไพ่ทุกใบใน Deck ต้องอยู่ใน Draw Pile, Hand, Played Pile หรือ Discard Pile เพียงแห่งเดียว
- จำนวน Plays, Discards, Sacrifices และเงินต้องไม่ติดลบ
- Chips และ Multiplier ต้องเป็นจำนวนจำกัดและไม่ติดลบ
- คะแนนต้องเป็นจำนวนเต็มที่ปลอดภัย (`Number.isSafeInteger`) และไม่ติดลบ
- ไม่สามารถเล่นหรือทิ้งไพ่หลัง Round สิ้นสุด
- Hand Preview ต้องไม่เปลี่ยน Game State หรือ RNG State
- Action ที่ล้มเหลวต้องไม่เปลี่ยน Game State
- Engine Version, Config, Seed และลำดับ Action เดียวกันต้องให้ State และ Events เหมือนกัน

## Acceptance Criteria

- เล่น Replay Record เดิมสองครั้งได้ State และ Events เหมือนกันทุกค่า
- Save แล้ว Load กลาง Run และเล่นต่อ ได้ผลเหมือนเล่นต่อเนื่อง
- สลับลำดับ `addMultiplier` กับ `timesMultiplier` แล้วได้คะแนนตาม Scoring Order
- `previewHand` ได้คะแนนตรงกับ `playHand`
- Deck ที่มี Rank และ Suit ซ้ำกันเล่น ทิ้ง และคิดคะแนนได้ถูกใบ
- Modifier ทุกใบทำงานโดย Engine ไม่อ้างถึง Modifier ID
- Effect ที่จั่วไพ่ต่อกันไม่รู้จบหยุดที่ขีดจำกัด
- Flush Size 4 ทำให้ไพ่ Suit เดียวกัน 4 ใบเป็น Flush และกลับเป็นกฎเดิมเมื่อไม่มี Modifier นั้น
- `heart-boost` กับ `heart-echo` ทำงานร่วมกันแล้ว ไพ่ Hearts แต่ละใบเพิ่ม Multiplier 2 สองครั้ง

## Effect Testing Strategy

- ทดสอบ Modifier แต่ละใบแยกกันด้วยผลลัพธ์ที่คำนวณไว้ล่วงหน้า
- ทดสอบ Modifier ทุกคู่ทั้งสองลำดับ รวมถึงชนิดเดียวกัน 2 ใบ ด้วย Seed และ Action ที่กำหนดไว้
- ทุกกรณีต้องผ่าน Engine Invariants, `previewHand` ตรงกับ `playHand` และ Replay ได้ผลเหมือนเดิม
- เมื่อพบข้อผิดพลาด ให้เก็บ `ReplayRecord` ของกรณีนั้นเป็น Regression Test
