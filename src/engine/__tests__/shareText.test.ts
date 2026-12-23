import { describe, it, expect } from 'vitest'
import { formatShare, formatPeso, type ShareData } from '../shareText'

const members = [
  { profileId: 'p-kat', displayName: 'Kat' },
  { profileId: 'p-bea', displayName: 'Bea' },
  { profileId: 'p-migs', displayName: 'Migs' }
]

const trip = {
  name: 'Baguio weekend',
  destination: 'Baguio',
  startDate: '2026-04-03',
  endDate: '2026-04-05'
}

describe('formatPeso', () => {
  it('whole pesos → no decimals', () => {
    expect(formatPeso(124_000)).toBe('₱1,240')
  })

  it('with cents → 2 decimals padded', () => {
    expect(formatPeso(124_050)).toBe('₱1,240.50')
    expect(formatPeso(1_005)).toBe('₱10.05')
  })

  it('zero', () => {
    expect(formatPeso(0)).toBe('₱0')
  })

  it('negative', () => {
    expect(formatPeso(-500_00)).toBe('-₱500')
  })

  it('large with thousands separator', () => {
    expect(formatPeso(1_234_567_00)).toBe('₱1,234,567')
  })
})

describe('formatShare — owe', () => {
  const data: ShareData = {
    trip,
    members,
    viewerId: 'p-kat',
    balances: [
      { fromId: 'p-kat', toId: 'p-bea', amountCentavos: 124_000 }, // Kat owes Bea 1240
      { fromId: 'p-migs', toId: 'p-kat', amountCentavos: 54_000 }, // Migs owes Kat 540
      { fromId: 'p-bea', toId: 'p-migs', amountCentavos: 30_000 } // not Kat's — skipped
    ]
  }

  it('amounts=true: golden Taglish string for Kat', () => {
    expect(formatShare('owe', data, { amounts: true })).toBe(
      '📒 Baguio weekend — Utang ko / Utang sa akin\n' +
        '→ Bea: ₱1,240\n' +
        '← Migs: ₱540'
    )
  })

  it('amounts=false replaces every peso with "may utang"', () => {
    const out = formatShare('owe', data, { amounts: false })
    expect(out).toBe(
      '📒 Baguio weekend — Utang ko / Utang sa akin\n' +
        '→ Bea: may utang\n' +
        '← Migs: may utang'
    )
    expect(out).not.toMatch(/₱/)
  })

  it('no utang → upbeat empty state', () => {
    const empty: ShareData = { trip, members, viewerId: 'p-kat', balances: [] }
    expect(formatShare('owe', empty, { amounts: true })).toContain(
      'Walang utang'
    )
  })
})

describe('formatShare — balances', () => {
  const data: ShareData = {
    trip,
    members,
    balances: [
      { fromId: 'p-kat', toId: 'p-bea', amountCentavos: 124_000 },
      { fromId: 'p-migs', toId: 'p-bea', amountCentavos: 54_000 }
    ]
  }

  it('amounts=true', () => {
    expect(formatShare('balances', data, { amounts: true })).toBe(
      '💸 Baguio weekend — Balance\n' +
        'Kat → Bea: ₱1,240\n' +
        'Migs → Bea: ₱540'
    )
  })

  it('amounts=false has no ₱ anywhere', () => {
    const out = formatShare('balances', data, { amounts: false })
    expect(out).not.toMatch(/₱/)
    expect(out).toContain('Kat → Bea: may utang')
  })

  it('empty balances → "Patas lahat"', () => {
    const empty: ShareData = { trip, members, balances: [] }
    expect(formatShare('balances', empty, { amounts: true })).toContain(
      'Patas lahat'
    )
  })
})

describe('formatShare — itinerary', () => {
  it('golden layout with days + bulleted items', () => {
    const data: ShareData = {
      trip,
      members,
      itinerary: [
        {
          dayLabel: 'Day 1 · Sat Apr 3',
          items: [
            '9:00 · Breakfast at Cafe by the Ruins',
            '14:00 · Burnham Park'
          ]
        },
        { dayLabel: 'Day 2 · Sun Apr 4', items: ['7:00 · Mines View'] }
      ]
    }
    expect(formatShare('itinerary', data, { amounts: true })).toBe(
      '🗺️ Baguio weekend — Baguio\n' +
        '\n' +
        'Day 1 · Sat Apr 3\n' +
        '  • 9:00 · Breakfast at Cafe by the Ruins\n' +
        '  • 14:00 · Burnham Park\n' +
        '\n' +
        'Day 2 · Sun Apr 4\n' +
        '  • 7:00 · Mines View'
    )
  })

  it('no destination → shorter header', () => {
    const data: ShareData = {
      trip: { ...trip, destination: null },
      members,
      itinerary: []
    }
    expect(formatShare('itinerary', data, { amounts: true })).toContain(
      '🗺️ Baguio weekend\n'
    )
  })
})

describe('formatShare — recap', () => {
  const data: ShareData = {
    trip,
    members,
    recap: [
      { label: 'Days', value: '3' },
      { label: 'Gastos', value: '₱24,500' },
      { label: 'Total spent (₱)', value: '₱24,500' },
      { label: 'Photos', value: '42' }
    ]
  }

  it('amounts=true keeps everything', () => {
    const out = formatShare('recap', data, { amounts: true })
    expect(out).toContain('Days: 3')
    expect(out).toContain('Gastos: ₱24,500')
    expect(out).toContain('Photos: 42')
  })

  it('amounts=false hides money-shaped labels, keeps others', () => {
    const out = formatShare('recap', data, { amounts: false })
    expect(out).toContain('Days: 3')
    expect(out).toContain('Photos: 42')
    expect(out).toContain('Gastos: (hidden)')
    expect(out).toContain('Total spent (₱): (hidden)')
    expect(out).not.toMatch(/₱24,500/)
  })
})
