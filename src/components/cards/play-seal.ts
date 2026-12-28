import { SEALS, type SealId, type SealPlay, type SealShape } from '@/components/cards/card-seals'
import {
  GEM_CORNERS,
  getRaysPath,
  getStarPath,
  getSwirlPath,
  SHIELD_PATH,
  SHIELD_SHINE_PATH,
} from '@/components/cards/card-shapes'

/** In milliseconds. The longest animation of a seal is a little shorter. */
const AWAY_DURATION = 900

/** The empty groups of a card: behind its seal, inside the rim, above it, and over the whole card. */
type Layer = 'behind' | 'under' | 'above' | 'card'

interface Stage {
  /** The whole seal, and the picture inside its rim. */
  face: SVGElement
  glyph: SVGElement
  /** Adds a shape, which only its animation makes visible. */
  add(layer: Layer, shape: SVGElement): SVGElement
  animate(part: Element, keyframes: Keyframe[], options: KeyframeAnimationOptions): void
}

const SNAP = 'cubic-bezier(0.2, 0.8, 0.3, 1)'

// Shapes

function createShape(
  tag: string,
  attributes: Record<string, string | number>,
  ...children: SVGElement[]
): SVGElement {
  const shape = document.createElementNS('http://www.w3.org/2000/svg', tag) as SVGElement
  for (const [name, value] of Object.entries(attributes)) shape.setAttribute(name, String(value))
  shape.append(...children)
  return shape
}

const createGroup = (...children: SVGElement[]) => createShape('g', {}, ...children)

const createPath = (d: string, attributes: Record<string, string | number>) =>
  createShape('path', { d, ...attributes })

const createCircle = (r: number, attributes: Record<string, string | number>) =>
  createShape('circle', { r, ...attributes })

function createCoin(): SVGElement {
  const sign = createShape('text', {
    y: 10.5,
    'text-anchor': 'middle',
    'font-size': 29,
    'font-weight': 900,
    fill: '#6b4413',
    class: 'font-heading',
  })
  sign.textContent = '$'
  return createGroup(
    createCircle(26.6, { fill: 'url(#card-coin)', stroke: '#7a531d', 'stroke-width': 2.8 }),
    createCircle(19, { fill: 'none', stroke: '#a8722a', 'stroke-width': 2.2 }),
    sign,
  )
}

// Keyframes

const popTo = (scale: number): Keyframe[] => [
  { transform: 'scale(1)', easing: 'ease-out' },
  { transform: `scale(${scale})`, offset: 0.3, easing: 'ease-in-out' },
  { transform: 'scale(1)' },
]

/** A ring that starts at the rim of a round seal. */
function sendRing({ add, animate }: Stage, color: string, scale: number, delay: number) {
  const ring = createCircle(49, { fill: 'none', stroke: color, 'stroke-width': 5.5 })
  animate(
    add('above', ring),
    [
      { opacity: 0, transform: 'scale(1)' },
      { opacity: 0.95, transform: 'scale(1.05)', offset: 0.15 },
      { opacity: 0, transform: `scale(${scale})` },
    ],
    { duration: 420, delay },
  )
}

/** All evolutions do this: the seal is pressed, its facets light up in turn, and dust rises. */
function awaken({ face, add, animate }: Stage) {
  animate(
    add('behind', createCircle(96, { fill: 'url(#card-halo)' })),
    [
      { opacity: 0, transform: 'scale(0.5)' },
      { opacity: 1, transform: 'scale(1)', offset: 0.35 },
      { opacity: 0, transform: 'scale(1.12)' },
    ],
    { duration: 640, delay: 50 },
  )
  animate(
    face,
    [
      { transform: 'scale(1)', easing: 'ease-out' },
      { transform: 'scale(0.88)', offset: 0.14, easing: SNAP },
      { transform: 'scale(1.16)', offset: 0.42 },
      { transform: 'scale(1)' },
    ],
    { duration: 560, easing: 'linear' },
  )
  GEM_CORNERS.forEach(([x, y], index) => {
    const [nextX, nextY] = GEM_CORNERS[(index + 1) % GEM_CORNERS.length]
    const facet = createPath(`M0 0L${x} ${y}L${nextX} ${nextY}Z`, {
      fill: index % 2 ? '#ffdf9a' : '#d6a2ff',
    })
    animate(add('under', facet), [{ opacity: 0 }, { opacity: 0.95, offset: 0.3 }, { opacity: 0 }], {
      duration: 360,
      delay: 30 + index * 24,
    })
  })

  const dustCount = 10
  for (let index = 0; index < dustCount; index++) {
    // Up and to the right, where the card is.
    const angle = -Math.PI * (0.03 + (0.6 * index) / (dustCount - 1))
    const distance = 84 + (index % 3) * 26
    const x = Math.cos(angle) * distance
    const y = Math.sin(angle) * distance - 14
    const isShard = index % 2 === 1
    const speck = isShard
      ? createPath('M0-12L8 5L-8 7Z', { fill: '#b877f7', stroke: '#ecd4ff', 'stroke-width': 0.9 })
      : createPath(getStarPath(0, 0, 10, 13, 0.18), {
          fill: '#f0b94e',
          stroke: '#8a5a1c',
          'stroke-width': 0.9,
        })
    animate(
      add('above', speck),
      [
        { opacity: 0, transform: `translate(${x * 0.5}px, ${y * 0.5}px) scale(0.5)` },
        { opacity: 1, offset: 0.25 },
        {
          opacity: 0,
          transform: `translate(${x * 1.2}px, ${y * 1.25}px) rotate(${isShard ? 160 : 40}deg) scale(0.7)`,
        },
      ],
      { duration: 420, delay: 240 + (index % 4) * 30 },
    )
  }
}

const plays: Record<SealPlay, (stage: Stage) => void> = {
  scalePulse(stage) {
    stage.animate(
      stage.face,
      [
        { transform: 'scale(1)' },
        { transform: 'scale(0.9)', offset: 0.15 },
        { transform: 'scale(1.36)', offset: 0.5 },
        { transform: 'scale(1)' },
      ],
      { duration: 480, easing: 'linear' },
    )
    sendRing(stage, '#f0c777', 1.75, 160)
  },

  energyFlash({ face, add, animate }) {
    animate(face, popTo(1.16), { duration: 420, easing: 'linear' })
    animate(
      add('above', createCircle(40, { fill: '#fff3d6' })),
      [
        { opacity: 0 },
        { opacity: 0.95, offset: 0.12 },
        { opacity: 0.2, offset: 0.3 },
        { opacity: 0.7, offset: 0.42 },
        { opacity: 0 },
      ],
      { duration: 420 },
    )
    const sparks = Array.from({ length: 8 }, (_, index) => {
      const tip = index % 2 ? 84 : 102
      return createPath(`M56 4L${tip} 0L56-4Z`, { transform: `rotate(${index * 45 + 11})` })
    })
    const burst = createShape(
      'g',
      { fill: '#ffb27a', stroke: '#c4304f', 'stroke-width': 2 },
      ...sparks,
    )
    animate(
      add('above', burst),
      [
        { opacity: 0, transform: 'scale(0.6)' },
        { opacity: 1, transform: 'scale(1)', offset: 0.35 },
        { opacity: 0, transform: 'scale(1.25)' },
      ],
      { duration: 460 },
    )
  },

  gemSparkle({ face, add, animate }) {
    animate(face, popTo(1.08), { duration: 500, easing: 'linear' })
    const places = [
      [-30, -42, 20],
      [38, -36, 26],
      [48, 18, 16],
      [4, -62, 15],
      [-10, 8, 18],
      [70, -14, 13],
    ]
    places.forEach(([x, y, size], index) => {
      const sparkle = createPath(getStarPath(x, y, size, size, 0.12), {
        fill: '#f2ffff',
        stroke: '#3f8f9f',
        'stroke-width': 1.6,
      })
      animate(
        add('above', sparkle),
        [
          { opacity: 0, transform: 'scale(0) rotate(-30deg)' },
          { opacity: 1, transform: 'scale(1) rotate(0deg)', offset: 0.45 },
          { opacity: 0, transform: 'scale(0.2) rotate(30deg)' },
        ],
        { duration: 380, delay: index * 70 },
      )
    })
  },

  doublePulse(stage) {
    stage.animate(
      stage.face,
      [
        { transform: 'scale(1)' },
        { transform: 'scale(1.24)', offset: 0.18 },
        { transform: 'scale(1)', offset: 0.44 },
        { transform: 'scale(1.24)', offset: 0.64 },
        { transform: 'scale(1)' },
      ],
      { duration: 640, easing: 'linear' },
    )
    sendRing(stage, '#a987e0', 1.9, 90)
    sendRing(stage, '#a987e0', 1.9, 380)
  },

  /** A band of colors crosses the card. */
  gradientShimmer({ face, add, animate }) {
    animate(face, popTo(1.12), { duration: 640, easing: 'linear' })
    const band = createGroup(
      createShape('rect', {
        x: -190,
        y: -60,
        width: 150,
        height: 470,
        fill: 'url(#card-shimmer)',
        transform: 'rotate(14 125 175)',
      }),
    )
    const card = add('card', createShape('g', { 'clip-path': 'url(#card-outline)' }, band))
    animate(
      card,
      [{ opacity: 0 }, { opacity: 1, offset: 0.2 }, { opacity: 1, offset: 0.8 }, { opacity: 0 }],
      { duration: 680 },
    )
    animate(band, [{ transform: 'translateX(0)' }, { transform: 'translateX(470px)' }], {
      duration: 680,
      easing: 'ease-in-out',
    })
  },

  /** The crown rises to the middle of the card, in front of golden and violet rays. */
  crownRise({ glyph, add, animate }) {
    const rise = (part: number, scale: number) =>
      `translate(${72 * part}px, ${-104 * part}px) scale(${scale})`
    const rays = createGroup(
      createCircle(104, { fill: 'url(#card-halo)' }),
      createPath(getRaysPath(12, 112, 9, 0.5), { fill: '#8f47d6' }),
      createPath(getRaysPath(12, 98, 8), { fill: '#e9b24c' }),
      createCircle(50, { fill: '#4a1f78', stroke: '#ffe3a0', 'stroke-width': 4 }),
    )
    animate(
      add('behind', rays),
      [
        { opacity: 0, transform: `${rise(0.15, 0.15)} rotate(0deg)`, easing: SNAP },
        { opacity: 1, transform: `${rise(1, 1)} rotate(0deg)`, offset: 0.38 },
        { opacity: 1, transform: `${rise(1, 1.04)} rotate(8deg)`, offset: 0.62 },
        { opacity: 0, transform: `${rise(1, 1.25)} rotate(16deg)` },
      ],
      { duration: 640, delay: 60, easing: 'linear' },
    )
    animate(
      glyph,
      [
        { transform: rise(0, 1), easing: SNAP },
        { transform: rise(1, 1.75), offset: 0.36 },
        { transform: rise(1.03, 1.8), offset: 0.64, easing: 'ease-in' },
        { transform: rise(0, 1) },
      ],
      { duration: 660, delay: 60, easing: 'linear' },
    )
  },

  /** Two streams turn out of the crystal. `playBeam` sends the light to the other card. */
  twinFlow({ glyph, add, animate }) {
    animate(glyph, popTo(1.22), { duration: 480 })
    const gold = getSwirlPath({ reach: [34, 76], turn: [190, 338], width: 20, tip: 34 })
    const violet = getSwirlPath({ reach: [28, 62], turn: [214, 344], width: 11, tip: 24 })
    const streams = [0, 180].map((degrees) =>
      createShape(
        'g',
        { transform: `rotate(${degrees})` },
        createPath(gold, { fill: '#f3c25c', stroke: '#8a5a1c' }),
        createPath(violet, { fill: '#a65df0' }),
      ),
    )
    animate(
      add('above', createGroup(...streams)),
      [
        { opacity: 0, transform: 'scale(0.45) rotate(-150deg)' },
        { opacity: 1, transform: 'scale(1) rotate(0deg)', offset: 0.45 },
        { opacity: 0, transform: 'scale(1.5) rotate(110deg)' },
      ],
      { duration: 600, delay: 60, easing: 'linear' },
    )
    animate(
      add('above', createPath('M0-40L15-10L11 12L0 30L-11 12L-15-10Z', { fill: '#fff6dc' })),
      [{ opacity: 0 }, { opacity: 0.95, offset: 0.3 }, { opacity: 0 }],
      { duration: 340, delay: 80 },
    )
  },

  /** The eye blinks and opens wide, and a shield of light covers the card. */
  watchfulShield({ glyph, add, animate }) {
    animate(
      glyph.querySelector('[data-seal-part="eye"]')!,
      [
        { transform: 'scale(1)' },
        { transform: 'scale(1, 0.06)', offset: 0.16 },
        {
          transform: 'scale(1, 0.06)',
          offset: 0.3,
          easing: 'cubic-bezier(0.2, 0.9, 0.3, 1.3)',
        },
        { transform: 'scale(1.16, 1.3)', offset: 0.52 },
        { transform: 'scale(1.16, 1.3)', offset: 0.75 },
        { transform: 'scale(1)' },
      ],
      { duration: 620, easing: 'linear' },
    )
    const shield = createGroup(
      createPath(SHIELD_PATH, { fill: 'url(#card-ward)', stroke: '#ffe3a0', 'stroke-width': 9 }),
      createPath(SHIELD_SHINE_PATH, { fill: '#fff4d2', opacity: 0.22 }),
    )
    animate(
      add('card', shield),
      [
        { opacity: 0, transform: 'translate(-76px, 118px) scale(0.15)', easing: SNAP },
        { opacity: 0.95, transform: 'translate(0, 0) scale(1)', offset: 0.38 },
        { opacity: 0.8, transform: 'translate(0, 0) scale(1)', offset: 0.62 },
        { opacity: 0, transform: 'translate(0, 0) scale(1.07)' },
      ],
      { duration: 640, delay: 120, easing: 'linear' },
    )
  },

  /** Three coins jump out of the cup. */
  royalCoins({ glyph, add, animate }) {
    animate(
      glyph,
      [
        { transform: 'rotate(0deg) scale(1)' },
        { transform: 'rotate(-13deg) scale(1.12)', offset: 0.2 },
        { transform: 'rotate(11deg) scale(1.12)', offset: 0.5 },
        { transform: 'rotate(0deg) scale(1)' },
      ],
      { duration: 480, easing: 'ease-in-out' },
    )
    const jumps = [
      { x: -5, top: -120 },
      { x: 65, top: -168 },
      { x: 140, top: -118 },
    ]
    jumps.forEach(({ x, top }, index) => {
      const options = { duration: 600, delay: 80 + index * 65, easing: 'linear' }
      const coin = createCoin()
      coin.style.transformBox = 'fill-box'
      coin.style.transformOrigin = 'center'
      animate(
        add('above', createGroup(coin)),
        [
          { opacity: 0, transform: 'translateX(0)' },
          { opacity: 1, offset: 0.08 },
          { opacity: 1, offset: 0.78 },
          { opacity: 0, transform: `translateX(${x}px)` },
        ],
        options,
      )
      // It turns on its way up, so it is narrow at first.
      animate(
        coin,
        [
          {
            transform: 'translateY(-14px) scale(0.4, 0.4)',
            easing: 'cubic-bezier(0.2, 0.7, 0.4, 1)',
          },
          { transform: `translateY(${top}px) scale(0.25, 1.1)`, offset: 0.3 },
          {
            transform: `translateY(${top - 4}px) scale(1.1, 1.1)`,
            offset: 0.5,
            easing: 'ease-in',
          },
          { transform: `translateY(${top * 0.35}px) scale(0.9, 1)` },
        ],
        options,
      )
    })
  },
}

const preludes: Partial<Record<SealShape, (stage: Stage) => void>> = { gem: awaken }

/** Keeps everything that an effect adds, so all of it goes away together. */
function createShow(onStop?: () => void) {
  const animations: Animation[] = []
  const parts: Element[] = []

  const stop = () => {
    animations.forEach((animation) => animation.cancel())
    parts.forEach((part) => part.remove())
    onStop?.()
  }

  return {
    stop,
    add<Part extends HTMLElement | SVGElement>(parent: Element, part: Part): Part {
      part.style.opacity = '0'
      parent.append(part)
      parts.push(part)
      return part
    },
    animate(part: Element, keyframes: Keyframe[], options: KeyframeAnimationOptions) {
      animations.push(
        part.animate(keyframes, { easing: 'ease-out', fill: 'backwards', ...options }),
      )
    },
    /** Call this after the last animation is added. */
    stopWhenDone() {
      Promise.all(animations.map(({ finished }) => finished)).then(stop, () => {
        // It was stopped before its end, so nothing is left to do.
      })
    },
  }
}

/**
 * Plays the animation of the seal inside `card` once, and returns a function that stops it. It does
 * nothing on a card that has no seal or is still playing. Do not call it with reduced motion.
 */
export function playSeal(card: Element): () => void {
  const seal = card.querySelector<SVGGElement>('[data-seal]')
  if (!seal || seal.dataset.playing) return () => {}
  const getPart = (name: string) => seal.querySelector<SVGElement>(`[data-seal-part='${name}']`)!
  const { shape, play } = SEALS[seal.dataset.seal as SealId]
  const show = createShow(() => delete seal.dataset.playing)

  const stage: Stage = {
    face: getPart('face'),
    glyph: getPart('glyph'),
    add(layer, part) {
      part.style.transformBox = 'fill-box'
      part.style.transformOrigin = 'center'
      return show.add(getPart(layer), part)
    },
    animate: show.animate,
  }
  seal.dataset.playing = 'true'
  preludes[shape]?.(stage)
  plays[play](stage)
  show.stopWhenDone()
  return show.stop
}

/** Puts an element at a place on the screen. The layer covers the screen, so their places match. */
function setPlace(element: HTMLElement, { x, y, width, height }: DOMRect) {
  Object.assign(element.style, {
    position: 'absolute',
    left: `${x}px`,
    top: `${y}px`,
    width: `${width}px`,
    height: `${height}px`,
  })
}

/**
 * Sends light from the seal of a card to another card, above both of them. `layer` is an empty
 * element that covers the screen. Returns a function that stops it.
 */
export function playBeam(layer: Element, from: Element, to: Element): () => void {
  const seal = from.querySelector('[data-seal-part="face"]')
  if (!seal) return () => {}
  const start = seal.getBoundingClientRect()
  const target = to.getBoundingClientRect()
  const x = start.x + start.width / 2
  const y = start.y + start.height / 2
  const distanceX = target.x + target.width / 2 - x
  const distanceY = target.y + target.height / 2 - y
  const thickness = target.width * 0.2
  const show = createShow()

  const beam = document.createElement('div')
  beam.className =
    'origin-left bg-linear-to-b from-transparent via-gold-light to-transparent [clip-path:polygon(0_50%,12%_22%,82%_0,100%_50%,82%_100%,12%_78%)]'
  setPlace(beam, new DOMRect(x, y - thickness / 2, Math.hypot(distanceX, distanceY), thickness))
  beam.style.rotate = `${Math.atan2(distanceY, distanceX)}rad`
  show.animate(
    show.add(layer, beam),
    [
      { opacity: 0, transform: 'scale(0, 1)' },
      { opacity: 1, transform: 'scale(1, 1)', offset: 0.4 },
      { opacity: 1, transform: 'scale(1, 1)', offset: 0.6 },
      { opacity: 0, transform: 'scale(1, 0.2)' },
    ],
    { duration: 420, delay: 180 },
  )

  const light = document.createElement('div')
  light.className =
    'rounded-card bg-radial from-gold-light/90 via-candle/60 via-45% to-arcane/60 inset-ring-4 inset-ring-gold-light'
  setPlace(light, target)
  show.animate(
    show.add(layer, light),
    [{ opacity: 0 }, { opacity: 0.95, offset: 0.3 }, { opacity: 0 }],
    { duration: 420, delay: 320 },
  )
  show.stopWhenDone()
  return show.stop
}

/**
 * Plays the seal of a card that leaves at once. A copy of the card stays at its place in `layer`,
 * fades away, and removes itself.
 */
export function playSealAway(layer: Element, card: HTMLElement) {
  const show = createShow()
  const copy = card.cloneNode(true) as HTMLElement
  // Only the original is the card. Nothing may find the copy.
  copy.removeAttribute('data-card-id')
  copy.style.transform = 'none'
  setPlace(copy, card.getBoundingClientRect())
  show.animate(
    show.add(layer, copy),
    [{ opacity: 1 }, { opacity: 1, offset: 0.65 }, { opacity: 0 }],
    { duration: AWAY_DURATION, easing: 'linear' },
  )
  show.stopWhenDone()
  playSeal(copy)
}
