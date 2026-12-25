import { describe, expect, it } from 'vitest'

import { previewHand, type Card } from '@/engine'
import { act, createState, parseCards, playCheckedRun } from '@/engine/testing'

import { createGameConfig } from './game-config'

/** Creates a hand where some cards are special, given by their position. */
function createHand(hand: string, special: Record<number, string>, modifierIds: string[] = []) {
  const deck = parseCards(hand).map((card, index): Card =>
    special[index] ? { ...card, enhancementId: special[index] } : card,
  )
  const config = { ...createGameConfig(), startingModifierIds: modifierIds }
  return createState(hand, {
    config: { ...config, deck: deck.map(({ rank, suit }) => ({ rank, suit })) },
    state: { deck },
  })
}

function preview(...args: Parameters<typeof createHand>) {
  const state = createHand(...args)
  return previewHand(state, state.hand)!
}

describe('special cards', () => {
  it.each([
    ['bonus adds 30 chips', 'bonus', 60, 2, 120],
    ['power adds 4 multiplier', 'power', 30, 6, 180],
    ['crystal multiplies the multiplier by 1.5', 'crystal', 30, 3, 90],
    ['echo scores the card again', 'echo', 40, 2, 80],
  ])('%s', (_, enhancementId, totalChips, multiplier, finalScore) => {
    expect(preview('KS KC', { 0: enhancementId })).toMatchObject({
      totalChips,
      multiplier,
      finalScore,
    })
  })

  it('does nothing when the card is played but does not score', () => {
    expect(preview('KS KC 7D', { 2: 'power' }).finalScore).toBe(60)
  })

  it('works before modifiers, and again for each retrigger', () => {
    // Heart Echo scores the king twice. Each pass: +10 chips, ×1.5, then Heart Boost +2.
    const { steps, totalChips, multiplier } = preview('KH', { 0: 'crystal' }, [
      'heart-boost',
      'heart-echo',
    ])

    expect(totalChips).toBe(5 + 10 + 10)
    expect(multiplier).toBe((1 * 1.5 + 2) * 1.5 + 2)
    expect(steps.flatMap((step) => ('source' in step ? [step.source.type] : []))).toEqual([
      'card',
      'modifier',
      'modifier',
      'card',
      'modifier',
    ])
  })

  it('adds the retriggers of the card and of modifiers', () => {
    const { steps, totalChips } = preview('KH', { 0: 'echo' }, ['heart-echo'])

    expect(totalChips).toBe(5 + 3 * 10)
    expect(steps.flatMap((step) => (step.type === 'retrigger' ? [step.source.type] : []))).toEqual([
      'card',
      'modifier',
    ])
  })

  it('rounds the final score down', () => {
    expect(preview('6S', { 0: 'crystal' }).finalScore).toBe(Math.floor(11 * 1.5))
  })

  it('joins the deck when bought and can be drawn in later rounds', () => {
    const base = createGameConfig()
    const deck = parseCards('KS KD QC').map(({ rank, suit }) => ({ rank, suit }))
    const config = { ...base, deck, rewardPool: [], shop: { ...base.shop, size: 0 } }
    const state = createState('KS KD QC', { config, state: { score: 299, money: 10 } })
    const won = act(state, { type: 'playHand', cardIds: ['card-0'] }).state

    const [first, second] = won.shop!.items.map(({ reward }) => reward)
    if (first.type !== 'card' || second.type !== 'card') throw new Error('Expected 2 cards')
    expect(first.enhancementId).not.toBe(second.enhancementId)

    const bought = act(won, { type: 'buyItem', itemIndex: 0 }).state
    const { rank, suit, enhancementId } = first
    expect(bought.deck.at(-1)).toEqual({ id: 'card-3', rank, suit, enhancementId })
    expect(bought.money).toBe(won.money - 2)
    expect(act(bought, { type: 'nextRound' }).state.hand.toSorted()).toEqual([
      'card-0',
      'card-1',
      'card-2',
      'card-3',
    ])
  })

  it('keeps every invariant and replays exactly over random runs', () => {
    let cardsBought = 0
    let cardEffects = 0
    for (let seed = 0; seed < 20; seed++) {
      const { state, events } = playCheckedRun(`cards-${seed}`, {
        ...createGameConfig(),
        roundMoney: 20,
        rounds: [1, 20, 40, 60, 9999].map((targetScore) => ({ targetScore })),
      })
      cardsBought += state.deck.length - 52
      for (const event of events) {
        if (event.type !== 'HAND_PLAYED') continue
        cardEffects += event.result.steps.filter(
          (step) => 'source' in step && step.source.type === 'card',
        ).length
      }
    }
    expect(cardsBought).toBeGreaterThan(10)
    expect(cardEffects).toBeGreaterThan(5)
  })
})
