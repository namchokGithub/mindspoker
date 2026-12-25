# Unique Mechanic

## Score or Sacrifice

เลือกระหว่างคะแนนปัจจุบันกับผลประโยชน์ในอนาคต เมื่อเล่น Poker Hand สำเร็จ ผู้เล่นสามารถเลือกได้ว่าจะนำ Hand นั้นไปใช้ทำอะไร

Decision ใหม่: จะใช้ Hand ที่ดีเพื่อชนะตอนนี้ หรือยอมเสียคะแนนเพื่อให้ตัวเองแข็งแกร่งขึ้นในอนาคต?

## Poker Contracts

ผู้เล่นกำหนดเงื่อนไขความเสี่ยงของตัวเอง ก่อนเริ่ม Round ผู้เล่นสามารถเลือกรับ Contract เพิ่มเติมเพื่อแลกกับรางวัล

เช่น The Perfectionist ชนะ Round โดยไม่ใช้ Discard Reward: +8 Gold

Decision ใหม่: ผู้เล่นเป็นคนเลือกข้อจำกัดและระดับความเสี่ยงเองตามความสามารถของ Build ปัจจุบัน

## Profile System

### Profile Requirements

Field	Description
Profile ID	Unique ID (UUID)
Name	ชื่อที่ผู้เล่นกำหนดเอง
Class	Class ที่ผู้เล่นเลือก
Created At	วันที่สร้าง Profile
Updated At	วันที่แก้ไขล่าสุด
Schema Version	รองรับ Data Migration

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

### Profile Management

- Create Profile
- Select Profile
- Rename Profile
- Change Class
- Delete Profile พร้อม Confirmation
- Remember Last Active Profile
- รองรับหลาย Profile ภายในเครื่องเดียวกัน

# Out of Scopes

เอกลักษณ์ของเกม: Class, Skill Tree, Passive, Relics, Card Evolution

ภาพและเสียง: ยังไม่มีเพลง, foil/holographic และเอฟเฟกต์ particle (PixiJS เป็น optional)
