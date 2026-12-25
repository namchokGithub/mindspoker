# Unique Mechanic

## Score or Sacrifice

เลือกระหว่างคะแนนปัจจุบันกับผลประโยชน์ในอนาคต เมื่อเล่น Poker Hand สำเร็จ ผู้เล่นสามารถเลือกได้ว่าจะนำ Hand นั้นไปใช้ทำอะไร

Decision ใหม่: จะใช้ Hand ที่ดีเพื่อชนะตอนนี้ หรือยอมเสียคะแนนเพื่อให้ตัวเองแข็งแกร่งขึ้นในอนาคต?

## Poker Contracts

ผู้เล่นกำหนดเงื่อนไขความเสี่ยงของตัวเอง ก่อนเริ่ม Round ผู้เล่นสามารถเลือกรับ Contract เพิ่มเติมเพื่อแลกกับรางวัล

เช่น The Perfectionist ชนะ Round โดยไม่ใช้ Discard Reward: +8 Gold

Decision ใหม่: ผู้เล่นเป็นคนเลือกข้อจำกัดและระดับความเสี่ยงเองตามความสามารถของ Build ปัจจุบัน

## Background Story

โลกแฟนตาซีที่ผู้เล่นได้เริ่มต้นชีวิตใหม่ในฐานะผู้เกิดใหม่ (Reincarnated) มีธรรมชาติ สิ่งมีชีวิตหลากหลาย ชุมชน เวทมนตร์ และซากอารยธรรมที่รอการค้นพบ

โลกมีพลังบางอย่างที่เชื่อมโยงธรรมชาติ เวทมนตร์ และวิญญาณเข้าด้วยกัน ผู้คนมีตำนานอธิบายการกำเนิดโลกและวัฏจักรชีวิตแตกต่างกันไปตามวัฒนธรรม

## Quest System

ระบบภารกิจที่ผูกกับ Profile เพื่อสร้างเป้าหมายในการเล่น ดำเนินเนื้อเรื่อง และปลดล็อก Content ใหม่

Quest Types

- Main Quest — ภารกิจเนื้อเรื่องหลัก
- Side Quest — ภารกิจเสริม
- Class Quest — ภารกิจเฉพาะ Class
- Challenge Quest — ภารกิจท้าทายความสามารถ

Quest Objectives

- ชนะ Round หรือ Run
- เล่น Poker Hand ตามเงื่อนไข
- ทำคะแนนตามเป้าหมาย
- เอาชนะ Opponent

Quest Rewards

- Relics
- Profile Currency
- Class Unlock
- Story & Content Unlock

Core Rules

- Quest Progress ผูกกับ Profile
- รองรับการสะสม Progress ข้าม Run
- Main Quest เชื่อมโยงกับ Story
- บันทึกข้อมูลแบบ Local-first
- ปิดระบบ Economy แล้วยังทำ Quest ได้ตามปกติ

## Profile System

### Profile Requirements

Field	Description
Profile ID	Unique ID (UUID)
Name	ชื่อที่ผู้เล่นกำหนดเอง
Class	Class ที่ผู้เล่นเลือก
Race.        Race ที่ผู้เล่นเลือก
Created At	วันที่สร้าง Profile
Updated At	วันที่แก้ไขล่าสุด
Schema Version	รองรับ Data Migration

### Races

ตัวอย่างเผ่าพันธุ์สำหรับพิจารณา ได้แก่ Human, Dwarf, Beastkin และสิ่งมีชีวิตที่เกี่ยวข้องกับพลังเวทหรือวิญญาณ

### Class System

ผมแนะนำให้ Class มีผลต่อ Playstyle มากกว่าการเพิ่ม Stat ตรง ๆ เพื่อให้การเลือก Class เป็นอีกหนึ่งการตัดสินใจที่สำคัญของผู้เล่น

#### The Wanderer

Balanced
ไม่มีโบนัสหรือข้อจำกัดพิเศษ เหมาะสำหรับผู้เล่นใหม่

#### The Gambler

Risk & Reward
เพิ่มผลตอบแทนจากการเล่นที่มีความเสี่ยง

#### The Strategist

Planning & Control
เน้นการจัดการไพ่และวางแผนล่วงหน้า

#### The Merchant

Economy
เน้นการบริหารเงินและทรัพยากร

#### The Alchemist

Card Evolution
เน้นการเปลี่ยนแปลงและพัฒนาไพ่

#### The Trickster

Rule Manipulation
เน้นการเปลี่ยนกฎและเงื่อนไขการเล่น

### Relics & Profile Economy

ระบบ Relics จะเป็นส่วนหนึ่งของ **Meta Progression** ที่ผูกกับ Profile โดยตรง ต่างจากการ์ดหรือ Modifier ที่ได้รับระหว่าง Run ซึ่งจะถูก Reset เมื่อจบเกม

ผู้เล่นสามารถสะสม Relics จากการเล่น Story, ทำ Quest และซื้อด้วยเงินของ Profile เพื่อนำไปสร้าง Playstyle ของตัวเอง

#### Relic Loadout

เริ่มต้นด้วย 3 Slots เพื่อให้ผู้เล่นต้องเลือก Build แทนที่จะสะสมแล้วเปิดใช้ทุกชิ้นพร้อมกัน

#### Relic Categories

| Category        | ความสามารถ                                       |
| --------------- | ---------------------------------------------------------- |
| Scoring         | ปรับ Chips และ Multiplier                           |
| Utility         | เพิ่มความสามารถในการจัดการไพ่ |
| Economy         | เพิ่มรายได้หรือลดค่าใช้จ่าย     |
| Rule Modifier   | เปลี่ยนกฎการเล่น                           |
| Combo           | เพิ่มความสามารถจากลำดับ Hand        |
| Class Exclusive | ใช้งานร่วมกับ Class เฉพาะ                |

#### ตัวอย่าง Relics

| Relic           | Effect                                                                             |
| --------------- | ---------------------------------------------------------------------------------- |
| Royal Crown     | ไพ่ J, Q, K ได้รับ +5 Chips                                               |
| Lost Hourglass  | เพิ่ม Discard 1 ครั้งต่อ Round                                        |
| Broken Compass  | สามารถข้าม Rank ใน Straight ได้หนึ่งตำแหน่ง             |
| Merchant's Coin | เพิ่มเงินเริ่มต้นภายใน Run                                   |
| Echo Crystal    | เล่น Hand ประเภทเดิมติดต่อกันแล้วได้รับโบนัส |
| Cursed Mirror   | เพิ่ม Multiplier แต่ลด Hand Size                                         |

### Profile Currency

มาจาก Main Quest Rewards, Run Completion, First Clear Rewards อื่น ๆ

### Profile Management

- Create Profile
- Select Profile
- Rename Profile
- Change Class
- Delete Profile พร้อม Confirmation
- Remember Last Active Profile
- รองรับหลาย Profile ภายในเครื่องเดียวกัน

## Card Evolution

**Concept:** ไพ่แต่ละใบสามารถเติบโตและวิวัฒนาการตามพฤติกรรมการเล่นของผู้เล่น ทำให้ไพ่ Rank และ Suit เดียวกันมีความสามารถแตกต่างกันได้

| Condition                                    | Evolution Effect                              |
| -------------------------------------------- | --------------------------------------------- |
| เล่นไพ่ใบเดิมบ่อยครั้ง | เพิ่ม Base Chips                         |
| ใช้ประกอบ Flush                     | เพิ่ม Suit Synergy                       |
| ใช้ประกอบ Straight                  | เพิ่มความยืดหยุ่นของ Rank |
| ถูก Discard บ่อยครั้ง            | ได้รับ Discard Effect                   |
| ถือไว้จนจบ Round                   | ได้รับ Held-in-hand Effect              |

Core Rules

- Evolution ผูกกับไพ่แต่ละใบ ไม่ใช่ Rank หรือ Suit
- ไพ่สามารถวิวัฒนาการได้หลายเส้นทาง
- ผู้เล่นเลือก Evolution Effect เมื่อผ่านเงื่อนไข
- Class และ Relics สามารถส่งเสริม Evolution ได้
- Evolution Reset เมื่อจบ Run

Unique Decision

เมื่อไพ่พร้อมวิวัฒนาการ ผู้เล่นต้องเลือกทิศทาง เช่น Ace of Spades สามารถเลือกได้ระหว่าง

| Evolution Path | Effect                                                              |
| -------------- | ------------------------------------------------------------------- |
| Power          | เพิ่ม Chips                                                    |
| Versatility    | สามารถเปลี่ยน Suit                                     |
| Sacrifice      | ได้รับโบนัสเมื่อ Discard                            |
| Resonance      | เพิ่มพลังเมื่อเล่นร่วมกับ Ace ใบอื่น |

**Recommendation:** ผมแนะนำให้ Evolution เป็นแบบ Branching Path ที่ผู้เล่นเลือกเอง มากกว่าการเพิ่ม Level และ Stat แบบเส้นตรง เพราะจะทำให้ไพ่แต่ละใบมีเอกลักษณ์และสร้าง Build ที่หลากหลายขึ้น

ส่วนการ Reset เมื่อจบ Run

# Out of Scopes

Opponent

เอกลักษณ์ของเกม: Skill Tree

ภาพและเสียง: ยังไม่มีเพลง, foil/holographic และเอฟเฟกต์ particle (PixiJS เป็น optional)
