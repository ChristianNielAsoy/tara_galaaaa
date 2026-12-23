import type { Centavo, PersonShare, Settlement } from './types'

// Net balance per person across a trip.
// Positive = others owe this person; negative = this person owes others.
export function netBalances(shares: PersonShare[]): Record<string, Centavo> {
  const balances: Record<string, Centavo> = {}
  for (const s of shares) {
    balances[s.profileId] =
      (balances[s.profileId] ?? 0) + s.paidCentavos - s.shareCentavos
  }
  return balances
}

// Returns settlements that clear all balances with the fewest transfers.
// Greedy: at each step match the largest creditor with the largest debtor.
export function minTransfers(balances: Record<string, Centavo>): Settlement[] {
  const creditors: Array<[string, Centavo]> = []
  const debtors: Array<[string, Centavo]> = []

  for (const [id, balance] of Object.entries(balances)) {
    if (balance > 0) creditors.push([id, balance])
    else if (balance < 0) debtors.push([id, -balance])
  }

  creditors.sort((a, b) => b[1] - a[1])
  debtors.sort((a, b) => b[1] - a[1])

  const settlements: Settlement[] = []

  let ci = 0
  let di = 0
  while (ci < creditors.length && di < debtors.length) {
    const [creditorId, credit] = creditors[ci]!
    const [debtorId, debt] = debtors[di]!
    const amount = Math.min(credit, debt)

    settlements.push({
      fromId: debtorId,
      toId: creditorId,
      amountCentavos: amount
    })

    creditors[ci] = [creditorId, credit - amount]
    debtors[di] = [debtorId, debt - amount]

    if (creditors[ci]![1] === 0) ci++
    if (debtors[di]![1] === 0) di++
  }

  return settlements
}
