import type {
  Centavo,
  PocketEnvelope,
  PocketSummary,
  WhatIfOption
} from './types'

// ─── pocketSummary ───────────────────────────────────────────────────────────
// Three-bucket view: spent + reserved + free = total.
// spent = sum of personal_expenses amounts + tagged group shares (passed pre-computed).
// reserved = sum of active reserve amounts.
// free = total - spent - reserved.
export function pocketSummary(
  totalCentavos: Centavo,
  spentCentavos: Centavo,
  reservedCentavos: Centavo
): PocketSummary {
  return {
    spentCentavos,
    reservedCentavos,
    freeCentavos: totalCentavos - spentCentavos - reservedCentavos
  }
}

// ─── safeToSpend ─────────────────────────────────────────────────────────────
// Daily budget from daily envelopes only. set_aside envelopes excluded.
// dailyEnvelopes: envelopes with kind='daily', each with their remaining balance
// (plannedCentavos - spentCentavos - reservedCentavos).
export function safeToSpend(
  dailyEnvelopes: PocketEnvelope[],
  daysLeft: number
): Centavo {
  if (daysLeft <= 0) return 0
  const totalDailyLeft = dailyEnvelopes
    .filter(e => e.kind === 'daily')
    .reduce(
      (sum, e) =>
        sum + e.plannedCentavos - e.spentCentavos - e.reservedCentavos,
      0
    )
  return Math.trunc(totalDailyLeft / daysLeft)
}

// ─── moveMoney ───────────────────────────────────────────────────────────────
// Moves centavos from one envelope to another (planning only — no real money).
// Returns updated envelope list and the change to daily safe-to-spend.
export function moveMoney(
  envelopes: PocketEnvelope[],
  fromId: string,
  toId: string,
  amount: Centavo,
  daysLeft: number
): { newEnvelopes: PocketEnvelope[]; safeToSpendDelta: Centavo } {
  const before = safeToSpend(envelopes, daysLeft)
  const newEnvelopes = envelopes.map(e => {
    if (e.id === fromId)
      return { ...e, plannedCentavos: e.plannedCentavos - amount }
    if (e.id === toId)
      return { ...e, plannedCentavos: e.plannedCentavos + amount }
    return e
  })
  const after = safeToSpend(newEnvelopes, daysLeft)
  return { newEnvelopes, safeToSpendDelta: after - before }
}

// ─── promoteToGroup ──────────────────────────────────────────────────────────
// Solo personal expense becomes a group expense.
// solo: { amountCentavos } — the original private entry being promoted.
// participants: how many people share the group expense.
// groupTotalCentavos: the full amount of the group expense.
// isPayerForGroup: true if this user is paying the group bill upfront.
// Returns: the new reserve (user's share of group cost), freed centavos (solo − share),
// cash out (what user pays now if payer), refund expected (what comes back).
export function promoteToGroup(
  solo: { amountCentavos: Centavo },
  participants: number,
  groupTotalCentavos: Centavo,
  isPayerForGroup: boolean
): {
  newReserveCentavos: Centavo
  freedCentavos: Centavo
  cashOutCentavos: Centavo
  refundsExpectedCentavos: Centavo
} {
  const perHead = Math.trunc(groupTotalCentavos / participants)
  const freed = solo.amountCentavos - perHead
  const cashOut = isPayerForGroup ? groupTotalCentavos : 0
  const refundsExpected = isPayerForGroup ? groupTotalCentavos - perHead : 0
  return {
    newReserveCentavos: perHead,
    freedCentavos: freed,
    cashOutCentavos: cashOut,
    refundsExpectedCentavos: refundsExpected
  }
}

// ─── reserveFromBudgetLine ───────────────────────────────────────────────────
// A group budget line needs to reserve from the user's envelopes.
// Daily envelopes are sourced first, then set_aside.
// Returns sources list, any remaining gap, and change to safe-to-spend.
export function reserveFromBudgetLine(
  envelopes: PocketEnvelope[],
  amount: Centavo,
  daysLeft: number
): {
  sources: Array<{ envelopeId: string; taken: Centavo }>
  gap: Centavo
  newEnvelopes: PocketEnvelope[]
  safeToSpendDelta: Centavo
} {
  const before = safeToSpend(envelopes, daysLeft)
  const ordered = [
    ...envelopes.filter(e => e.kind === 'daily'),
    ...envelopes.filter(e => e.kind === 'set_aside')
  ]

  let remaining = amount
  const sources: Array<{ envelopeId: string; taken: Centavo }> = []
  const updatedMap = new Map(envelopes.map(e => [e.id, { ...e }]))

  for (const env of ordered) {
    if (remaining <= 0) break
    const available =
      env.plannedCentavos - env.spentCentavos - env.reservedCentavos
    if (available <= 0) continue
    const taken = Math.min(available, remaining)
    sources.push({ envelopeId: env.id, taken })
    updatedMap.get(env.id)!.reservedCentavos += taken
    remaining -= taken
  }

  const newEnvelopes = envelopes.map(e => updatedMap.get(e.id)!)
  const after = safeToSpend(newEnvelopes, daysLeft)
  return {
    sources,
    gap: remaining,
    newEnvelopes,
    safeToSpendDelta: after - before
  }
}

// ─── onBudgetLineChange ──────────────────────────────────────────────────────
// Group budget line amount changed. Returns how much is freed or missing
// and the default destination envelope (source envelope with most slack).
export function onBudgetLineChange(
  oldReserveCentavos: Centavo,
  newAmountCentavos: Centavo,
  envelopes: PocketEnvelope[],
  currentEnvelopeId: string
): {
  freedCentavos?: Centavo
  missingCentavos?: Centavo
  defaultEnvelopeId: string
} {
  const diff = oldReserveCentavos - newAmountCentavos

  if (diff > 0) {
    // Reserve decreased — freed money
    return { freedCentavos: diff, defaultEnvelopeId: currentEnvelopeId }
  }

  // Reserve increased — missing money; suggest the envelope with most slack
  const missing = -diff
  const best = envelopes
    .filter(e => e.id !== currentEnvelopeId)
    .reduce<PocketEnvelope | null>((prev, e) => {
      const slack = e.plannedCentavos - e.spentCentavos - e.reservedCentavos
      const prevSlack = prev
        ? prev.plannedCentavos - prev.spentCentavos - prev.reservedCentavos
        : -1
      return slack > prevSlack ? e : prev
    }, null)

  return {
    missingCentavos: missing,
    defaultEnvelopeId: best?.id ?? currentEnvelopeId
  }
}

// ─── whatIf ──────────────────────────────────────────────────────────────────
// "Can I afford this?" — returns 3 options for a potential spend.
// opt1: spread the over-budget amount across remaining days.
// opt2: cover the over amount from the envelope with most slack.
// opt3: split the full amount with group members.
export function whatIf(
  amountCentavos: Centavo,
  envelopes: PocketEnvelope[],
  daysLeft: number,
  groupSize: number = 4
): WhatIfOption[] {
  const dailyNow = safeToSpend(envelopes, daysLeft)
  const over = amountCentavos - dailyNow * daysLeft // how much over total budget

  // Option 1: spread over amount across remaining days
  const dailyAfterSpread =
    daysLeft > 0
      ? Math.trunc((dailyNow * daysLeft - amountCentavos) / daysLeft)
      : 0

  // Option 2: cover from envelope with most slack
  const bestEnv = envelopes.reduce<PocketEnvelope | null>((prev, e) => {
    const slack = e.plannedCentavos - e.spentCentavos - e.reservedCentavos
    const prevSlack = prev
      ? prev.plannedCentavos - prev.spentCentavos - prev.reservedCentavos
      : -1
    return slack > prevSlack ? e : prev
  }, null)
  const overSpend = Math.max(0, amountCentavos - dailyNow)

  // Option 3: split with group
  const perHead = Math.trunc(amountCentavos / groupSize)

  return [
    {
      label: 'spread',
      centavosPerDay: Math.max(0, dailyAfterSpread),
      overCentavos: Math.max(0, over)
    },
    {
      label: 'cover',
      coverEnvelopeId: bestEnv?.id,
      centavosPerDay: dailyNow,
      overCentavos: overSpend
    },
    {
      label: 'split',
      centavosEach: perHead
    }
  ]
}

// ─── coverOverspend ──────────────────────────────────────────────────────────
// Suggests the best source envelope to cover an overspend in another envelope.
// Excludes the over-spent envelope itself. Picks the one with most slack.
export function coverOverspend(
  envelopes: PocketEnvelope[],
  overId: string,
  _overAmount: Centavo
): { sourceEnvelopeId: string; available: Centavo } | null {
  const best = envelopes
    .filter(e => e.id !== overId)
    .reduce<{ env: PocketEnvelope; slack: Centavo } | null>((prev, e) => {
      const slack = e.plannedCentavos - e.spentCentavos - e.reservedCentavos
      return !prev || slack > prev.slack ? { env: e, slack } : prev
    }, null)

  if (!best || best.slack <= 0) return null
  return { sourceEnvelopeId: best.env.id, available: best.slack }
}
