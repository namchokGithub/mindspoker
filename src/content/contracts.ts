import type { ContractDefinition } from '@/engine'

export type ContractId = 'perfectionist' | 'swift' | 'overkill' | 'martyr' | 'last-stand'

/** The name and rule are in `src/i18n`. */
export interface ContractContent extends ContractDefinition {
  id: ContractId
}

/** The order here is part of the shuffle, so add new contracts to the end. */
export const contracts: ContractContent[] = [
  {
    id: 'perfectionist',
    stake: 3,
    payout: 10,
    condition: { stat: 'discardsUsed', comparison: 'atMost', value: 0 },
  },
  {
    id: 'swift',
    stake: 3,
    payout: 7,
    condition: { stat: 'playsUsed', comparison: 'atMost', value: 2 },
  },
  {
    id: 'overkill',
    stake: 3,
    payout: 12,
    condition: { stat: 'scorePercent', comparison: 'atLeast', value: 150 },
  },
  {
    id: 'martyr',
    stake: 3,
    payout: 5,
    condition: { stat: 'sacrificesUsed', comparison: 'atLeast', value: 1 },
  },
  {
    id: 'last-stand',
    stake: 3,
    payout: 8,
    condition: { stat: 'playsLeft', comparison: 'atMost', value: 0 },
  },
]

export function getContract(id: string): ContractContent {
  const contract = contracts.find((item) => item.id === id)
  if (!contract) throw new Error(`Unknown contract: ${id}`)
  return contract
}
