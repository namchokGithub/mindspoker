# Engine Architecture

เอกสารนี้กำหนดโครงสร้างโค้ดของ Engine และการเชื่อมต่อกับแอป

| เอกสาร                   | ใช้ตอบคำถาม                                 |
| ------------------------ | ------------------------------------------ |
| `CORE_GAME_RULES.md`     | เกมมีกติกาอย่างไร                             |
| `ENGINE_REQUIREMENTS.md` | Engine ต้องทำอะไร และ Public Types มีรูปแบบใด |
| `ENGINE_ARCHITECTURE.md` | โค้ดอยู่ที่ไหน ใครเรียกใคร และ State ไหลอย่างไร   |
| `../IMPLEMENTATION_PLAN.md` | เหลืองานอะไร และควรทำอะไรก่อน                |

## Folder Structure

```text
src/
  engine/
    types.ts            # Types ทั้งหมดที่ใช้ร่วมกัน ไม่มี Logic
    card.ts             # สร้าง Card Instances จาก Configuration
    config.ts           # ค่าเริ่มต้น และการตรวจสอบ Configuration
    rng.ts              # sfc32, cyrb128 และ Shuffle
    rules.ts            # Active Rules และค่า Base ของ Poker Hand
    evaluate-hand.ts    # ตรวจสอบ Poker Hand และ Scoring Cards
    effects.ts          # Conditions, Amounts, Operations และ Retriggers
    contract.ts         # เงื่อนไขของ Contract
    opponent.ts         # การเลือก Opponent และการหงายไพ่
    score.ts            # Scoring Pipeline และ Scoring Steps
    game.ts             # startRun, applyAction, previewHand, previewSacrifice
    replay.ts           # replayRun
    index.ts            # Public API
    testing.ts          # ตัวช่วยสำหรับเทสต์เท่านั้น
    *.test.ts           # Unit Tests อยู่ข้างไฟล์ที่ทดสอบ
  content/
    modifiers.ts        # ข้อมูลของ Modifier
    enhancements.ts     # ข้อมูลของไพ่พิเศษ
    evolutions.ts       # ข้อมูลของเส้นทางวิวัฒนาการ
    classes.ts          # Class ซึ่งแทนค่าบางส่วนของการตั้งค่า Run
    relics.ts           # Relics ซึ่งเป็น Modifier ตั้งต้นและแทนค่าบางส่วนของการตั้งค่า Run
    class-stories.ts    # Class Quest ของแต่ละ Class
    quests.ts           # Quest, บทของเนื้อเรื่อง และการนับความคืบหน้าจาก Events
    contracts.ts        # ข้อมูลของ Contract
    opponents.ts        # ข้อมูลของ Opponent
    game-config.ts      # Configuration ของ Run ปกติ
    challenges.ts       # กติกาและเป้าของ Challenge
    modifiers.test.ts   # ทดสอบ Modifier ทีละใบและทีละคู่
  i18n/                 # ข้อความทุกภาษา รวมชื่อและคำอธิบายของเนื้อหาเกม
  stores/
    game-store.ts       # เชื่อม Engine กับ React
  features/gameplay/
    selection-store.ts  # ไพ่ที่เลือก
```

- เทสต์ที่ใช้ `src/content/` ต้องอยู่ใน `src/content/` เพราะ ESLint ห้าม `src/engine/` import จากภายนอก

## Module Dependencies

ลูกศรหมายถึง "import จาก"

```text
app / features ──> stores/game-store ──> engine/index
                          │
                          └──> content/ ──> engine/index

engine/index ──> replay, game, config, types
replay ───────> game, types
game ─────────> contract, opponent, score, effects, rules, rng, card, config, types
contract ─────> rules, types
opponent ─────> effects, rules, rng, types
score ────────> evaluate-hand, effects, rules, types
effects, rules, evaluate-hand, rng, card, config ──> types
```

- ห้ามมี Circular Dependency และ `types.ts` ต้องไม่ import ไฟล์อื่น
- โค้ดนอก Engine ต้อง import จาก `@/engine` เท่านั้น ห้ามเข้าถึงไฟล์ภายในโดยตรง ยกเว้นเทสต์ที่ใช้ `@/engine/testing`
- Engine ห้าม import จาก `content`, `stores` หรือ UI โดยรับ Modifier ผ่าน `GameConfig`
- `src/engine/index.ts` ส่งออก `startRun`, `applyAction`, `previewHand`, `previewSacrifice`, `replayRun`, `createDefaultConfig`, `getContractDefinition`, `getOpponentDefinition`, `getRaise`, `getMaxTargetScore`, `getActiveRules`, `getHandBase`, `getRoundMoney`, `getTargetScore`, `ENGINE_VERSION` และ Types ที่แอปต้องใช้

### Internal Functions

| Module             | Function                                                | หน้าที่                                                   |
| ------------------ | ------------------------------------------------------- | ------------------------------------------------------ |
| `card.ts`          | `createDeck(config)`                                    | สร้างไพ่พร้อม ID `card-0`, `card-1` ตามลำดับใน Config      |
| `card.ts`          | `hasSuit(card, suit, config)`                           | ตรวจ Suit โดยรวมไพ่ที่นับเป็นทุก Suit                     |
| `config.ts`        | `createDefaultConfig()`, `validateConfig(config)`       | คืนค่าเริ่มต้นชุดใหม่ทุกครั้ง และ throw เมื่อ Config ไม่ถูกต้อง       |
| `rng.ts`           | `createRngState(seed, stream)`, `shuffle(items, rng)`   | คืนผลลัพธ์พร้อม RNG State ใหม่ โดยไม่แก้ Input                |
| `rules.ts`         | `getActiveRules(state)`, `getHandBase(state, handType)` | จุดเดียวที่คำนวณกฎและค่า Base ตาม Hand Level     |
| `evaluate-hand.ts` | `evaluateHand(cards, rules, hasSuit)`                          | คืนประเภทมือและ Scoring Cards                            |
| `effects.ts`       | ฟังก์ชันตรวจ Condition, หา Amount, Retrigger และ Operation | ไม่เปลี่ยน Game State เอง คืนผลให้ `score.ts` หรือ `game.ts` |
| `score.ts`         | `scoreHand(state, cardIds)`                             | คืน `ScoreOutcome` ใช้ร่วมกันทั้ง Play และ Preview           |
| `score.ts`         | `evaluateSacrifice(state, cardIds)`                     | คืนประเภทมือ ไพ่ที่วิวัฒนาการได้ และจำนวนที่ต้องเลือก          |

`playHand` และ `previewHand` ต้องเรียก `scoreHand` ตัวเดียวกัน เพื่อให้คะแนนตรงกันเสมอ

## Type Definitions

Types ทั้งหมดอยู่ใน `types.ts` ส่วนที่กำหนดไว้ใน `ENGINE_REQUIREMENTS.md` แล้วให้ใช้ตามนั้นและไม่กำหนดซ้ำที่นี่

| กลุ่ม           | Types                                                                                                  | กำหนดใน                                    |
| ------------- | ------------------------------------------------------------------------------------------------------ | ------------------------------------------ |
| Actions       | `GameStatus`, `GameAction`, `ActionResult`, `ActionError`                                              | Requirements: State Machine, Engine API    |
| Scoring       | `ScoreValue`, `ScoringStep`, `ScoringResult`                                                           | Requirements: Scoring Pipeline             |
| Modifiers     | `ModifierDefinition`, `ModifierInstance`, `Effect`, `Condition`, `Amount`, `Operation`, `EffectSource` | Requirements: Modifier System              |
| Special Cards | `EnhancementDefinition`, `ScoringOperationType`                                                        | Requirements: Special Cards                |
| Evolution     | `EvolutionDefinition`, `SacrificePreview`                                                              | Requirements: Sacrifice and Evolution      |
| Contracts     | `ContractDefinition`, `Contract`                                                                       | Requirements: Contracts                    |
| Opponents     | `OpponentDefinition`, `OpponentState`                                                                  | Requirements: Opponents                    |
| Rules         | `GameRules`, `RuleChange`, `Retrigger`                                                                 | Requirements: Modifier System              |
| Config/Replay | `GameConfig`, `ReplayRecord`                                                                           | Requirements: Configuration System, Replay |
| Cards         | `Card`, `Rank`, `Suit`                                                                                 | โค้ดปัจจุบันใน `src/engine/`                   |
| ที่เหลือ         | `PokerHandType`, `LeveledHandType`, `Reward`, `Shop`, `ShopItem`, `HandEvaluation`, `RngState`, `GameState`, `GameEvent`, `ScoreOutcome`                | ด้านล่าง                                     |

### Hands and RNG

```ts
type PokerHandType =
  | 'highCard'
  | 'pair'
  | 'twoPair'
  | 'threeOfAKind'
  | 'straight'
  | 'flush'
  | 'fullHouse'
  | 'fourOfAKind'
  | 'straightFlush'
  | 'royalStraightFlush'

type LeveledHandType = Exclude<PokerHandType, 'royalStraightFlush'>

type Reward =
  | { type: 'modifier'; definitionId: string }
  | { type: 'handLevel'; handType: LeveledHandType }
  | { type: 'card'; rank: Rank; suit: Suit; enhancementId: string } // มีเฉพาะใน Shop

interface ShopItem {
  reward: Reward
  price: number
  sold: boolean
}

interface Shop {
  items: ShopItem[]
  rerollPrice: number
  removalPrice: number
}

interface HandEvaluation {
  handType: PokerHandType
  scoringCardIds: string[] // ตามลำดับที่เลือก
}

type RngState = [number, number, number, number] // Unsigned 32-bit ของ sfc32
```

### Game State

```ts
interface GameState {
  schemaVersion: number
  runId: string
  seed: string
  config: GameConfig

  status: GameStatus
  round: number // เริ่มจาก 1

  score: number
  targetScore: number // รวมที่ Opponent เพิ่มแล้ว
  playsRemaining: number
  discardsRemaining: number
  sacrificesRemaining: number // เริ่มใหม่ทุก Round
  lastHandType: PokerHandType | null // มือล่าสุดที่เล่นใน Round นี้

  deck: Card[]
  nextCardIndex: number // ใช้ตั้ง ID ของไพ่ใบใหม่
  drawPile: string[] // Index 0 คือใบที่จะจั่วถัดไป
  hand: string[]
  playedPile: string[]
  discardPile: string[]

  modifiers: ModifierInstance[]
  handLevels: Record<LeveledHandType, number> // เริ่มที่ 1 ทุกมือ
  rewardOptions: Reward[] // รางวัลที่รอให้เลือก ว่างเมื่อไม่มี
  money: number
  shop: Shop | null // เปิดระหว่างเลือกรางวัลกับเริ่ม Round ถัดไป
  contractOffers: string[] // Definition ID ที่รับได้
  contract: Contract | null
  opponent: OpponentState | null // อยู่จนเริ่ม Round ถัดไป
  nextOpponentId: string | null
  rng: { shuffle: RngState; reward: RngState; shop: RngState; contract: RngState; opponent: RngState }
}
```

- Target Score ปัจจุบันคือ `state.targetScore` ส่วนค่าเริ่มต้นคือ `getTargetScore(config, round)` ซึ่งรวม Round ของ Endless
- ไพ่ที่จั่วใหม่ต่อท้าย `hand` และการเรียงเพื่อแสดงผลทำใน UI
- Modifier Instance ID ใช้รูปแบบ `modifier-0`, `modifier-1` ตามลำดับใน `startingModifierIds` แล้วนับต่อเมื่อได้รับรางวัล

### Game Events

```ts
type EffectTrigger = Effect['trigger']

type GameEvent =
  | { type: 'RUN_STARTED'; runId: string; seed: string }
  | { type: 'ROUND_STARTED'; round: number; targetScore: number }
  | { type: 'CARDS_DRAWN'; cardIds: string[]; reason: 'roundStart' | 'refill' | 'effect' }
  | { type: 'HAND_PLAYED'; cardIds: string[]; result: ScoringResult; roundScore: number }
  | { type: 'CARDS_DISCARDED'; cardIds: string[] }
  | {
      type: 'HAND_SACRIFICED'
      cardIds: string[]
      handType: PokerHandType
      evolvedCardIds: string[]
      evolutionId: string
    }
  | { type: 'MODIFIERS_REORDERED'; modifierIds: string[] }
  | {
      type: 'EFFECT_TRIGGERED'
      source: EffectSource
      trigger: EffectTrigger
      outcome:
        | { type: 'addCounter'; counter: string; value: number } // ค่าหลังเพิ่ม
        | { type: 'drawCards'; cardIds: string[] }
        | { type: 'addMoney'; amount: number }
    }
  | { type: 'EFFECT_LIMIT_REACHED'; source: EffectSource }
  | { type: 'ROUND_WON'; round: number; score: number }
  | { type: 'REWARD_OFFERED'; options: Reward[] }
  | { type: 'REWARD_CHOSEN'; reward: Reward | null }
  | { type: 'MONEY_EARNED'; amount: number }
  | { type: 'SHOP_OPENED'; items: ShopItem[] }
  | { type: 'ITEM_BOUGHT'; reward: Reward; price: number }
  | { type: 'SHOP_REROLLED'; items: ShopItem[]; price: number }
  | { type: 'CARD_REMOVED'; card: Card; price: number }
  | { type: 'CONTRACTS_OFFERED'; definitionIds: string[] }
  | { type: 'CONTRACT_ACCEPTED'; definitionId: string; stake: number }
  | { type: 'CONTRACT_COMPLETED'; definitionId: string; payout: number }
  | { type: 'CONTRACT_FAILED'; definitionId: string; stake: number }
  | { type: 'OPPONENT_REVEALED'; definitionId: string; card: OpponentState['revealedCards'][number]; targetScore: number }
  | { type: 'OPPONENT_BEATEN'; definitionId: string; raises: number; money: number }
  | { type: 'RUN_WON' }
  | { type: 'RUN_CONTINUED' }
  | { type: 'RUN_LOST'; round: number; score: number }
```

ลำดับ Events ของแต่ละกรณี (`...` คือ Events จาก Effect ถ้ามี)

| กรณี               | ลำดับ                                                                                               |
| ----------------- | -------------------------------------------------------------------------------------------------- |
| เริ่ม Run           | `RUN_STARTED`, `ROUND_STARTED`, `CARDS_DRAWN`, ...                                                 |
| เริ่ม Round ถัดไป    | `ROUND_STARTED`, `CARDS_DRAWN`, ...                                                                |
| Play แล้วเล่นต่อ     | `HAND_PLAYED`, ..., `CARDS_DRAWN`, ...                                                             |
| Play แล้วชนะ Round | `HAND_PLAYED`, ..., `ROUND_WON`, ... และ `RUN_WON` ถ้าเป็น Round สุดท้าย หรือ `REWARD_OFFERED` ถ้ามีรางวัล หรือ `SHOP_OPENED` ถ้าไม่มีรางวัล |
| เล่นต่อใน Endless | `RUN_CONTINUED`, `MONEY_EARNED`, `REWARD_OFFERED` หรือ `SHOP_OPENED` ถ้าไม่มีรางวัล |
| Play แล้วแพ้        | `HAND_PLAYED`, ..., `RUN_LOST`                                                                     |
| Sacrifice         | `HAND_SACRIFICED`, `CARDS_DRAWN`, ...                                                              |
| Discard           | `CARDS_DISCARDED`, `CARDS_DRAWN`, ...                                                              |

ผลของ Contract อยู่หลัง `ROUND_WON` และ Effect ของ Round ถ้าผิดเงื่อนไขก่อนจบ Round จะอยู่หลัง Event ของ Action นั้น ส่วน `CONTRACTS_OFFERED` อยู่ก่อน `SHOP_OPENED`

ใน Round ที่มี Opponent `OPPONENT_REVEALED` อยู่หลังผลของ Contract และก่อน `CARDS_DRAWN` ส่วน `OPPONENT_BEATEN` อยู่หลังผลของ Contract และก่อน `RUN_WON` หรือ `MONEY_EARNED`

เมื่อ `drawCards` ทำงาน ให้ส่ง `EFFECT_TRIGGERED` ก่อน `CARDS_DRAWN` ที่มี `reason: 'effect'` และถ้าไม่มีไพ่ให้จั่ว ไม่ต้องส่งทั้งสอง Event

### Internal Types

```ts
interface ScoreOutcome {
  result: ScoringResult
  modifiers: ModifierInstance[] // Counters หลังคิดคะแนน
  events: GameEvent[] // EFFECT_TRIGGERED ที่เกิดระหว่างคิดคะแนน
}
```

`previewHand` ใช้เฉพาะ `result` และทิ้งค่าที่เหลือ

## Engine State Pattern

```text
(state, action)
  -> Validate                 ผิด: คืน { ok: false, error }
  -> คำนวณ Active Rules
  -> สร้าง State ใหม่ทีละขั้น และสะสม Events
  -> คืน { ok: true, state, events }
```

- ห้ามแก้ Input แม้เป็น Array หรือ Object ที่ซ้อนอยู่ เทสต์ต้อง freeze State ก่อนส่งเข้า Engine
- State ต้องมีเฉพาะค่าที่แปลงเป็น JSON ได้ ห้ามใช้ `Map`, `Set`, `Date`, Function หรือ `undefined`
- ค่าที่คำนวณได้ เช่น Target Score และ Active Rules ไม่เก็บใน State
- ผู้เล่นทำ Action ผิดให้คืน `ActionError` ส่วนโปรแกรมหรือ Config ผิดให้ throw

### Adding State Later

- เพิ่ม Field ใน `GameState` ต้องเพิ่ม `schemaVersion`
- ผลลัพธ์ของ Input เดิมเปลี่ยน ต้องเพิ่ม `ENGINE_VERSION`

## Application State Pattern

| State                    | เจ้าของ              | เหตุผล                           |
| ------------------------ | ------------------- | ------------------------------- |
| Game State               | `game-store`        | มาจาก Engine และใช้หลายหน้าจอ     |
| Action Log               | `game-store`        | ใช้สร้าง `ReplayRecord` และประวัติการเล่นด้วย `replayRun` |
| Event Batch ล่าสุด         | `game-store`        | ให้ Animation และ Audio ใช้แสดงผล |
| ไพ่ที่เลือก และการเรียงไพ่ในมือ | `features/gameplay` | เป็นการแสดงผล ไม่มีผลต่อกติกา        |
| ความคืบหน้าของ Animation   | Component           | ทิ้งได้ทุกเมื่อ                       |
| Settings                 | `settings-store`    | ไม่เกี่ยวกับ Run                    |
| สถิติ Round มากที่สุด, Challenge ที่ผ่าน และตัวนับของ Quest | `records-store`     | อยู่ข้าม Run                       |
| รายชื่อ Profile และข้อมูลของ Profile ที่ไม่ได้ใช้อยู่ | `profiles-store` | `game-store` และ `records-store` เป็นของ Profile ที่ใช้อยู่เท่านั้น |

```ts
interface GameStore {
  game: GameState | null
  actions: GameAction[]
  eventBatch: { id: number; events: GameEvent[] } | null

  startRun: (options: { seed?: string; config: GameConfig }) => void
  dispatch: (action: GameAction) => ActionError | null
}
```

- `startRun` ของ Store สร้าง Run ID และ Seed ด้วย Browser API ใช้ Config ที่ส่งมา และใช้ Seed นั้นเมื่อระบุ แล้วล้าง Action Log
- `createNextRunConfig` สร้าง Config จากระดับความยากใน `settings-store` และ Class กับ Relics ของ Profile ที่ใช้อยู่
- `dispatch` เรียก `applyAction` แล้วอัปเดต `game`, `actions` และ `eventBatch` พร้อมกันครั้งเดียว
- เมื่อ Action ไม่สำเร็จ Store ไม่เปลี่ยน และคืน Error ให้ UI แสดงเหตุผล
- Component อ่านด้วย Selector เฉพาะส่วนที่ใช้ และห้ามคำนวณคะแนนเอง ให้ใช้ `previewHand`
- ล้างไพ่ที่เลือกหลัง Play หรือ Discard สำเร็จเท่านั้น

### Animation Flow

1. Store มี State สุดท้ายทันทีหลัง Action
2. UI เห็น `eventBatch.id` ใหม่ แล้วเล่น Animation จาก Events และ `ScoringResult.steps`
3. ข้าม Animation หรือมี Batch ใหม่เข้ามา ให้แสดง State สุดท้ายทันที

ห้ามรอ Animation จบก่อนอัปเดต Store

### Save and Load

`src/persistence` บันทึกลง IndexedDB ในเครื่อง ทุก Profile ใช้ Settings ร่วมกัน

| Key            | ข้อมูล                               |
| -------------- | ---------------------------------- |
| `settings`     | Settings ของเครื่อง                   |
| `profiles`     | รายชื่อ Profile พร้อม Class, Relics และ ID ที่ใช้อยู่         |
| `run:<id>`     | Run ของ Profile                     |
| `records:<id>` | สถิติของ Profile                     |

- สลับ Profile ด้วย `profiles-store` ซึ่งเก็บข้อมูลของ Profile เดิมไว้ในหน่วยความจำ แล้วโหลดของ Profile ใหม่เข้า Store
- Relics จากเนื้อเรื่องคำนวณจากบทที่จบแล้ว จึงไม่อยู่ในรายการ Relics ที่ซื้อ
- Quest ที่สำเร็จและจำนวนเหรียญคำนวณจากสถิติ ลบด้วยราคาของ Relics ที่มี จึงไม่บันทึกแยก
- ลบ Profile แล้ว Run และสถิติถูกลบด้วย ถ้าไม่เหลือ Profile ให้ตั้งชื่อใหม่ก่อนเข้าหน้าอื่น
- ฐานข้อมูลรุ่น 2 ลบ Run และสถิติจากก่อนมี Profile
- เล่นได้ทีละแท็บ แท็บที่เปิดใหม่แจ้งผ่าน `BroadcastChannel` แล้วแท็บเก่าหยุดบันทึกและแสดงหน้าแจ้งแทนเกม ปุ่มในหน้านั้นโหลดหน้าใหม่เพื่ออ่านข้อมูลล่าสุดและกลับมาเป็นแท็บที่เล่นได้

- บันทึกหลังทุก Action ที่สำเร็จ โดยเก็บ `ReplayRecord` (Seed, Config และ Actions) ไม่เก็บ `GameState`
- โหลดโดยตรวจรูปแบบด้วย Zod แล้วเล่นซ้ำด้วย `replayRun` ข้อมูลที่เสียจึงสร้าง State ที่เป็นไปไม่ได้ไม่ได้
- ข้อมูลเสีย, `ENGINE_VERSION` ไม่ตรง หรือใช้ Modifier ที่ถูกลบแล้ว ให้ถือว่าไม่มี Run ที่บันทึกไว้
- โหลดให้เสร็จก่อน Render ครั้งแรก เพื่อไม่ให้ Run ใหม่ทับ Run เดิม
- บันทึกหรือโหลดไม่สำเร็จ เกมต้องเล่นต่อได้

ข้อแลกเปลี่ยน: เพิ่ม `ENGINE_VERSION` เมื่อไร Run ที่ค้างอยู่จะเล่นต่อไม่ได้ แต่สถิติยังอยู่
