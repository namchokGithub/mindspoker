import type { LayerSettings } from '@/audio/sound-types'

/** The index is the value of `shape`. */
export const shapeNames = ['sine', 'triangle', 'saw', 'tan', 'noise', 'square']

export interface LayerControl {
  key: 'at' | Exclude<keyof LayerSettings, 'frequency' | 'shape' | 'filter'>
  label: string
  min: number
  max: number
  step: number
  unit?: string
}

export const mainControls: LayerControl[] = [
  { key: 'volume', label: 'ความดัง', min: 0, max: 1, step: 0.005 },
  { key: 'at', label: 'เริ่มหลังจาก', min: 0, max: 3, step: 0.01, unit: 's' },
  { key: 'attack', label: 'ค่อยๆ ดังขึ้น', min: 0, max: 1, step: 0.001, unit: 's' },
  { key: 'decay', label: 'ลดลงช่วงแรก', min: 0, max: 2, step: 0.005, unit: 's' },
  { key: 'sustainVolume', label: 'ความดังช่วงค้าง', min: 0, max: 1, step: 0.01 },
  { key: 'sustain', label: 'ค้างเสียง', min: 0, max: 2, step: 0.005, unit: 's' },
  { key: 'release', label: 'จางหาย', min: 0, max: 3, step: 0.005, unit: 's' },
]

export const moreControls: LayerControl[] = [
  { key: 'shapeCurve', label: 'ความโค้งของคลื่น', min: 0, max: 3, step: 0.05 },
  { key: 'noise', label: 'ความซ่า', min: 0, max: 5, step: 0.05 },
  { key: 'slide', label: 'ไถลเสียง', min: -50, max: 50, step: 0.5 },
  { key: 'deltaSlide', label: 'เร่งการไถล', min: -50, max: 50, step: 0.5 },
  { key: 'pitchJump', label: 'กระโดดเสียง', min: -2000, max: 2000, step: 5, unit: 'Hz' },
  { key: 'pitchJumpTime', label: 'กระโดดเมื่อ', min: 0, max: 1, step: 0.005, unit: 's' },
  { key: 'repeatTime', label: 'วนซ้ำทุก', min: 0, max: 1, step: 0.005, unit: 's' },
  { key: 'tremolo', label: 'เสียงสั่น', min: 0, max: 1, step: 0.01 },
  { key: 'modulation', label: 'มอดูเลชัน', min: 0, max: 200, step: 1, unit: 'Hz' },
  { key: 'bitCrush', label: 'ลดความละเอียด', min: 0, max: 1, step: 0.01 },
  { key: 'delay', label: 'เสียงสะท้อนสั้น', min: 0, max: 1, step: 0.005, unit: 's' },
]
