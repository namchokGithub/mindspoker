
เริ่มจากขนาดของ Mini-game ใน Silver Palace ก่อน ไม่ต้องสร้างระบบใหญ่เท่า Balatro ตั้งแต่แรก แล้วค่อยเพิ่มเอกลักษณ์ของ MindsPoker ในภายหลัง

ใช้ Balatro เป็น Gameplay Reference แต่สร้างเอกลักษณ์ของตัวเอง

เช่น ระบบ Skill Tree, Passive Abilities, Relics, Card Evolution หรือระบบ Class ที่เปลี่ยนรูปแบบการเล่นในแต่ละ Run

---

# MindsPoker

- Genre: Single-player Poker Roguelike Deckbuilder
- Platform: Web Game รองรับ Desktop และ Mobile
- Gameplay Reference: Balatro + Silver Palace
- Visual Direction: Modern Fantasy, Elegant Card Design
- Core Experience: Strategic, Replayable, Satisfying
- Game Mechanics: Poker Hands, Score Multipliers, Special Cards, Buffs, Synergy
- Game Modes: Standard Run, Endless Run, Challenge Run

# Tech Stack

React + TypeScript เป็นหลัก และพิจารณา PixiJS เป็นตัวช่วย

| Category         | Technology               |
| ---------------- | ------------------------ |
| Framework        | React                    |
| Language         | TypeScript               |
| Build Tool       | Vite                     |
| Styling          | Tailwind CSS v4          |
| UI Components    | shadcn/ui                |
| Game Engine      | Custom TypeScript Engine |
| State Management | Zustand                  |
| Card Animation   | Motion                   |
| Advanced Effects | PixiJS (Optional)        |
| Audio            | Howler.js                |
| Drag & Drop      | dnd-kit (Optional)       |
| Local Database   | IndexedDB + Dexie.js     |
| Data Validation  | Zod                      |
| Routing          | React Router             |
| Icons            | Lucide                   |
| Testing          | Vitest                   |
| E2E Testing      | Playwright               |
| Package Manager  | pnpm                     |
| Deployment       | GitHub Pages (Demo)      |

# Game Architecture

สิ่งที่สำคัญที่สุดสำหรับ MindsPoker คือการแยก Game Engine ออกจาก UI ตั้งแต่ต้น

# Animation & Visual Effects

**Motion**

Card Fan Layout, Hover, Flip, Draw, Discard, Drag, Layout Transition

**PixiJS**

Particle Effects, Glowing Cards, Shader Effects, Score Explosion, Animated Background

**CSS + SVG**

Holographic Cards, Foil Effect, Gradient, Card Border, Background Effects

ไม่จำเป็นต้องติดตั้ง PixiJS ตั้งแต่วันแรก สามารถใช้ Motion + CSS ก่อน แล้วเพิ่ม PixiJS เป็น Effects Layer ภายหลังได้

# Game Engine Libraries

| Library               | หน้าที่                             | คำแนะนำ            |
| --------------------- | ------------------------------------------ | ------------------------- |
| `pokersolver`       | ตรวจสอบ Poker Hand                  | พิจารณาใช้      |
| `seedrandom`        | Seeded Random Generator                    | แนะนำ                |
| `xstate`            | State Machine                              | Optional                  |
| `howler`            | Sound Effect และ BGM                    | แนะนำ                |
| `decimal.js`        | คำนวณตัวเลขขนาดใหญ่     | พิจารณาใช้      |
| `break_eternity.js` | รองรับคะแนนขนาดมหาศาล | สำหรับ Endless Mode |

ที่เลือกใช้จริงคือ Howler ซึ่งจะเปลี่ยนเป็น ZzFX (เสียงเอฟเฟกต์) และ Tone.js (เพลง) หลังเลือกเสียงใน Audio Playground แล้ว ส่วนการตรวจ Poker Hand และ Seeded Random เขียนเองใน `src/engine`

ผมเอนเอียงไปทางเขียนเอง เพราะ MindsPoker อาจมี Wild Cards, ไพ่พิเศษ, การเปลี่ยน Suit หรือกติกาที่แตกต่างจาก Poker มาตรฐาน

# Backend & Storage

Local-first โดยยังไม่ต้องมี Backend

```plaintext
MindsPoker

Frontend
  React + TypeScript + Vite
  Tailwind CSS v4 + shadcn/ui

Game Engine
  Custom Pure TypeScript Engine

State Management
  Zustand

Animation & Effects
  Motion + CSS + SVG
  PixiJS (Optional)

Audio
  Howler.js

Persistence
  IndexedDB + Dexie.js

Testing
  Vitest + Playwright

Deployment
  GitHub Pages (Demo)

Future
  Tauri + PWA + Cloud Save
```
