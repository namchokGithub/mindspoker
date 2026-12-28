import { ChevronsDown, ChevronsUp, Equal } from 'lucide-react'
import { useReducedMotionConfig } from 'motion/react'
import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from 'react'

import { playSound } from '@/audio/play-sound'
import { CardFace } from '@/components/cards/card-face'
import {
  FLIGHT_INTERVAL,
  flyFrom,
  getCardElements,
  getCardPlaces,
  type CardPlaces,
} from '@/components/cards/card-flight'
import type { Card, ScoringResult } from '@/engine'
import { SummoningRing, type SummoningRingHandle } from '@/features/gameplay/summoning-ring'
import { useMessages } from '@/i18n/use-messages'
import { formatCompact } from '@/lib/format-number'
import { cn } from '@/lib/utils'

const bubbleClass =
  'min-w-0 shrink-0 rounded-xl border border-gold/50 bg-background/85 px-2 text-xs leading-tight tall:wide:text-sm'

export interface ComparedHand {
  cardIds: string[]
  result: ScoringResult
}

interface HandMemoProps {
  /** The remembered hand, with the score it would get now. */
  memo: ComparedHand | null
  /** The selected hand. */
  selected: ComparedHand | null
  deck: Card[]
  /** False while the table shows something else, such as a score. The ring stays in its place. */
  isActive: boolean
  /** The selected cards on the table, from where they fly to the ring. */
  tableRef: RefObject<HTMLElement | null>
  onRemember: () => void
  /** Selects the remembered hand again. */
  onRecall: () => void
}

/**
 * The summoning ring, which remembers a hand so that the player can compare the next one with it. It
 * only helps to look at scores: it changes nothing in the game.
 */
export function HandMemo({
  memo,
  selected,
  deck,
  isActive,
  tableRef,
  onRemember,
  onRecall,
}: HandMemoProps) {
  const t = useMessages()
  const isStill = useReducedMotionConfig() === true
  const ringRef = useRef<SummoningRingHandle>(null)
  const cardsRef = useRef<HTMLSpanElement>(null)
  const placesRef = useRef<CardPlaces>(new Map())
  const [wasEmpty, setWasEmpty] = useState(false)

  const summon = () => {
    setWasEmpty(!selected && !memo)
    if (selected) {
      placesRef.current = getCardPlaces(tableRef.current, selected.cardIds)
      onRemember()
      playSound('effect-wild')
    } else if (memo) onRecall()
    else playSound('ui-error')
    ringRef.current?.react(selected ? 'remember' : memo ? 'recall' : 'ask')
  }

  const memoKey = memo?.cardIds.join()
  useLayoutEffect(() => {
    const places = placesRef.current
    placesRef.current = new Map()
    if (isStill) return
    getCardElements(cardsRef.current, [...places.keys()]).forEach((element, index) => {
      flyFrom(element, places.get(element.dataset.cardId!)!, index * FLIGHT_INTERVAL, null, null)
    })
    // Only a new hand flies.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [memoKey])

  const isBetter =
    memo !== null && selected !== null && selected.result.finalScore > memo.result.finalScore
  useEffect(() => {
    if (isBetter) ringRef.current?.react('cheer')
  }, [isBetter])

  const action = selected
    ? memo
      ? t.memo.replace
      : t.memo.remember
    : memo
      ? t.memo.recall
      : t.memo.selectFirst
  const hasPrompt = isActive && !memo && (selected !== null || wasEmpty)

  return (
    <>
      <button
        type="button"
        disabled={!isActive}
        aria-label={`${t.memo.name}: ${action}`}
        title={t.memo.name}
        onClick={summon}
        className="flex min-h-11 min-w-0 shrink-0 cursor-pointer items-center gap-1.5 rounded-xl text-left outline-none focus-visible:ring-3 focus-visible:ring-ring disabled:cursor-default"
      >
        <SummoningRing ref={ringRef} isAwake={memo !== null} className="w-(--memo-ring)" />
        {hasPrompt && (
          <span className={cn(bubbleClass, 'max-w-36 py-1 wide:max-w-52')}>
            <span className="block font-semibold text-gold group-has-[ul]/row:max-[24rem]:hidden">
              {t.memo.name}
            </span>
            {action}
          </span>
        )}
      </button>
      {isActive && memo && (
        <button
          type="button"
          aria-label={t.memo.recallHand(
            t.handNames[memo.result.handType],
            formatCompact(memo.result.finalScore),
          )}
          onClick={() => {
            onRecall()
            ringRef.current?.react('recall')
          }}
          className={cn(
            bubbleClass,
            'flex min-h-11 cursor-pointer flex-col items-center justify-center gap-0.5 py-0.5 outline-none hover:border-gold focus-visible:ring-3 focus-visible:ring-ring',
          )}
        >
          <span ref={cardsRef} className="flex gap-0.5">
            {memo.cardIds.map((cardId) => (
              <span key={cardId} data-card-id={cardId} className="block w-(--memo-card)">
                <CardFace card={deck.find(({ id }) => id === cardId)!} isCompact />
              </span>
            ))}
          </span>
          <span className="flex items-center gap-1.5 font-score font-bold tabular-nums">
            <span className="text-gold">{formatCompact(memo.result.finalScore)}</span>
            {selected && <Difference value={selected.result.finalScore - memo.result.finalScore} />}
          </span>
        </button>
      )}
    </>
  )
}

/** How much more or less the selected hand scores than the remembered one. */
function Difference({ value }: { value: number }) {
  const t = useMessages()
  const Icon = value > 0 ? ChevronsUp : value < 0 ? ChevronsDown : Equal
  const text = value > 0 ? t.memo.better : value < 0 ? t.memo.worse : t.memo.equal

  return (
    <span
      className={cn(
        'flex items-center whitespace-nowrap',
        value > 0 ? 'text-leaf' : value < 0 ? 'text-multiplier' : 'text-muted-foreground',
      )}
    >
      <Icon aria-hidden className="size-3.5" />
      <span className="sr-only">{text} </span>
      {value !== 0 && formatCompact(Math.abs(value))}
    </span>
  )
}
