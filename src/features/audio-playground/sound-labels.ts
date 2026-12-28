// A developer tool that players never see, so its texts are here and not in src/i18n.
import { soundPresets, type SoundId } from '@/audio/sound-presets'
import type { SoundGroup } from '@/audio/sound-types'
import { ARCANE_GRADIENTS } from '@/components/scene/arcane-gradients'
import type { PokerHandType } from '@/engine'
import type { Messages } from '@/i18n/en'

export const soundIds = Object.keys(soundPresets) as SoundId[]

export const soundGroups: { id: SoundGroup; label: string }[] = [
  { id: 'ui', label: 'UI' },
  { id: 'cards', label: 'ไพ่' },
  { id: 'score', label: 'คะแนน' },
  { id: 'effects', label: 'เอฟเฟกต์ไพ่และวิวัฒน์' },
  { id: 'tiers', label: 'Arcane Circle' },
  { id: 'results', label: 'รางวัล ร้านค้า ผลแพ้ชนะ' },
]

type TierId = `tier-${PokerHandType}`

const labels: Record<Exclude<SoundId, TierId>, string> = {
  'ui-tap': 'กดปุ่มทั่วไป',
  'ui-toggle': 'เปิดหรือปิดสวิตช์',
  'ui-open': 'เปิดหน้าต่างหรือเมนู',
  'ui-close': 'ปิดหน้าต่างหรือเมนู',
  'ui-error': 'กดสิ่งที่ยังทำไม่ได้',
  'card-select': 'เลือกไพ่',
  'card-deselect': 'ยกเลิกการเลือกไพ่',
  'card-deal': 'แจกหรือจั่วไพ่หนึ่งใบ',
  'card-flip': 'พลิกไพ่',
  'card-play': 'เล่นไพ่ที่เลือก',
  'card-discard': 'ทิ้งไพ่',
  'deck-shuffle': 'สับสำรับ',
  'score-chips': 'ได้ชิปเพิ่มในแต่ละขั้น',
  'score-multiplier': 'ได้ตัวคูณเพิ่ม',
  'score-total': 'คะแนนของมือบินไปรวม',
  'score-target': 'คะแนนรวมถึงเป้าหมาย',
  'effect-bonus': 'ไพ่ Bonus แสดงผล',
  'effect-power': 'ไพ่ Power แสดงผล',
  'effect-crystal': 'ไพ่ Crystal แสดงผล',
  'effect-echo': 'ไพ่ Echo แสดงผล',
  'effect-wild': 'ไพ่ Wild แสดงผล',
  'effect-modifier': 'Modifier แสดงผล',
  'evolve-cast': 'ร่ายเวทวิวัฒน์ไพ่',
  'evolve-power': 'วิวัฒน์แบบ Power',
  'evolve-resonance': 'วิวัฒน์แบบ Resonance',
  'evolve-vigil': 'วิวัฒน์แบบ Vigil',
  'evolve-tribute': 'วิวัฒน์แบบ Tribute',
  'reward-choose': 'เลือกรางวัลหลังจบรอบ',
  coins: 'ได้รับเงิน',
  'shop-open': 'เข้าร้านค้า',
  'shop-buy': 'ซื้อของในร้านค้า',
  'shop-reroll': 'สุ่มสินค้าใหม่',
  'shop-remove': 'นำไพ่ออกจากสำรับ',
  'contract-accept': 'รับสัญญา',
  'opponent-raise': 'คู่ต่อสู้เพิ่มเป้าหมาย',
  'quest-complete': 'ทำเควสต์สำเร็จ',
  'round-won': 'ชนะรอบ',
  'run-won': 'ชนะทั้งเกม',
  'run-lost': 'แพ้',
}

const isTier = (id: SoundId): id is TierId => id.startsWith('tier-')
const getHandType = (id: TierId) => id.slice('tier-'.length) as PokerHandType

/** Every kind of poker hand, from the lowest to the highest. */
export const tierIds = (Object.keys(ARCANE_GRADIENTS) as PokerHandType[]).map(
  (handType): TierId => `tier-${handType}`,
)

export const getSoundLabel = (id: SoundId, t: Messages) =>
  isTier(id) ? t.handNames[getHandType(id)] : labels[id]

/** The rank of a poker hand and the colors of its magic. Null for other sounds. */
export const getTier = (id: SoundId) =>
  isTier(id) ? { rank: tierIds.indexOf(id) + 1, colors: ARCANE_GRADIENTS[getHandType(id)] } : null
