// Share-out text builder (screen 5am).
//
// Returns plain-text summaries the user previews before invoking
// navigator.share() or clipboard paste. Taglish copy per CLAUDE.md
// "Jeepney energy for the trip. Receipt-calm for the money."
//
// Rule: when opts.amounts === false, every peso figure is replaced with the
// phrase "may utang" (owe), and headers keep the generic word "balance" with
// no number. This preserves social privacy when sharing in a group chat where
// amounts shouldn't leak.
//
// Pure. Integer centavos in, strings out. Zero formatting libraries — we
// build the ₱ ourselves so the output is stable across locales + browsers.

export type ShareKind = 'owe' | 'balances' | 'itinerary' | 'recap'

export interface ShareMember {
  profileId: string
  displayName: string
}

export interface ShareTrip {
  name: string
  destination: string | null
  startDate: string | null // ISO date
  endDate: string | null
}

export interface ShareBalance {
  fromId: string
  toId: string
  amountCentavos: number
}

export interface ShareItineraryDay {
  dayLabel: string // e.g. "Day 1 · Sat Apr 3"
  items: string[] // already formatted e.g. "9:00 · Breakfast at Cafe"
}

export interface ShareRecapStat {
  label: string
  value: string // already formatted, e.g. "₱24,500" or "7 days"
}

export interface ShareData {
  trip: ShareTrip
  members: ShareMember[]
  // Only populated for the kinds that need them. Callers pass what they have.
  balances?: ShareBalance[]
  itinerary?: ShareItineraryDay[]
  recap?: ShareRecapStat[]
  // For kind='owe': the viewer's own profile id.
  viewerId?: string
}

export interface ShareOptions {
  amounts: boolean // false → hide peso figures, say "may utang"
}

export function formatShare(
  kind: ShareKind,
  data: ShareData,
  opts: ShareOptions
): string {
  switch (kind) {
    case 'owe':
      return formatOwe(data, opts)
    case 'balances':
      return formatBalances(data, opts)
    case 'itinerary':
      return formatItinerary(data)
    case 'recap':
      return formatRecap(data, opts)
  }
}

// ── ₱ formatter (integer centavos → "₱1,240" or "₱1,240.50") ──────────────
export function formatPeso(centavos: number): string {
  const sign = centavos < 0 ? '-' : ''
  const abs = Math.abs(Math.trunc(centavos))
  const pesos = Math.trunc(abs / 100)
  const cents = abs % 100
  const grouped = pesos.toLocaleString('en-US')
  return cents === 0
    ? `${sign}₱${grouped}`
    : `${sign}₱${grouped}.${String(cents).padStart(2, '0')}`
}

// ── per-kind formatters ─────────────────────────────────────────────────────
function formatOwe(data: ShareData, opts: ShareOptions): string {
  const me = data.viewerId
  const nameOf = nameLookup(data.members)
  const mine = (data.balances ?? []).filter(
    b => b.fromId === me || b.toId === me
  )

  const lines: string[] = []
  lines.push(`📒 ${data.trip.name} — Utang ko / Utang sa akin`)

  if (mine.length === 0) {
    lines.push('Walang utang. Tapos na!')
    return lines.join('\n')
  }

  for (const b of mine) {
    if (b.fromId === me) {
      const to = nameOf(b.toId)
      lines.push(
        opts.amounts
          ? `→ ${to}: ${formatPeso(b.amountCentavos)}`
          : `→ ${to}: may utang`
      )
    } else {
      const from = nameOf(b.fromId)
      lines.push(
        opts.amounts
          ? `← ${from}: ${formatPeso(b.amountCentavos)}`
          : `← ${from}: may utang`
      )
    }
  }
  return lines.join('\n')
}

function formatBalances(data: ShareData, opts: ShareOptions): string {
  const nameOf = nameLookup(data.members)
  const lines: string[] = []
  lines.push(`💸 ${data.trip.name} — Balance`)

  const bs = data.balances ?? []
  if (bs.length === 0) {
    lines.push('Walang transfer. Patas lahat!')
    return lines.join('\n')
  }

  for (const b of bs) {
    const from = nameOf(b.fromId)
    const to = nameOf(b.toId)
    lines.push(
      opts.amounts
        ? `${from} → ${to}: ${formatPeso(b.amountCentavos)}`
        : `${from} → ${to}: may utang`
    )
  }
  return lines.join('\n')
}

function formatItinerary(data: ShareData): string {
  const lines: string[] = []
  const header = data.trip.destination
    ? `🗺️ ${data.trip.name} — ${data.trip.destination}`
    : `🗺️ ${data.trip.name}`
  lines.push(header)

  const days = data.itinerary ?? []
  if (days.length === 0) {
    lines.push('Walang pang laman. Sagawan pa!')
    return lines.join('\n')
  }

  for (const d of days) {
    lines.push('')
    lines.push(d.dayLabel)
    for (const item of d.items) lines.push(`  • ${item}`)
  }
  return lines.join('\n')
}

function formatRecap(data: ShareData, opts: ShareOptions): string {
  const lines: string[] = []
  lines.push(`✨ Gala Recap — ${data.trip.name}`)
  if (data.trip.startDate && data.trip.endDate) {
    lines.push(`${data.trip.startDate} → ${data.trip.endDate}`)
  }

  const stats = data.recap ?? []
  if (stats.length === 0) {
    lines.push('Wala pang data. Sayang.')
    return lines.join('\n')
  }

  for (const s of stats) {
    // Suppress stats whose label clearly represents a peso figure when
    // amounts are hidden. Heuristic: label contains "₱" or "peso"/"gastos".
    if (!opts.amounts && looksLikeMoney(s.label)) {
      lines.push(`${s.label}: (hidden)`)
    } else {
      lines.push(`${s.label}: ${s.value}`)
    }
  }
  return lines.join('\n')
}

// ── helpers ──────────────────────────────────────────────────────────────
function nameLookup(members: ShareMember[]): (id: string) => string {
  const m = new Map(members.map(x => [x.profileId, x.displayName]))
  return (id: string) => m.get(id) ?? '???'
}

function looksLikeMoney(label: string): boolean {
  const l = label.toLowerCase()
  return (
    l.includes('₱') ||
    l.includes('peso') ||
    l.includes('gastos') ||
    l.includes('spent')
  )
}
