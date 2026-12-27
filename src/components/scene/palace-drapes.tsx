/** One tied curtain is 400 by 900 and stretches to any size. */
const TIE_Y = 540
/** Strips across the cloth. Several of them make one fold. */
const STRIPS = 54

const curves = Array.from({ length: STRIPS + 1 }, (_, index) => {
  const part = index / STRIPS
  // The cloth hangs a little further inward halfway down, like heavy velvet.
  const top = part * 372 - 6
  const tie = 14 + part * 62
  const bottom = part * 170 - 6
  return {
    upper: { from: top, bend: top + 26 * part, pull: tie + 150 * part ** 2, to: tie },
    lower: { from: tie, bend: tie - 4, pull: bottom + 34 * part, to: bottom },
  }
})

type Curve = (typeof curves)[number]['upper']

/** The cloth between two curves that go down from one height to another. */
function getStrip(left: Curve, right: Curve, top: number, bottom: number): string {
  const bendY = top + (bottom - top) * 0.45
  const pullY = top + (bottom - top) * 0.72
  return `M${left.from} ${top}C${left.bend} ${bendY} ${left.pull} ${pullY} ${left.to} ${bottom}H${right.to}C${right.pull} ${pullY} ${right.bend} ${bendY} ${right.from} ${top}Z`
}

const strips = curves.slice(1).map((right, index) => {
  const left = curves[index]
  // Two waves of different lengths, because real folds are never even.
  const fold = 0.7 * Math.sin(index * 0.92) + 0.3 * Math.sin(index * 0.37 + 1)
  // Folds get lighter toward the middle of the hall, where the light is.
  const light = (0.5 + 0.5 * fold) ** 1.6 * (0.3 + (0.6 * index) / STRIPS)
  return {
    fill: `color-mix(in oklab, var(--crimson) ${Math.round(8 + light * 84)}%, var(--hall-shadow))`,
    // Each strip reaches under the next one, so no gaps show between them.
    upper: getStrip(left.upper, curves[Math.min(index + 2, STRIPS)].upper, 0, TIE_Y),
    lower: getStrip(left.lower, curves[Math.min(index + 2, STRIPS)].lower, TIE_Y, 900),
    key: right.upper.from,
  }
})

const edge = curves[STRIPS]
const trims = [
  getStrip(edge.upper, edge.upper, 0, TIE_Y).split('H')[0],
  getStrip(edge.lower, edge.lower, TIE_Y, 900).split('H')[0],
]

/** Velvet curtains, tied back at both edges of the page. */
export function PalaceDrapes() {
  return (
    <>
      <Drape className="left-0" />
      <Drape className="right-0 -scale-x-100" />
    </>
  )
}

function Drape({ className }: { className: string }) {
  return (
    <svg
      viewBox="0 0 400 900"
      preserveAspectRatio="none"
      className={`absolute top-0 h-full w-[clamp(3.5rem,16vw,20rem)] ${className}`}
    >
      {strips.map(({ key, fill, upper, lower }) => (
        <g key={key} fill={fill}>
          <path d={upper} />
          <path d={lower} />
        </g>
      ))}
      <g fill="none">
        {trims.map((trim) => (
          <g key={trim}>
            <path d={trim} stroke="var(--gold-deep)" strokeWidth={13} strokeDasharray="2 2.5" />
            <path d={trim} stroke="var(--gold)" strokeWidth={4} />
          </g>
        ))}
      </g>
      <path
        d={`M-4 ${TIE_Y - 16}Q44 ${TIE_Y + 16} 88 ${TIE_Y - 10}L86 ${TIE_Y + 10}Q44 ${TIE_Y + 36}-4 ${TIE_Y + 4}Z`}
        fill="var(--gold-deep)"
      />
      <path
        d={`M-4 ${TIE_Y - 10}Q44 ${TIE_Y + 22} 87 ${TIE_Y - 4}`}
        fill="none"
        stroke="var(--gold)"
        strokeWidth={6}
        strokeDasharray="9 3"
      />
      <path d={`M62 ${TIE_Y + 14}V${TIE_Y + 44}`} stroke="var(--gold)" strokeWidth={4} />
      <path
        d={`M54 ${TIE_Y + 44}H70L76 ${TIE_Y + 92}Q62 ${TIE_Y + 100} 48 ${TIE_Y + 92}Z`}
        fill="var(--gold-deep)"
      />
      <path
        d={`M56 ${TIE_Y + 50}L52 ${TIE_Y + 92}M62 ${TIE_Y + 50}V${TIE_Y + 95}M68 ${TIE_Y + 50}L72 ${TIE_Y + 92}M52 ${TIE_Y + 46}H72`}
        fill="none"
        stroke="var(--gold)"
        strokeWidth={2.5}
      />
    </svg>
  )
}
