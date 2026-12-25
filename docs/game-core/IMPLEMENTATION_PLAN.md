# Implementation Plan

แผนสร้าง Engine v1 ตาม `CORE_GAME_RULES.md`, `ENGINE_REQUIREMENTS.md` และ `ENGINE_ARCHITECTURE.md`

## Scope

**อยู่ใน v1:** Run 6 Rounds, Poker Hands, Scoring, Effect System, Replay และการเชื่อม Engine กับหน้า Gameplay

**ไม่อยู่ใน v1:** Shop, ระบบเงิน, Hand Level, Save ลง IndexedDB, Audio, การแจก Modifier ให้ผู้เล่น และ Score Animation แบบเต็ม

ไม่ต้องเพิ่ม Dependency ใหม่

## Working Rules

- ทำทีละ Phase และเริ่ม Phase ถัดไปเมื่อ Phase ก่อนหน้าผ่าน Done Criteria
- เขียนเทสต์ของ Engine พร้อมโค้ดใน Phase เดียวกัน
- ทุก Phase ต้องผ่าน `pnpm typecheck`, `pnpm lint`, `pnpm format:check` และเทสต์ที่เกี่ยวข้อง
- ถ้าพบว่าเอกสารผิดหรือกำกวม ให้แก้เอกสารก่อนเขียนโค้ดต่อ

## Status

| Phase | งาน                  | ต้องเสร็จก่อน | สถานะ   |
| ----- | -------------------- | ---------- | ------- |
| 1     | Foundation           | -          | เสร็จแล้ว |
| 2     | Hand Evaluation      | 1          | เสร็จแล้ว |
| 3     | Core Game Loop       | 2          | เสร็จแล้ว |
| 4     | Gameplay Integration | 3          | เสร็จแล้ว |
| 5     | Effect System        | 3          | เสร็จแล้ว |
| 6     | Balance และตรวจรับ v1 | 4, 5       | เสร็จแล้ว |

จบ Phase 4 แล้วเล่นเกมจบ Run ได้จริงโดยยังไม่มี Modifier

## Phase 1: Foundation

**ไฟล์:** `types.ts`, `card.ts`, `config.ts`, `rng.ts`, `index.ts`

- ย้าย Types ของไพ่ไป `types.ts` และเพิ่ม Types ทั้งหมดของ v1
- สร้าง Deck, ค่าเริ่มต้น และการตรวจสอบ Configuration ส่วนที่ไม่ใช่ Modifier
- สร้าง RNG และ Shuffle

**Done Criteria**

- Seed เดียวกันได้ลำดับไพ่เดิม และ Seed ต่างกันได้ลำดับต่างกัน
- มีเทสต์ที่ตรึงค่าผลลัพธ์ของ RNG ไว้ เพื่อจับการเปลี่ยนอัลกอริทึมโดยไม่ตั้งใจ
- Shuffle ไม่ทำไพ่หายหรือซ้ำ และไม่แก้ Input
- Deck ที่มีไพ่ Rank และ Suit ซ้ำกันยังได้ ID ไม่ซ้ำ
- Config ที่ไม่ถูกต้อง throw

## Phase 2: Hand Evaluation

**ไฟล์:** `rules.ts`, `evaluate-hand.ts`

- รองรับ Poker Hands ครบ 10 ประเภท
- รองรับ Flush Size และ Straight Size 3–5 รวมถึง All Played Cards Score ตั้งแต่แรก
- `getActiveRules` คืน `config.rules` ไปก่อน และ `getHandBase` อ่านจาก Config

**Done Criteria**

- มีเทสต์ทุก Poker Hand และตรวจ Scoring Cards กับลำดับ
- มีเทสต์ A-2-3-4-5, 10-J-Q-K-A และ Q-K-A-2-3 ที่ไม่เป็น Straight
- มีเทสต์ไพ่ Rank เดียวกัน 5 ใบ และมือที่เข้าได้หลายประเภท
- มีเทสต์ Flush Size และ Straight Size ที่น้อยกว่า 5 รวมถึง Rank ซ้ำ

## Phase 3: Core Game Loop

**ไฟล์:** `score.ts`, `game.ts`, `replay.ts`

- คิดคะแนนพื้นฐานพร้อม Scoring Steps
- สร้าง `startRun`, `applyAction` สำหรับ Play, Discard และ Next Round, `previewHand` และ `replayRun`
- ปฏิเสธ Config ที่มี Modifier จนกว่าจะจบ Phase 5

**Done Criteria**

- คะแนนตรงกับตัวอย่างนี้

| ไพ่                   | คะแนน |
| -------------------- | ----- |
| K, K, 7              | 60    |
| A-2-3-4-5 ต่าง Suit   | 220   |
| A, A, A, K, K        | 372   |
| A, A, A, A, 2        | 728   |
| Royal Straight Flush | 1,368 |

- มีเทสต์ชนะด้วย Play สุดท้าย, แพ้เมื่อ Plays หมด, จบ Run และไพ่หมด
- มีเทสต์ทุก `ActionError` และ State เดิมไม่เปลี่ยน
- Preview ตรงกับ Play และไม่เปลี่ยน State
- สุ่ม Action หลาย Seed แล้วผ่าน Engine Invariants ทุกขั้น
- Replay และการ Serialize กลาง Run ได้ผลเหมือนเล่นต่อเนื่อง

## Phase 4: Gameplay Integration

**ไฟล์:** `stores/game-store.ts`, `features/gameplay/`, `components/cards/`

- แทนข้อมูลจำลองใน Gameplay ด้วย Game State
- เชื่อม Play, Discard, Next Round และเริ่ม Run ใหม่
- แสดง Preview, เหตุผลที่กดปุ่มไม่ได้ และผลชนะหรือแพ้
- แก้พื้นที่กดของไพ่ที่ซ้อนกันบนมือถือตาม Known Gaps ใน `docs/ui-ux-rules.md`
- ลบข้อมูลจำลองของ Gameplay ที่ไม่ใช้แล้ว

**Done Criteria**

- เล่นจนชนะ Round, ชนะ Run และแพ้ได้ในเบราว์เซอร์
- ใช้งานได้ที่ความกว้าง 320, 390 และ 1280px ด้วยการแตะและคีย์บอร์ด
- กดปุ่มรัวแล้ว State ถูกต้อง
- UI ไม่คำนวณคะแนนหรือตัดสินกติกาเอง

## Phase 5: Effect System

**ไฟล์:** `effects.ts`, `content/modifiers.ts` และแก้ `config.ts`, `rules.ts`, `score.ts`, `game.ts`

ทำตามลำดับนี้

1. ตรวจสอบ Modifier Definitions ใน Config
2. Rule Changes
3. Conditions, Amounts และ Scoring Operations
4. Retriggers
5. Counters และ `roundEnded`
6. คิวของ `cardsDrawn` กับ `cardsDiscarded`, `drawCards` และขีดจำกัด
7. `reorderModifiers`
8. Example Modifiers

**Done Criteria**

- ผ่าน Acceptance Criteria ทุกข้อใน `ENGINE_REQUIREMENTS.md`
- เล่น K♥ ใบเดียวกับ `heart-boost` และ `heart-echo` ได้ (5 + 10 + 10) × (1 + 2 + 2) = 125
- เล่น K♥, K♠ กับ `heart-boost` และ `pair-double` ได้ 30 × ((2 + 2) × 2) = 240
- ทดสอบ Modifier ทีละใบ และทุกคู่ทั้งสองลำดับตาม Effect Testing Strategy
- เทสต์จาก Phase 3 ยังผ่านโดยไม่แก้ค่าที่คาดหวัง
- ไม่มี Modifier ID อยู่ในโค้ดของ `src/engine/`

## Phase 6: Balance และตรวจรับ v1

- จำลอง Run ด้วย Engine จริง แล้วเทียบกับอัตราชนะใน `CORE_GAME_RULES.md`
- ผลจำลองด้วย Engine จริง Round ละ 2,000 ครั้ง: 99.7%, 99.4%, 98.0%, 93.3%, 87.7%, 75.7% ใกล้เคียงเอกสาร จึงไม่ปรับ Target Score
- ปรับ Target Score เฉพาะเมื่อผลต่างจากเอกสารอย่างชัดเจน หรือจากการเล่นจริง
- อัปเดต `README.md` และ `AGENTS.md` ให้ตรงกับสิ่งที่ทำเสร็จ

**Done Criteria**

- เทสต์ทั้งหมด, Lint, Type Check และ Build ผ่าน
- เล่นจบ Run ได้ทั้ง Desktop และ Mobile
- เอกสารตรงกับโค้ด

## Risks

| ความเสี่ยง                               | วิธีรับมือ                                                    |
| -------------------------------------- | --------------------------------------------------------- |
| Effect ทำงานร่วมกันผิดเมื่อมี Modifier มากขึ้น | เทสต์ทุกคู่ ตรวจ Invariants และเก็บ Replay ของบั๊กเป็นเทสต์        |
| ผลสุ่มเปลี่ยนโดยไม่ตั้งใจ                     | ตรึงค่า RNG ในเทสต์ และเพิ่ม `ENGINE_VERSION` เมื่อตั้งใจเปลี่ยน     |
| UI เริ่มมีกติกาของตัวเอง                    | ใช้ `previewHand` และ `ActionError` แทนการตรวจใน Component |
| ระบบใหญ่เกินก่อนรู้ว่าเกมสนุก                 | ทดลองเล่นหลัง Phase 4 ก่อนลงทุนกับ Phase 5                     |

## After v1

1. Hand Level และรางวัลเลือก 1 จาก 3 หลังชนะ Round พร้อมปรับ Target Score ใหม่ (เสร็จแล้ว)
2. การได้รับ Modifier ระหว่าง Run (เสร็จแล้ว)
3. Save และ Load ด้วย Dexie โดยตรวจข้อมูลด้วย Zod (เสร็จแล้ว)
4. Score Animation และเสียงเอฟเฟกต์ (เสร็จแล้ว ยังไม่มีเพลง)
5. ระบบเงินและ Shop พร้อมปรับ Target Score ใหม่ (เสร็จแล้ว)
6. ไพ่พิเศษ 4 แบบใน Shop และหน้าดู Deck (เสร็จแล้ว)
7. Endless Mode และสถิติ Round มากที่สุด (เสร็จแล้ว)
8. ไพ่ Wild ที่นับเป็นทุก Suit (เสร็จแล้ว)
9. การลบไพ่ออกจาก Deck ใน Shop (เสร็จแล้ว)
10. Challenge Run 4 แบบ (เสร็จแล้ว)
