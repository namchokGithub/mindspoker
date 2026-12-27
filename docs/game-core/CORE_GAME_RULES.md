# Core Game Rules

กติกาปัจจุบันของเกม Run เริ่มต้นไม่มี Modifier และได้รับ Modifier หรือ Hand Level เป็นรางวัลหลังชนะ Round แล้วซื้อเพิ่มใน Shop ได้ รวมถึงไพ่พิเศษที่เพิ่มเข้า Deck

## Deck Configuration

- Standard Deck จำนวน 52 ใบ
- 4 Suits: Spades, Hearts, Diamonds, Clubs
- 13 Ranks: 2–10, J, Q, K, A
- ไพ่แต่ละใบมี Unique Instance ID
- Deck มีไพ่ Rank และ Suit เดียวกันได้หลายใบ โดยแยกแต่ละใบด้วย Instance ID

## Starting Configuration

| Parameter              | Default |
| ---------------------- | ------- |
| Deck Size              | 52      |
| Hand Size              | 8       |
| Minimum Selected Cards | 1       |
| Maximum Selected Cards | 5       |
| Plays per Round        | 4       |
| Discards per Round     | 4       |

## Card Value

| Rank    | Chips    |
| ------- | -------- |
| 2–10    | ตาม Rank |
| J, Q, K | 10       |
| A       | 11       |

## Poker Hand Rules

เรียงจากอันดับต่ำไปสูง

| Poker Hand           | Chips | Multiplier | Scoring Cards       |
| -------------------- | ----- | ---------- | ------------------- |
| High Card            | 5     | 1          | ไพ่ Rank สูงสุด 1 ใบ   |
| Pair                 | 10    | 2          | ไพ่คู่ 2 ใบ            |
| Two Pair             | 20    | 2          | ไพ่ทั้งสองคู่ 4 ใบ       |
| Three of a Kind      | 30    | 3          | ไพ่ตอง 3 ใบ          |
| Straight             | 30    | 4          | ทั้ง 5 ใบ             |
| Flush                | 35    | 4          | ทั้ง 5 ใบ             |
| Full House           | 40    | 4          | ทั้ง 5 ใบ             |
| Four of a Kind       | 60    | 7          | ไพ่ Rank เดียวกัน 4 ใบ |
| Straight Flush       | 100   | 8          | ทั้ง 5 ใบ             |
| Royal Straight Flush | 120   | 8          | ทั้ง 5 ใบ             |

### Evaluation Rules

- ใช้ Poker Hand อันดับสูงสุดที่ตรงกับไพ่ที่เลือกเสมอ
- ตามค่าเริ่มต้น Straight, Flush และ Straight Flush ต้องใช้ไพ่ 5 ใบ แต่ Rule Changes ลดจำนวนนี้ได้
- Full House และ Royal Straight Flush ต้องใช้ไพ่ครบ 5 ใบเสมอ
- A ใช้เป็นไพ่ต่ำสุดใน A-2-3-4-5 หรือสูงสุดใน 10-J-Q-K-A ได้ โดยมีค่า 11 Chips ทั้งสองกรณี
- Straight ต่อวนไม่ได้ เช่น Q-K-A-2-3 ไม่นับเป็น Straight
- Straight ต้องมี Rank ต่อเนื่องที่ไม่ซ้ำกันครบตามจำนวนที่กำหนด และ Full House ต้องมี 2 Rank ที่ต่างกัน
- ไพ่ Rank เดียวกัน 5 ใบนับเป็น Four of a Kind โดย 4 ใบแรกตามลำดับที่เลือกเป็น Scoring Cards
- Royal Straight Flush คือ 10-J-Q-K-A ที่มี Suit เดียวกัน
- ไพ่ที่เลือกแต่ไม่ได้เป็น Scoring Card จะไม่ให้คะแนน แต่ถือว่าเล่นไปแล้ว

## Scoring Rules

- เมื่อไม่มี Modifier: Final Score = (Base Chips + Card Chips) × Multiplier
- Card Chips คือผลรวม Chips ของ Scoring Cards เท่านั้น
- เมื่อมี Modifier ให้คำนวณตาม Scoring Order
- คะแนนสะสมภายใน Round
- Reset คะแนนเมื่อเริ่ม Round ใหม่ คะแนนส่วนเกินไม่ยกไป Round ถัดไป

ตัวอย่าง: เล่น K, K, 7 ได้ Pair = (10 + 10 + 10) × 2 = 60

### Hand Level

ทุกมือเริ่มที่ Level 1 และได้ Level เพิ่มจากรางวัล ไม่มี Level สูงสุด และ Level อยู่จนจบ Run

Base ของมือ = Base ที่ Level 1 + ค่าต่อ Level × (Level - 1)

| Poker Hand      | Chips ต่อ Level | Multiplier ต่อ Level |
| --------------- | -------------- | ------------------- |
| High Card       | +10            | +2                  |
| Pair            | +15            | +2                  |
| Two Pair        | +20            | +2                  |
| Three of a Kind | +20            | +3                  |
| Straight        | +30            | +4                  |
| Flush           | +15            | +3                  |
| Full House      | +25            | +3                  |
| Four of a Kind  | +40            | +4                  |
| Straight Flush  | +40            | +5                  |

- Royal Straight Flush ใช้ Level และค่าต่อ Level ของ Straight Flush
- ค่าของ Three of a Kind และ Straight เป็นค่าที่กำหนดเอง ค่าอื่นมาจากตาราง Silver Palace

ตัวอย่าง: Pair Level 2 ที่เล่น K, K ได้ (10 + 15 + 10 + 10) × (2 + 2) = 180

### Retrigger

- Retrigger ทำให้ Scoring Card หนึ่งใบถูกคิดซ้ำ โดยเพิ่ม Chips ของไพ่และใช้ Effect `cardScored` ทั้งหมดอีกครั้ง
- ก่อนคิดไพ่แต่ละใบ ให้รวมจำนวน Retrigger จากไพ่พิเศษใบนั้นและ Modifier ทุกใบ แล้วคิดไพ่นั้น 1 + จำนวน Retrigger รอบ
- รอบที่คิดซ้ำสร้าง Retrigger เพิ่มไม่ได้
- คิดไพ่ใบเดิมครบทุกรอบก่อน จึงไปไพ่ใบถัดไป

### Scoring Order

1. เริ่มจาก Base Chips และ Multiplier ของ Poker Hand
2. คิด Scoring Cards ทีละใบตามลำดับที่เลือก และคิดซ้ำตาม Retrigger แต่ละรอบเพิ่ม Chips ของไพ่ก่อน ตามด้วยผลของไพ่พิเศษใบนั้น แล้วใช้ Effect `cardScored` ของ Modifier จากซ้ายไปขวา
3. ใช้ Effect `handScored` ของ Modifier จากซ้ายไปขวา
4. Final Score = Chips × Multiplier แล้วปัดเศษลง

ลำดับมีผลต่อคะแนน เช่น เริ่มจาก Multiplier 4: `+4` แล้ว `×2` ได้ 16 แต่ `×2` แล้ว `+4` ได้ 12

## Modifier Rules

- Modifier มีผลจนจบ Run และทำงานจากซ้ายไปขวาเสมอ
- ผู้เล่นเรียงลำดับ Modifier ได้ระหว่างเล่น Round และหลังชนะ Round
- มี Modifier ชนิดเดียวกันได้หลายใบ แต่ละใบทำงานและเก็บ Counter แยกกัน

| Trigger          | ทำงานเมื่อ                                             |
| ---------------- | ---------------------------------------------------- |
| `cardsDrawn`     | จั่วไพ่อย่างน้อย 1 ใบ รวมถึงไพ่เริ่ม Round และไพ่ที่จั่วจาก Effect |
| `cardScored`     | คิดคะแนน Scoring Card แต่ละใบ                          |
| `handScored`     | คิด Scoring Cards ครบทุกใบแล้ว                          |
| `cardsDiscarded` | ทิ้งไพ่และจั่วไพ่ทดแทนแล้ว                                  |
| `roundEnded`     | รู้ผล Round แล้ว ทั้งชนะและแพ้ โดยเปลี่ยนผลแพ้ชนะไม่ได้         |

- ไพ่ที่จั่วจาก Effect ทำให้ไพ่ในมือเกิน Hand Size ได้ และไม่ต้องทิ้งส่วนเกิน
- การจั่วทดแทนครั้งถัดไปจะจั่วเฉพาะเมื่อไพ่ในมือน้อยกว่า Hand Size
- Effect จั่วไพ่ได้ไม่เกิน 20 ครั้งต่อ Action เพื่อป้องกันการวนไม่รู้จบ

### Modifier List

ค่าจริงอยู่ใน `src/content/modifiers.ts` ส่วนชื่อและคำอธิบายของแต่ละภาษาอยู่ใน `src/i18n/` เมื่อแก้ไฟล์เหล่านั้นให้แก้ตารางนี้ด้วย

| Modifier | กลุ่ม | ผล |
| --- | --- | --- |
| Heart Boost | Suit | Scoring Card ที่เป็น Hearts ให้ +2 Multiplier ต่อใบ |
| Heart Echo | Suit | Scoring Card ที่เป็น Hearts คิดซ้ำอีก 1 รอบ |
| Spade Edge | Suit | Scoring Card ที่เป็น Spades ให้ +15 Chips ต่อใบ |
| Court Cards | Rank | Scoring Card ที่เป็น J, Q หรือ K ให้ +10 Chips ต่อใบ |
| Pair Power | Hand Type | Pair ให้ ×2 Multiplier |
| Double Up | Hand Type | Two Pair และ Three of a Kind ให้ ×2 Multiplier |
| Four Flush | Rule Change | Flush Size เป็น 4 |
| Short Straight | Rule Change | Straight Size เป็น 4 |
| Extra Card | Rule Change | Hand Size +1 |
| Full Discard | Draw | ทิ้งไพ่ 5 ใบ จั่วเพิ่ม 2 ใบ |
| Big Draw | Growth | ทุกมือให้ +15 Chips ต่อทุกครั้งที่เคยจั่วไพ่ 5 ใบขึ้นไปพร้อมกัน รวมถึงตอนเริ่ม Round |
| Round Growth | Growth | ทุกมือให้ +1 Multiplier ต่อทุก Round ที่จบโดยมี Modifier นี้ |

### Rewards

- หลังชนะ Round ที่ไม่ใช่ Round สุดท้าย ให้สุ่มรางวัลที่ไม่ซ้ำกันมา 3 อย่าง จาก Modifier ที่ยังไม่มีและ Hand Level ของทุกมือ ทุกอย่างมีโอกาสเท่ากัน
- ผู้เล่นเลือก 1 อย่างหรือข้าม และต้องตัดสินใจก่อนเริ่ม Round ถัดไป
- Modifier ที่เลือกจะอยู่ขวาสุด และเริ่มมีผลหลังเลือก
- Hand Level ที่เลือกเพิ่ม Level ของมือนั้น 1 ขั้น และมือเดิมถูกเสนอซ้ำใน Round ถัดไปได้
- ถ้ามีรางวัลให้เสนอไม่ถึง 3 อย่าง ให้เสนอเท่าที่มี และถ้าไม่มีเลยให้ข้ามขั้นตอนนี้

### Money

- เริ่ม Run ด้วยเงิน $0
- ชนะ Round ที่ไม่ใช่ Round สุดท้าย ได้ $4 และอีก $1 ต่อ Play ที่เหลือ
- เงินที่เหลือยกไป Round ถัดไป

### Shop

- เปิดหลังเลือกหรือข้ามรางวัล และปิดเมื่อเริ่ม Round ถัดไป
- ขาย 3 อย่างที่ไม่ซ้ำกัน สุ่มจาก Modifier ที่ยังไม่มีและ Hand Level ของทุกมือ และไพ่พิเศษอีก 2 ใบต่างแบบกัน
- Modifier ราคา $6, Hand Level ราคา $4 และไพ่พิเศษราคา $2 แต่ละช่องซื้อได้ครั้งเดียว
- เปลี่ยนสินค้าทั้งหมดได้ในราคา $2 และแพงขึ้น $1 ทุกครั้งใน Shop เดิม ช่องที่ขายแล้วได้สินค้าใหม่ด้วย
- ลบไพ่ใบไหนก็ได้ออกจาก Deck จนจบ Run ในราคา $2 และแพงขึ้น $1 ทุกใบใน Shop เดิม Deck ต้องเหลืออย่างน้อย 40 ใบ
- ไพ่ที่ลบแล้วไม่ได้เงินคืน แต่ไพ่พิเศษใน Shop สุ่มจากไพ่มาตรฐาน 52 ใบเสมอ จึงอาจได้ Rank และ Suit เดิมกลับมา
- Modifier และ Hand Level ที่ซื้อเริ่มมีผลทันที ส่วนไพ่พิเศษเริ่มจั่วได้ใน Round ถัดไป

### Special Cards

- ไพ่พิเศษมี Rank และ Suit แบบสุ่ม เมื่อซื้อแล้วเพิ่มเข้า Deck จนจบ Run Deck จึงมีไพ่ซ้ำได้
- มีผลเฉพาะเมื่อเป็น Scoring Card และนับมือเหมือนไพ่ปกติ ยกเว้น Wild
- Wild นับเป็นทุก Suit พร้อมกัน ทั้งในการนับมือและเงื่อนไข Suit ของ Modifier แต่ Rank ไม่เปลี่ยน
- ถ้า Wild ทำ Flush หรือ Straight Flush ได้หลาย Suit ให้ใช้ชุดที่มีไพ่มากที่สุด ถ้าเท่ากันใช้ชุดที่ Rank รวมสูงกว่า

| ไพ่       | ผลเมื่อได้คะแนน     |
| ------- | --------------- |
| Bonus   | +30 Chips       |
| Power   | +4 Multiplier   |
| Crystal | ×1.5 Multiplier |
| Echo    | คิดซ้ำอีก 1 รอบ    |
| Wild    | นับเป็นทุก Suit    |

### Rule Changes

Modifier เปลี่ยนกฎต่อไปนี้ได้ตลอดเวลาที่อยู่ใน Run

| Rule                   | Default | การเปลี่ยน                   |
| ---------------------- | ------- | -------------------------- |
| Hand Size              | 8       | เพิ่มจำนวน                   |
| Flush Size             | 5       | กำหนดค่าใหม่ 3–5 ใบ          |
| Straight Size          | 5       | กำหนดค่าใหม่ 3–5 ใบ          |
| Straight Gaps          | 0       | กำหนดค่าใหม่ 0 หรือ 1        |
| All Played Cards Score | ไม่ใช่    | ไพ่ที่เล่นทุกใบเป็น Scoring Card |

- เริ่มจากค่าเริ่มต้น แล้วใช้ Rule Changes ของ Modifier จากซ้ายไปขวา ถ้ากำหนดค่ากฎเดียวกันหลายครั้ง ค่าทางขวาสุดมีผล
- Hand Size ที่เพิ่มขึ้นมีผลเมื่อจั่วไพ่ครั้งถัดไป

เมื่อ Flush Size หรือ Straight Size น้อยกว่า 5

- Scoring Cards ของ Flush คือไพ่ทุกใบใน Suit นั้น
- Scoring Cards ของ Straight คือไพ่ต่อเนื่องชุดที่ยาวที่สุด ถ้ายาวเท่ากันให้ใช้ชุดที่ Rank สูงกว่า และถ้ามี Rank ซ้ำให้ใช้ใบที่เลือกก่อน
- Straight Flush ต้องเป็นไพ่ชุดเดียวที่ต่อเนื่องและ Suit เดียวกัน โดยมีจำนวนถึงทั้ง Flush Size และ Straight Size

เมื่อ Straight Gaps เป็น 1 Straight ขาด Rank ตรงกลางได้ 1 ตำแหน่ง เช่น 5, 6, 8, 9, 10 โดยใช้จำนวนไพ่เท่าเดิม ใช้กับ Straight Flush ด้วย แต่ Royal Straight Flush ต้องมี 10, J, Q, K, A ครบ

## Play & Discard Rules

- เลือกไพ่ได้ 1–5 ใบ
- Play ใช้จำนวน Plays 1 ครั้ง
- Discard ใช้จำนวน Discards 1 ครั้ง และไม่ได้คะแนน
- หลัง Play หรือ Discard ถ้า Round ยังไม่จบ ให้จั่วไพ่จนเต็ม Hand Size หรือจน Draw Pile หมด
- ไม่จั่วไพ่เพิ่มเมื่อ Round จบแล้ว
- ไพ่ที่เล่นหรือทิ้งแล้วจะไม่ถูกจั่วซ้ำภายใน Round เดียวกัน

## Sacrifice & Evolution

- เลือกไพ่แล้ว Sacrifice แทน Play ได้ 1 ครั้งต่อ Round โดยใช้ 1 Play และไม่ได้คะแนน
- ใช้กับ Play สุดท้ายไม่ได้
- Scoring Cards วิวัฒนาการตามมือ และผู้เล่นเลือกเองว่าใบไหน

| มือ                         | ไพ่ที่วิวัฒนาการ |
| --------------------------- | ------------- |
| High Card                   | ใช้ไม่ได้       |
| Pair                        | 1             |
| Two Pair, Three of a Kind   | 2             |
| Straight ขึ้นไป                | 3             |

- เลือกเส้นทางเดียวให้ไพ่ทั้งชุด

| เส้นทาง     | มีผลเมื่อ                                       | ผล               |
| --------- | -------------------------------------------- | ---------------- |
| Might     | ไพ่ได้คะแนน                                    | +40 Chips        |
| Resonance | ไพ่ได้คะแนนพร้อม Scoring Card อื่นที่ Rank เดียวกัน | ×1.75 Multiplier |
| Vigil     | เล่นมืออื่นโดยยังถือไพ่ไว้ใน Hand                    | ×1.3 Multiplier  |
| Tribute   | Discard ไพ่                                   | +$3              |

- Vigil คูณแยกตามใบ และไม่มีผลเมื่อไพ่ใบนั้นถูกเล่นเอง
- Tribute ไม่มีใน No Discards และ No Shop เพราะใช้ประโยชน์ไม่ได้

- ไพ่ที่วิวัฒนาการอยู่ในมือต่อและเล่นได้ทันที ไพ่ที่เหลือไป Played Pile แล้วจั่วจนเต็มมือ
- Might ใช้ ID `power` ในโค้ด และแสดงชื่อต่างกันเพื่อไม่ให้ซ้ำกับไพ่พิเศษ Power
- ผลอยู่จนจบ Run ไพ่แต่ละใบวิวัฒนาการได้ครั้งเดียว และไพ่พิเศษวิวัฒนาการไม่ได้
- ถ้าไพ่ที่วิวัฒนาการได้มีน้อยกว่าจำนวนในตาราง ให้วิวัฒนาการเท่าที่มี

โอกาสชนะทั้ง Run ใน Normal จากการจำลองที่ Target Score ปัจจุบัน

| ผู้เล่น  | ไม่ Sacrifice | ทุก Round | เลือกจังหวะ |
| ------ | ------------ | -------- | --------- |
| บอทอ่อน | 8%           | 17%      | 28%       |
| บอทเก่ง | 71%          | 77%      | 90%       |

- สองช่องแรกจำลอง 4,000 Run และช่องสุดท้าย 600 Run
- บอทที่เลือกจังหวะใช้ Sacrifice เมื่อเพิ่มโอกาสชนะ Round นั้นอย่างน้อย 5% จากการลองเล่นล่วงหน้า 20 ครั้ง

เทียบเส้นทาง โดยบอทเก่งเลือกแบบเดียวทุกครั้งใน Normal (Sacrifice ทุก Round แบบละ 3,000 Run)

| เส้นทาง                              | ชนะทั้ง Run |
| ---------------------------------- | -------- |
| Might                              | 74%      |
| Resonance                          | 76%      |
| Vigil                              | 76%      |
| Tribute                            | 76%      |
| Tribute ใน 2 Round แรก แล้วเปลี่ยนแบบอื่น | 80–81%   |

เมื่อเลือกจังหวะ Sacrifice เส้นทางใหม่ไม่ทำให้ชนะมากกว่า Might กับ Resonance จึงไม่ต้องปรับ Target Score

## Poker Contracts

- หลังเลือกหรือข้ามรางวัล สุ่ม Contract มาเสนอ 2 ใบสำหรับ Round ถัดไป รับได้ 1 ใบหรือไม่รับก็ได้
- จ่ายเงินเดิมพันทันทีเมื่อรับ และยกเลิกไม่ได้
- ชนะ Round ตามเงื่อนไข ได้เงินคืนตามตาราง ซึ่งรวมเงินเดิมพันแล้ว
- ผิดเงื่อนไขแล้วเสียเงินเดิมพัน แต่ยังเล่น Round ต่อได้ตามปกติ ถ้าไม่มีทางสำเร็จแล้วให้แจ้งทันที
- ไม่เสนอก่อน Round แรกและ Round สุดท้าย แต่เสนอใน Endless และไม่เสนอใน No Shop
- ไม่เสนอ Contract ที่เป็นไปไม่ได้หรือสำเร็จเองใน Run นั้น เช่น The Perfectionist ใน No Discards

| Contract          | ต้องชนะ Round โดย                       | วาง | ได้คืน | บอทเก่งทำสำเร็จ |
| ----------------- | -------------------------------------- | --- | --- | ------------ |
| The Perfectionist | ไม่ Discard                              | $3  | $10 | 44–61%       |
| The Swift         | ใช้ไม่เกิน 2 Plays โดยนับ Sacrifice ด้วย       | $3  | $7  | 65%          |
| Overkill          | ได้คะแนนอย่างน้อย 150% ของ Target Score      | $3  | $12 | 33%          |
| The Martyr        | Sacrifice ใน Round นั้น                   | $3  | $5  | 95%          |
| Last Stand        | ชนะด้วย Play สุดท้าย                       | $3  | $8  | 64%          |

ผลจากการจำลองใน Normal

- ค่าในตารางมาจาก 3,000 Run ต่อ Contract โดยให้ Contract ทุก Round และบอทพยายามทำตามเงื่อนไข The Perfectionist ได้ 61% เมื่อไม่ยอม Discard เลย ซึ่งทำให้ชนะทั้ง Run เหลือ 14% และได้ 44% เมื่อยอมผิดสัญญาตอนกำลังจะแพ้
- บอทเก่งที่รับทุกครั้งก่อนซื้อของชนะทั้ง Run 76% จาก 88% เมื่อไม่รับเลย (600 Run)
- ถ้ารับด้วยเงินที่เหลือจาก Shop ชนะ 86% ใกล้เคียงกับไม่รับ จึงไม่ต้องปรับ Target Score

## Opponents

Round 3 และ 6 มีคู่ต่อสู้ที่เพิ่ม Target Score ระหว่าง Round ได้ ข้อมูลอยู่ใน `src/content/opponents.ts`

| Opponent    | Round | ไพ่ที่ทำให้เป้าเพิ่ม     | เพิ่มต่อใบ (ของเป้าเริ่มต้น) |
| ----------- | ----- | ------------------ | ----------------------- |
| Gatekeeper  | 3     | J, Q, K, A         | 20%                     |
| Moneylender | 3     | Hearts และ Diamonds | 14%                     |
| Gravedigger | 3     | 2 ถึง 6             | 18%                     |
| Past Self   | 6     | 10 ถึง A            | 25%                     |

- Round 3 สุ่ม 1 ใน 3 ตัวจาก Seed ส่วน Round 6 เป็น Past Self เสมอ ผู้เล่นรู้ว่าจะเจอใครตั้งแต่ชนะ Round ก่อนหน้า
- Opponent มีไพ่คว่ำเท่ากับจำนวน Plays ลบ 1 (ปกติ 3 ใบ) สุ่มจากไพ่ตั้งต้นของ Deck และไม่ใช้ไพ่ร่วมกับผู้เล่น
- หงาย 1 ใบหลังทุก Play หรือ Sacrifice ที่ยังไม่ชนะ Round การ Discard ไม่ทำให้หงาย
- ถึงเป้าเมื่อไรชนะทันทีก่อนหงายใบถัดไป และ Play สุดท้ายที่แพ้ไม่หงาย
- ผู้เล่นเห็นเงื่อนไข จำนวนที่เพิ่มต่อใบ และเป้าสูงสุดที่เป็นไปได้ตลอดเวลา
- ชนะได้เงินเพิ่ม $3 และ Contract Overkill ใช้เป้าที่เพิ่มแล้ว
- Challenge ไม่มี Opponent

โอกาสชนะทั้ง Run ของ Wanderer จากการจำลอง (Seed ชุดเดียวกัน บอทเก่งแบบละ 300 Run และบอทอ่อนแบบละ 3,000 Run) เป้าเริ่มต้นของ Round 3 และ 6 ลดลงเพื่อให้ความยากรวมใกล้เคียงเดิม

| ผู้เล่น                                                         | ก่อนมี Opponent | ปัจจุบัน |
| ------------------------------------------------------------ | ------------- | ----- |
| Easy บอทอ่อน                                                  | 50%           | 52%   |
| Normal บอทอ่อน                                                | 9%            | 9%    |
| Normal บอทเก่ง                                                | 88%           | 86%   |
| Hard บอทเก่ง                                                  | 47%           | 48%   |
| Hard บอทเก่ง ใช้ Royal Crown, Blood Chalice และ Loaded Dice | 65%           | 67%   |

ตัวเลขจากการจำลองในหัวข้ออื่นของเอกสารนี้วัดก่อนมี Opponent

## Class

เลือกตอนเริ่ม Run ใหม่ แต่ละ Profile จำ Class ของตัวเอง และเปลี่ยนแล้วมีผลกับ Run ถัดไป Challenge ไม่ใช้ Class

| Class     | ได้                                     | เสีย                      |
| --------- | -------------------------------------- | ------------------------ |
| Wanderer  | กติกาปกติ                                | -                        |
| Gambler   | เสนอ Contract 3 ใบ และได้คืนเพิ่มใบละ $5    | เงินจากการชนะ Round ลดลง $2 |
| Alchemist | Sacrifice แล้ววิวัฒนาการเพิ่ม 1 ใบ ทุกมือที่ใช้ได้ | Discard ลดลง 1 ครั้งต่อ Round |
| Strategist | ถือไพ่ 9 ใบ และ Discard เพิ่ม 1 ครั้งต่อ Round | Play ลดลง 1 ครั้งต่อ Round |
| Merchant  | เงินจากการชนะ Round เพิ่ม $6              | ไม่มีรางวัลให้เลือกหลังจบ Round |
| Trickster | Flush และ Straight ใช้ 4 ใบ              | ถือไพ่ 7 ใบ                 |

สามแบบหลังปลดล็อกด้วย Quest

โอกาสชนะทั้ง Run จากการจำลอง Gambler รับ Contract เสมอเมื่อมีเงินเหลือจากของที่อยากซื้อ

| ผู้เล่น                             | Wanderer | Gambler | Alchemist |
| --------------------------------- | -------- | ------- | --------- |
| Normal บอทเก่ง เลือกจังหวะ Sacrifice | 90%      | 86%     | 89%       |
| Normal บอทเก่ง Sacrifice ทุก Round  | 76%      | 74%     | 83%       |
| Normal บอทอ่อน Sacrifice ทุก Round  | 18%      | 8%      | 20%       |
| Easy บอทอ่อน Sacrifice ทุก Round    | 60%      | 41%     | 60%       |

บอทอ่อนใช้เงินซื้อของก่อนจนแทบไม่ได้รับ Contract จึงเห็นเฉพาะข้อเสียของ Gambler

Class ที่ปลดล็อกด้วย Quest ใช้วิธีจำลองเดียวกัน

| ผู้เล่น                             | Strategist | Merchant | Trickster |
| --------------------------------- | ---------- | -------- | --------- |
| Normal บอทเก่ง เลือกจังหวะ Sacrifice | 84%        | 83%      | 88%       |
| Normal บอทเก่ง Sacrifice ทุก Round  | 67%        | 73%      | 76%       |
| Normal บอทอ่อน Sacrifice ทุก Round  | 25%        | 17%      | 10%       |
| Easy บอทอ่อน Sacrifice ทุก Round    | 67%        | 61%      | 50%       |

## Quest

ความคืบหน้าสะสมข้าม Run และแยกตาม Profile แต่ละ Quest สำเร็จและจ่ายเหรียญครั้งเดียว นอกจากนี้ทุก Run ที่ชนะจ่าย 10 เหรียญ เหรียญใช้ซื้อ Relics

| Quest            | เป้าหมาย                             | เหรียญ | ปลดล็อก      |
| ---------------- | ----------------------------------- | ---- | ---------- |
| Time to Spare    | ชนะ 5 Round โดยเหลืออย่างน้อย 2 Plays | 20   | Strategist |
| Regular Customer | ซื้อของในร้าน 15 ชิ้น                    | 20   | Merchant   |
| Bend the Rules   | ผ่าน 1 Challenge                     | 20   | Trickster  |
| First Steps      | ชนะ 3 Round                         | 10   | -          |
| Champion         | ชนะ 1 Run                           | 30   | -          |
| Worth the Loss   | Sacrifice 10 ครั้ง                    | 15   | -          |
| A Deal Is a Deal | ทำ Contract สำเร็จ 5 ใบ              | 15   | -          |
| Strong Hands     | เล่น Straight ขึ้นไป 20 ครั้ง            | 15   | -          |
| One Big Moment   | ทำ 2,000 คะแนนในมือเดียว              | 20   | -          |
| Beyond the End   | ชนะ Round 9 ใน Endless              | 30   | -          |
| First Duel       | ชนะ Opponent 1 ครั้ง                  | 10   | -          |
| No One Left      | ชนะ Opponent ครบทั้ง 4 ตัว             | 30   | -          |
| At Peace         | ชนะ Past Self โดยเป้าไม่เพิ่มเลย        | 20   | -          |

### Main Quest

เนื้อเรื่อง 7 บท ผ่านได้ตามลำดับเท่านั้น ใช้สถิติเดียวกับ Quest จึงนับสิ่งที่เคยทำก่อนถึงบทนั้นด้วย ผ่านแล้วได้เหรียญและอ่านเนื้อเรื่องของบทได้ตลอด

| บท                | เป้าหมาย                  | เหรียญ |
| ---------------- | ------------------------ | ---- |
| 1. ตื่น            | ชนะ 1 Round              | 10   |
| 2. สิ่งที่ต้องเสีย     | Sacrifice 3 ครั้ง          | 10   |
| 3. คำสัญญา        | ทำ Contract สำเร็จ 2 ใบ   | 15   |
| 4. ซากเมือง       | ชนะ 1 Run                | 20   |
| 5. ชีวิตก่อน        | ผ่าน 2 Challenges ที่ต่างกัน | 25   |
| 6. เดิมพันสุดท้าย    | ชนะ 1 Run ใน Hard        | 50   |
| 7. เก้าอี้อีกตัว      | จบ Class Quest ทั้ง 12 ตอน | 50   |

บทที่ 4, 6 และ 7 ให้ Relic ด้วย ดูใน Relics

### Class Quest

แต่ละ Class มี 2 ตอน ต้องจบตอนแรกก่อน นับเฉพาะ Run ที่ใช้ Class นั้นและไม่นับ Challenge ตอนแรกคือชนะ 3 Round (10 เหรียญ) ตอนที่สองให้ 20 เหรียญ รวมแล้วพอซื้อ Relic ประจำ Class ข้อมูลอยู่ใน `src/content/class-stories.ts`

| Class      | เป้าหมายตอนที่สอง                           |
| ---------- | ---------------------------------------- |
| Wanderer   | ชนะ 1 Run                                |
| Gambler    | ทำ Contract สำเร็จ 5 ใบ                   |
| Alchemist  | วิวัฒนาการไพ่ 15 ใบ                        |
| Strategist | ชนะ 5 Round โดยเหลืออย่างน้อย 2 Plays      |
| Merchant   | ซื้อของในร้าน 20 ชิ้น                        |
| Trickster  | เล่น Straight, Flush หรือ Straight Flush 15 ครั้ง |

## Relics

ซื้อด้วยเหรียญครั้งเดียวและเป็นของ Profile ตลอดไป ใช้พร้อมกันได้ 3 ชิ้น มีผลกับ Run ถัดไป Challenge ไม่ใช้ Relics

| Relic           | ราคา | ผล                                                  |
| --------------- | ---- | --------------------------------------------------- |
| Royal Crown     | 20   | J, Q, K ที่ได้คะแนน +5 Chips                            |
| Old Key         | 20   | ร้านค้ามีของเพิ่ม 1 ชิ้น                                  |
| Merchant's Coin | 30   | เงินจากการชนะ Round เพิ่ม $2                          |
| Loaded Dice     | 30   | Contract ที่สำเร็จจ่ายเพิ่ม $3                          |
| Lost Hourglass  | 40   | Discard เพิ่ม 1 ครั้งต่อ Round                         |
| Cursed Mirror   | 40   | Multiplier +3 ทุกมือที่เล่น แต่ถือไพ่ลดลง 1 ใบ             |
| Blood Chalice   | 50   | Sacrifice เพิ่ม 1 ครั้งต่อ Round                       |
| Last Candle     | 50   | Multiplier ×1.5 ทุกมือที่เล่น แต่ Play ลดลง 1 ครั้งต่อ Round |
| Broken Compass  | 50   | Straight ข้าม Rank ได้ 1 ตำแหน่ง                       |
| Echo Crystal    | 40   | Multiplier ×1.5 เมื่อเล่นมือประเภทเดียวกับครั้งก่อนใน Round เดียวกัน |

การ Discard และ Sacrifice ไม่ทำให้ Echo Crystal ขาดช่วง และ Royal Straight Flush นับเป็นประเภทเดียวกับ Straight Flush

Relics ต่อไปนี้ใช้ได้กับ Class เดียว ราคาชิ้นละ 30 เหรียญ ซื้อได้เมื่อปลดล็อก Class แล้ว และใช้ช่องร่วมกับชิ้นอื่น

| Relic               | Class      | ผล                                                        |
| ------------------- | ---------- | --------------------------------------------------------- |
| Traveler's Map      | Wanderer   | รางวัลหลัง Round มีให้เลือกเพิ่ม 1 อย่าง                         |
| High Roller's Ring  | Gambler    | Contract ที่สำเร็จจ่าย 2 เท่า รวมโบนัสของ Loaded Dice            |
| Philosopher's Stone | Alchemist  | Sacrifice High Card ได้ และวิวัฒนาการ 1 ใบ                   |
| War Table           | Strategist | Play ที่เหลือจ่ายเพิ่มครั้งละ $2                                 |
| Golden Ledger       | Merchant   | เปลี่ยนสินค้าครั้งแรกในแต่ละร้านฟรี หลังจากนั้นแพงขึ้นครั้งละ $3      |
| Jester's Mask       | Trickster  | Multiplier +3 เมื่อเล่น Straight, Flush หรือ Straight Flush |

Relics ต่อไปนี้ซื้อไม่ได้ ได้จากการจบบทของเนื้อเรื่อง และใช้ช่องร่วมกับชิ้นอื่น

| Relic         | ได้จาก  | ผล                                    |
| ------------- | ------ | ------------------------------------- |
| Stopped Watch | บทที่ 4 | Opponent เพิ่มเป้าครึ่งเดียว (ปัดขึ้น)         |
| Slime's Hat   | บทที่ 6 | Hand Size เพิ่ม 1                       |
| Book of Names | บทที่ 7 | Sacrifice วิวัฒนาการเพิ่ม 1 ใบ ไม่เกิน 5 ใบ |

เมื่อเปลี่ยน Class ชิ้นที่ไม่ตรงจะหยุดทำงานและกลับมาเมื่อเปลี่ยนกลับ เว้นแต่ถูกชิ้นอื่นใช้ช่องแทนแล้ว

Relic แต่ละชิ้นเป็น Modifier ที่มีตั้งแต่เริ่ม Run จึงทำงานตามลำดับในแถว Modifier และเรียงใหม่ได้

โอกาสชนะ Normal ของ Wanderer จากการจำลอง บอทไม่เรียงลำดับ Modifier

| Relics                                          | บอทเก่ง เลือกจังหวะ Sacrifice | บอทอ่อน |
| ----------------------------------------------- | -------------------------- | ------ |
| ไม่มี                                             | 89%                        | 16%    |
| 1 ชิ้น                                            | 89% ถึง 96%                 | 6% ถึง 29% |
| Lost Hourglass, Merchant's Coin และ Royal Crown | 99%                        | 45%    |

ผลของ Relics ที่เพิ่มทีหลัง วัดหลังมี Opponent (บอทเก่ง แบบละ 200 Run เทียบใน Class เดียวกัน)

| Relic               | Normal ไม่ใช้ | Normal ใช้ | Hard ไม่ใช้ | Hard ใช้ |
| ------------------- | ----------- | --------- | --------- | ------- |
| Broken Compass      | 88%         | 96%       | 51%       | 54%     |
| Echo Crystal        | 88%         | 95%       | 51%       | 57%     |
| Last Candle (เทียบ)  | 88%         | 92%       | 51%       | 60%     |
| Traveler's Map      | 88%         | 87%       | 51%       | 50%     |
| High Roller's Ring  | 85%         | 88%       | 32%       | 37%     |
| Philosopher's Stone | 90%         | 88%       | 46%       | 51%     |
| War Table           | 84%         | 92%       | 51%         | 57%       |
| Golden Ledger       | 87%         | 92%       | 44%       | 54%     |
| Jester's Mask       | 87%         | 92%       | 44%         | 56%       |

Relics จากเนื้อเรื่อง วัดด้วย Wanderer แบบเดียวกัน (ไม่ใช้: Normal 88%, Hard 51%)

| Relic         | Normal | Hard |
| ------------- | ------ | ---- |
| Stopped Watch | 91%    | 54%  |
| Slime's Hat   | 94%    | 62%  |
| Book of Names | 95%    | 57%  |

ใช้ทั้งสามชิ้นใน Hard ชนะ 71% ส่วน Stopped Watch, Slime's Hat และ Echo Crystal ชนะ 78%

เมื่อใช้ครบ 3 ช่องใน Hard ชุดใหม่ที่แรงที่สุดที่ลองชนะ 71% (Wanderer) และ 73% (Trickster) ส่วน Royal Crown, Blood Chalice และ Loaded Dice ชนะ 66%

ความต่างไม่กี่จุดอาจเป็นความคลาดเคลื่อนของการจำลอง ถ้า High Roller's Ring เพิ่มเงินเดิมพันด้วย Gambler จะชนะน้อยลง (72% ใน Normal) จึงคงเงินเดิมพันเดิม

บอทอ่อน Sacrifice ทุกครั้งที่ทำได้ Blood Chalice จึงทำให้ชนะน้อยลง (6%) เมื่อใช้ครบ 3 ช่อง Normal ง่ายเกินไปสำหรับผู้เล่นเก่ง จึงมีระดับ Hard

## Card Lifecycle

```text
Deck --(Shuffle)--> Draw Pile --(Draw)--> Hand
Hand --(Play)-----> Played Pile
Hand --(Discard)--> Discard Pile
Hand --(Sacrifice)-> Played Pile (ไพ่ที่วิวัฒนาการอยู่ใน Hand ต่อ)
```

เมื่อเริ่ม Round ใหม่ ให้นำไพ่ทั้งหมดใน Deck ปัจจุบันกลับมาสับใหม่

## Round Rules

- แต่ละ Round มี Target Score
- Reset Plays และ Discards เมื่อเริ่ม Round ใหม่

ตรวจผลหลังทุก Play ตามลำดับนี้

1. ชนะเมื่อคะแนนสะสมมากกว่าหรือเท่ากับ Target Score รวมถึงกรณีที่เป็น Play สุดท้าย
2. แพ้เมื่อ Plays หมด
3. ถ้ายังไม่จบและ Round นี้มี Opponent ให้ Opponent หงายไพ่ 1 ใบ ซึ่งอาจเพิ่ม Target Score
4. จั่วไพ่และใช้ Effect ที่เกี่ยวข้องจนครบ แล้วแพ้หากไม่มีไพ่เหลือในมือ

หลัง Discard ให้จั่วไพ่และใช้ Effect ที่เกี่ยวข้องจนครบ แล้วแพ้หากไม่มีไพ่เหลือในมือ กรณีไพ่หมดไม่เกิดกับค่าเริ่มต้นที่ไม่มี Modifier เพราะใช้ไพ่ไม่เกิน 48 ใบต่อ Round แต่ต้องรองรับ Effect ที่จั่วไพ่เพิ่มและ Deck ที่เล็กลง

## Run Progression

ผู้เล่นเลือกระดับความยากเมื่อเริ่ม Run ใหม่ ระดับต่างกันเฉพาะ Target Score

| Round | Easy  | Normal | Hard  |
| ----- | ----- | ------ | ----- |
| 1     | 200   | 350    | 450   |
| 2     | 300   | 600    | 850   |
| 3     | 450   | 850    | 1,350 |
| 4     | 900   | 1,550  | 2,700 |
| 5     | 1,500 | 2,400  | 4,500 |
| 6     | 2,000 | 3,300  | 6,100 |

เป้าของ Round 3 และ 6 เป็นค่าเริ่มต้น เพราะ Opponent เพิ่มได้ระหว่าง Round

- ชนะครบ 6 Round = Run Victory แล้วจบ Run หรือเล่นต่อใน Endless ได้
- แพ้หนึ่ง Round = Game Over

เป้าของ Normal เพิ่มราว 1.2 เท่าเมื่อเพิ่ม Sacrifice ส่วน Easy คงเดิม ผลปัจจุบันอยู่ใน Sacrifice & Evolution

Hard ทำมาสำหรับ Profile ที่มี Relics ครบ 3 ช่อง และเปิดให้เล่นได้ตั้งแต่แรก โอกาสชนะของ Wanderer จากการจำลอง (บอทเก่งแบบละ 300 Run และบอทอ่อนแบบละ 1,500 Run)

| Relics                                          | บอทเก่ง เลือกจังหวะ Sacrifice | บอทอ่อน |
| ----------------------------------------------- | -------------------------- | ------ |
| ไม่มี                                             | 51%                        | 2%     |
| Lost Hourglass, Merchant's Coin และ Royal Crown | 75%                        | 9%     |
| Lost Hourglass, Cursed Mirror และ Last Candle   | 69%                        | 7%     |

เมื่อใช้ Relics ชุดแรก Class อื่นชนะ 55% ถึง 85% (แบบละ 200 Run): Gambler 55%, Merchant 59%, Strategist 68%, Trickster 72% และ Alchemist 85%

ตัวเลขด้านล่างวัดก่อนมี Sacrifice โดยใช้เป้าเดิมของ Normal: 300, 500, 800, 1,300, 2,000 และ 3,000 (บอทอ่อน 1,500 Run และบอทเก่ง 300 Run)

| ผู้เล่น  | Easy | Normal |
| ------ | ---- | ------ |
| บอทอ่อน | 44%  | 15%    |
| บอทเก่ง | 98%  | 85%    |

- **บอทอ่อน:** เห็นตัวเลือกไพ่เพียงประมาณ 7% ของที่เป็นไปได้ในแต่ละครั้ง และเลือกรางวัลกับซื้อของแบบสุ่ม
- **บอทเก่ง:** เห็นทุกตัวเลือก เลือก Level ของ Pair, Two Pair และ Three of a Kind ก่อน แล้วจึงเลือก Modifier และใช้เงินที่เหลือเปลี่ยนสินค้า

ก่อนมี Shop เป้าต่ำกว่านี้ และการเล่นจริงจบที่ Round 3 ใน Normal กับชนะทั้ง Run ใน Easy เป้าปัจจุบันตั้งให้บอทชนะใกล้เคียงเดิม เมื่อเล่นจริงกับ Shop แล้ว Easy ผ่านสบาย และ Normal มีทั้งแพ้และชนะ

เมื่อไม่มีไพ่พิเศษ บอทอ่อนชนะ 51% และ 17% ไพ่พิเศษจึงเปลี่ยนความยากเพียงเล็กน้อย ค่า Easy ของบอทเก่งวัดก่อนเพิ่ม Wild ยังไม่มีผลเล่นจริงกับไพ่พิเศษ

ตัวเลขในตารางเป็นของบอทที่ไม่ลบไพ่ บอทอ่อนที่ลบไพ่แบบสุ่มชนะ 39% และ 12% ส่วนบอทเก่งที่ลบไพ่ Rank ต่ำหรือ Suit อื่นหลังซื้อ Modifier และ Hand Level แล้ว ชนะใกล้เคียงกับบอทที่ไม่ลบ การลบไพ่จึงไม่ทำให้เกมง่ายขึ้น

### Endless

- เมื่อเล่นต่อ จะได้เงิน เลือกรางวัล และเข้า Shop ของ Round 6 ตามปกติ แล้วเล่นไปจนกว่าจะแพ้
- Target Score ของแต่ละ Round เป็น 1.5 เท่าของ Round ก่อนหน้า ปัดขึ้นเป็นหลักร้อย เช่น Normal Round 7 คือ 5,000 และ Round 8 คือ 7,500
- มี Opponent ทุก 3 Round (9, 12, 15, ...) สุ่มจากทั้ง 4 ตัว
- แพ้ใน Endless ไม่ลบ Run Victory ที่ได้ไปแล้ว
- เก็บจำนวน Round ที่ชนะมากที่สุดใน Run เดียว แยกตามระดับความยาก และนับ Run ที่ไม่ได้เล่น Endless ด้วย

จำนวน Round ที่บอทชนะจากการจำลองก่อนมี Sacrifice ทุก Run จบด้วยการแพ้

| ผู้เล่น            | ค่ากลาง | 10% บนสุด | มากที่สุด |
| ---------------- | ------ | -------- | ------- |
| บอทเก่ง ใน Normal | 12     | 14       | 17      |
| บอทอ่อน ใน Easy   | 5      | 13       | 16      |

### Challenges

Run 6 Round ที่มีกติกาพิเศษ ชนะแล้วจบทันทีโดยไม่มี Endless ข้อมูลอยู่ใน `src/content/challenges.ts`

| Challenge   | กติกา                                       | Target Score                  | บอทชนะ |
| ----------- | ------------------------------------------ | ----------------------------- | ----- |
| No Discards | ทิ้งไพ่ไม่ได้                                   | 100, 200, 450, 750, 1,300, 2,000 | 74% |
| Small Hand  | Hand Size 6                                | 200, 350, 550, 1,000, 1,650, 2,400 | 66% |
| No Shop     | ไม่ได้เงินและไม่มี Shop แต่ยังได้รางวัลหลัง Round | 250, 400, 650, 1,150, 1,950, 2,850 | 64% |
| Two Suits   | Deck มีเฉพาะ Spades และ Hearts อย่างละ 2 ชุด    | 550, 1,000, 1,650, 2,750, 4,400, 6,600 | 58% |

- โอกาสชนะเป็นของบอทเก่งที่เลือกจังหวะ Sacrifice และเน้น Pair แบบละ 400 Run บอทนี้ไม่เน้น Flush ค่าจริงของ Two Suits จึงน่าจะสูงกว่านี้
- บันทึกว่าผ่าน Challenge แล้วแยกจากสถิติของแต่ละระดับความยาก

## Randomization Rules

- ใช้ Seeded Random Number Generator
- ใช้ Seed สำหรับการ Shuffle และ Random Events
- Engine Version, Config, Seed และลำดับ Action เดียวกันต้องให้ผลลัพธ์เหมือนกัน
