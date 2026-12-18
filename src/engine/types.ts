// Always integer — never float. Use Math.trunc() after every division.
export type Centavo = number

export type SplitMode =
  | 'own'
  | 'equal'
  | 'custom'
  | 'shares'
  | 'item'
  | 'libre'
  | 'kontri'
  | 'exclusion'

export interface BillLine {
  id: string
  description: string
  amountCentavos: Centavo
  mode: SplitMode
  participants: string[]
  treaterId?: string
  skipIds?: string[]
  skipOverflow: 'spread' | 'partner'
  partnerMap?: Record<string, string>
  customShares?: Record<string, Centavo>
  quantity?: number
  assignments?: Record<string, number>
}

export interface MixedBill {
  id: string
  lines: BillLine[]
  allParticipants: string[]
  serviceChargeCentavos?: Centavo
  taxCentavos?: Centavo
  tipCentavos?: Centavo
  seniorPWDIds?: string[]
  voucherCentavos?: Centavo
  voucherTargetId?: string | null
  roundingRule: 'none' | 'peso' | '5peso'
  roundingAbsorberId: string
}

export interface PersonShare {
  profileId: string
  shareCentavos: Centavo
  paidCentavos: Centavo
  netCentavos: Centavo
  bakit: string
}

export interface Settlement {
  fromId: string
  toId: string
  amountCentavos: Centavo
}

export interface CompareSkipsResult {
  allIn: Record<string, Centavo>
  skipTreater: Record<string, Centavo>
  skipJowa: Record<string, Centavo>
  skipBoth: Record<string, Centavo>
}

// ─── Pocket types ────────────────────────────────────────────────────────────

export interface PocketEnvelope {
  id: string
  kind: 'daily' | 'set_aside'
  name: string
  plannedCentavos: Centavo
  spentCentavos: Centavo
  reservedCentavos: Centavo
}

export interface PocketWallet {
  id: string
  totalCentavos: Centavo
  days: number
  countGroupShares: boolean
}

export interface PocketSummary {
  spentCentavos: Centavo
  reservedCentavos: Centavo
  freeCentavos: Centavo
}

export interface WhatIfOption {
  label: string
  centavosPerDay?: Centavo
  centavosEach?: Centavo
  coverEnvelopeId?: string
  overCentavos?: Centavo
}
