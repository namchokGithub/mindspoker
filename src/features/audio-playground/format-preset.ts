import type { MusicTrackInfo } from '@/audio/music/music-types'
import { LAYER_DEFAULTS } from '@/audio/render-sound'
import type { SoundId } from '@/audio/sound-presets'
import type { LayerSettings, SoundLayer, SoundPreset } from '@/audio/sound-types'

const MAX_WIDTH = 100

export const roundValue = (value: number) => Number(value.toFixed(4))

function formatLayer(layer: SoundLayer): string {
  // The defaults come first, so equal layers have the same order and can be compared as text.
  const settings = Object.entries({ at: 0, ...LAYER_DEFAULTS, ...layer })
    .filter(([key, value]) => {
      if (key === 'frequency') return true
      return value !== (key === 'at' ? 0 : LAYER_DEFAULTS[key as keyof LayerSettings])
    })
    .map(([key, value]) => `${key}: ${roundValue(value)}`)

  const line = `      { ${settings.join(', ')} },`
  if (line.length <= MAX_WIDTH) return line
  return ['      {', ...settings.map((setting) => `        ${setting},`), '      },'].join('\n')
}

/** An entry for `sound-presets.ts`, without the settings that have their default value. */
export function formatPreset(id: SoundId, preset: SoundPreset): string {
  return [
    `  ${/^\w+$/.test(id) ? id : `'${id}'`}: {`,
    `    group: '${preset.group}',`,
    `    volume: ${roundValue(preset.volume)},`,
    `    pitchVariation: ${roundValue(preset.pitchVariation)},`,
    `    voices: ${preset.voices},`,
    `    space: ${roundValue(preset.space)},`,
    '    layers: [',
    ...preset.layers.map(formatLayer),
    '    ],',
    '  },',
  ].join('\n')
}

export const formatTrack = ({ id, tempo, parts }: MusicTrackInfo) =>
  [
    '  {',
    `    id: '${id}',`,
    `    tempo: ${roundValue(tempo)},`,
    '    parts: [',
    ...parts.map((part) => `      { id: '${part.id}', volume: ${roundValue(part.volume)} },`),
    '    ],',
    '  },',
  ].join('\n')
