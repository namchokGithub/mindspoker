import type { SoundId } from '@/audio/sound-presets'
import { FLIGHT_DURATION, FLIGHT_INTERVAL, LAUNCH_DELAY } from '@/components/cards/card-flight'
import { DELIVERY_ARRIVAL, EVOLUTION_PEAK } from '@/components/scene/card-effects-layer'
import { soundIds, tierIds } from '@/features/audio-playground/sound-labels'

export interface SequenceStep {
  id: SoundId
  /** In seconds after the start. */
  at: number
  pitch?: number
}

export interface Sequence {
  id: string
  label: string
  description: string
  /** Gets the length of a sound in seconds. */
  createSteps: (getDuration: (id: SoundId) => number) => SequenceStep[]
}

/** Playback rates that stay in the pentatonic scale of the presets. */
const SCALE = [0, 2, 4, 7, 9].map((semitones) => 2 ** (semitones / 12))
/** The time of one scoring step in the game. */
const SCORE_STEP = 0.32

const repeat = (id: SoundId, count: number, interval: number, start = 0): SequenceStep[] =>
  Array.from({ length: count }, (_, index) => ({ id, at: start + index * interval }))

const shift = (steps: SequenceStep[], start: number): SequenceStep[] =>
  steps.map((step) => ({ ...step, at: step.at + start }))

const deal = (count: number): SequenceStep[] => [
  ...repeat('card-deal', count, FLIGHT_INTERVAL),
  // The cards turn in the middle of their flight.
  ...repeat('card-flip', count, FLIGHT_INTERVAL, FLIGHT_DURATION / 3),
]

const selectAndPlay: SequenceStep[] = [
  ...repeat('card-select', 5, 0.28),
  { id: 'card-play', at: 1.9 + LAUNCH_DELAY },
]

const discardAndDraw: SequenceStep[] = [
  ...repeat('card-select', 3, 0.28),
  { id: 'card-discard', at: 1.3 },
  ...shift(deal(3), 2.1),
]

const count: SequenceStep[] = [
  ...SCALE.map((pitch, index): SequenceStep => ({
    id: 'score-chips',
    at: index * SCORE_STEP,
    pitch,
  })),
  { id: 'score-multiplier', at: SCORE_STEP * 5 },
  { id: 'score-multiplier', at: SCORE_STEP * 6, pitch: SCALE[1] },
  { id: 'score-total', at: SCORE_STEP * 7 + DELIVERY_ARRIVAL },
]
const COUNT_END = SCORE_STEP * 7 + DELIVERY_ARRIVAL

export const roundSequence: Sequence = {
  id: 'round',
  label: 'หนึ่งตาเต็ม',
  description: 'แจกไพ่ เลือก เล่น ได้ Full House แล้วนับคะแนนจนถึงเป้าหมาย',
  createSteps: () => [
    { id: 'deck-shuffle', at: 0 },
    ...shift(deal(8), 0.9),
    ...shift(selectAndPlay, 2.6),
    { id: 'tier-fullHouse', at: 5.1 },
    ...shift(count, 5.4),
    { id: 'score-target', at: 5.4 + COUNT_END + 0.45 },
  ],
}

export const sequences: Sequence[] = [
  {
    id: 'deal',
    label: 'แจกไพ่ 8 ใบ',
    description: 'สับสำรับ แล้วไพ่ออกจากกองทีละใบและพลิกกลางทาง',
    createSteps: () => [{ id: 'deck-shuffle', at: 0 }, ...shift(deal(8), 0.9)],
  },
  {
    id: 'play',
    label: 'เลือก 5 ใบแล้วเล่น',
    description: 'แตะไพ่ทีละใบ แล้วกดเล่นไพ่',
    createSteps: () => selectAndPlay,
  },
  {
    id: 'discard',
    label: 'ทิ้งแล้วจั่ว',
    description: 'เลือก 3 ใบ ทิ้ง แล้วจั่วใหม่ 3 ใบ',
    createSteps: () => discardAndDraw,
  },
  {
    id: 'score',
    label: 'นับคะแนน',
    description: 'ชิป 5 ครั้งไล่เสียงสูงขึ้น ตัวคูณ 2 ครั้ง คะแนนรวม แล้วถึงเป้าหมาย',
    createSteps: () => [...count, { id: 'score-target', at: COUNT_END + 0.45 }],
  },
  {
    id: 'evolve',
    label: 'วิวัฒน์ไพ่',
    description: 'ร่ายเวท ไพ่เปลี่ยน แล้วฟังผลทั้ง 4 แบบต่อกัน',
    createSteps: () => {
      const start = FLIGHT_DURATION + FLIGHT_INTERVAL * 4
      const changed = start + EVOLUTION_PEAK + 0.7
      return [
        { id: 'card-play', at: 0 },
        { id: 'evolve-cast', at: start },
        { id: 'evolve-power', at: changed },
        { id: 'evolve-resonance', at: changed + 1.1 },
        { id: 'evolve-vigil', at: changed + 2.2 },
        { id: 'evolve-tribute', at: changed + 3.3 },
      ]
    },
  },
  {
    id: 'tiers',
    label: 'Arcane Circle ทั้ง 10',
    description: 'จาก High Card ถึง Royal Straight Flush แต่ละเสียงรอเสียงก่อนหน้าจบ',
    createSteps: (getDuration) => {
      let at = 0
      return tierIds.map((id) => {
        const step = { id, at }
        at += getDuration(id) + 0.25
        return step
      })
    },
  },
  {
    id: 'shop',
    label: 'แวะร้านค้า',
    description: 'เข้าร้าน ซื้อของ สุ่มใหม่ เงินไม่พอ นำไพ่ออก แล้วออกจากร้าน',
    createSteps: () => [
      { id: 'shop-open', at: 0 },
      { id: 'ui-tap', at: 1.3 },
      { id: 'shop-buy', at: 1.7 },
      { id: 'shop-reroll', at: 3 },
      { id: 'ui-error', at: 4.2 },
      { id: 'shop-remove', at: 5.1 },
      { id: 'ui-close', at: 6.4 },
    ],
  },
  {
    id: 'round-won',
    label: 'ชนะรอบ',
    description: 'คะแนนถึงเป้าหมาย ชนะ ได้เงิน แล้วเลือกรางวัล',
    createSteps: (getDuration) => {
      const end = 1.2 + getDuration('round-won')
      return [
        { id: 'score-total', at: 0 },
        { id: 'score-target', at: 0.45 },
        { id: 'round-won', at: 1.2 },
        { id: 'coins', at: end },
        { id: 'reward-choose', at: end + 1 },
      ]
    },
  },
  {
    id: 'run-won',
    label: 'ชนะทั้งเกม',
    description: 'คะแนนถึงเป้าหมายของรอบสุดท้าย ฉลอง แล้วเควสต์สำเร็จ',
    createSteps: (getDuration) => [
      { id: 'score-total', at: 0 },
      { id: 'score-target', at: 0.45 },
      { id: 'run-won', at: 1.2 },
      { id: 'quest-complete', at: 1.2 + getDuration('run-won') },
    ],
  },
  {
    id: 'run-lost',
    label: 'แพ้',
    description: 'คะแนนมือสุดท้ายไม่ถึงเป้าหมาย',
    createSteps: () => [
      { id: 'score-total', at: 0 },
      { id: 'run-lost', at: 1.1 },
    ],
  },
  roundSequence,
  {
    id: 'stress',
    label: 'ทดสอบแตะรัว',
    description: 'แตะไพ่รัว 60 ครั้ง แล้วเล่นทุกเสียงแทบพร้อมกัน ดูว่าจำนวนเสียงไม่เกินเพดาน',
    createSteps: () => [
      ...repeat('card-select', 60, 0.03),
      // Not in the order of the list, so long and short sounds mix.
      ...soundIds.map((_, index): SequenceStep => ({
        id: soundIds[(index * 20) % soundIds.length],
        at: 2.2 + index * 0.025,
      })),
    ],
  },
]
