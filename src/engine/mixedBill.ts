import type { BillLine, Centavo, MixedBill, PersonShare } from './types'
import { splitEqual } from './split/equal'
import { splitWeighted } from './split/weighted'
import { splitByItem } from './split/item'
import { applyLibre } from './split/libre'
import { applyExclusions } from './split/exclusion'
import { applyProportional } from './serviceCharge'
import { applySeniorPWD, applyVoucher } from './discount'
import { bakit } from './explain'

function splitLine(
  line: BillLine
): Record<string, { share: Centavo; paid: Centavo }> {
  const result: Record<string, { share: Centavo; paid: Centavo }> = {}
  for (const id of line.participants) result[id] = { share: 0, paid: 0 }

  switch (line.mode) {
    case 'libre': {
      const r = applyLibre(line)
      for (const [id, v] of Object.entries(r)) result[id] = v
      break
    }

    case 'own': {
      // customShares holds assigned centavos per person
      for (const [id, cents] of Object.entries(line.customShares ?? {})) {
        if (result[id] !== undefined)
          result[id] = { share: cents as Centavo, paid: 0 }
      }
      break
    }

    case 'equal': {
      const active = line.participants.filter(
        id => !(line.skipIds ?? []).includes(id)
      )
      const shares = splitEqual(line.amountCentavos, active)
      for (const [id, share] of Object.entries(shares)) {
        if (result[id] !== undefined) result[id] = { share, paid: 0 }
      }
      break
    }

    case 'custom': {
      for (const [id, share] of Object.entries(line.customShares ?? {})) {
        if (result[id] !== undefined)
          result[id] = { share: share as Centavo, paid: 0 }
      }
      break
    }

    case 'shares': {
      const weights: Record<string, number> = {}
      for (const id of line.participants)
        weights[id] = (line.customShares?.[id] as number) ?? 1
      const shares = splitWeighted(line.amountCentavos, weights)
      for (const [id, share] of Object.entries(shares)) {
        if (result[id] !== undefined) result[id] = { share, paid: 0 }
      }
      break
    }

    case 'item': {
      const shares = splitByItem(line)
      for (const [id, share] of Object.entries(shares)) {
        if (result[id] !== undefined) result[id] = { share, paid: 0 }
      }
      break
    }

    case 'exclusion':
    case 'kontri': {
      const shares = applyExclusions({ ...line, skipIds: line.skipIds ?? [] })
      for (const [id, share] of Object.entries(shares)) {
        if (result[id] !== undefined) result[id] = { share, paid: 0 }
      }
      break
    }
  }

  return result
}

export function splitMixedBill(bill: MixedBill): PersonShare[] {
  // Phase 1: per-line splits
  const shareMap: Record<string, { share: Centavo; paid: Centavo }> = {}
  for (const id of bill.allParticipants) shareMap[id] = { share: 0, paid: 0 }

  for (const line of bill.lines) {
    const lineSplit = splitLine(line)
    for (const [id, { share, paid }] of Object.entries(lineSplit)) {
      if (shareMap[id]) {
        shareMap[id]!.share += share
        shareMap[id]!.paid += paid
      }
    }
  }

  // Phase 2: service charge / tax / tip proportional to item subtotals
  const subtotals: Record<string, Centavo> = {}
  for (const [id, v] of Object.entries(shareMap)) subtotals[id] = v.share

  const extraCharge =
    (bill.serviceChargeCentavos ?? 0) +
    (bill.taxCentavos ?? 0) +
    (bill.tipCentavos ?? 0)
  if (extraCharge > 0) {
    const scShares = applyProportional(extraCharge, subtotals)
    for (const [id, extra] of Object.entries(scShares)) {
      if (shareMap[id]) shareMap[id]!.share += extra
    }
  }

  // Phase 3: senior / PWD discount (reduces share only, doesn't affect others)
  for (const id of bill.seniorPWDIds ?? []) {
    if (shareMap[id]) {
      const discount = applySeniorPWD(shareMap[id]!.share)
      shareMap[id]!.share -= discount
    }
  }

  // Phase 4: voucher
  if (bill.voucherCentavos && bill.voucherCentavos > 0) {
    const currentShares: Record<string, Centavo> = {}
    for (const [id, v] of Object.entries(shareMap)) currentShares[id] = v.share
    const discounts = applyVoucher(
      currentShares,
      bill.voucherCentavos,
      bill.voucherTargetId
    )
    for (const [id, disc] of Object.entries(discounts)) {
      if (shareMap[id]) shareMap[id]!.share -= disc
    }
  }

  // Phase 5: rounding
  if (bill.roundingRule !== 'none') {
    const roundFn =
      bill.roundingRule === '5peso'
        ? (c: Centavo) => Math.round(c / 500) * 500
        : (c: Centavo) => Math.round(c / 100) * 100

    // Save total before rounding so absorber can close the gap exactly
    const preRoundTotal = Object.values(shareMap).reduce(
      (a, v) => a + v.share,
      0
    ) as Centavo

    let sumOthers = 0
    for (const id of bill.allParticipants) {
      if (id !== bill.roundingAbsorberId && shareMap[id]) {
        const rounded = roundFn(shareMap[id]!.share)
        shareMap[id]!.share = rounded
        sumOthers += rounded
      }
    }

    // Absorber gets the remainder — total is always exactly preserved
    if (shareMap[bill.roundingAbsorberId]) {
      shareMap[bill.roundingAbsorberId]!.share = (preRoundTotal -
        sumOthers) as Centavo
    }
  }

  // Build result
  return bill.allParticipants.map(id => {
    const v = shareMap[id] ?? { share: 0, paid: 0 }
    return {
      profileId: id,
      shareCentavos: v.share,
      paidCentavos: v.paid,
      netCentavos: v.share - v.paid,
      bakit: '' // callers build explanations via explain.ts per line
    }
  })
}
