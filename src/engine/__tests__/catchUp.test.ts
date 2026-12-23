import { describe, it, expect } from 'vitest'
import {
  buildCatchUp,
  type ActivityItem,
  type MentionItem,
  type DueItem
} from '../catchUp'

const USER = 'u-me'

const makeActivity = (
  id: string,
  category: ActivityItem['category'],
  createdAt: string,
  actorId = 'u-other'
): ActivityItem => ({
  id,
  tripId: 't-1',
  category,
  createdAt,
  actorId,
  title: `${category} ${id}`
})

const makeMention = (id: string, createdAt: string): MentionItem => ({
  id,
  messageId: `m-${id}`,
  createdAt,
  actorId: 'u-sender',
  excerpt: `...@me ${id}...`
})

const makeDue = (id: string, dueAt: string): DueItem => ({
  id,
  settlementId: `s-${id}`,
  amountCentavos: 100_00,
  dueAt,
  counterpartyId: 'u-other'
})

describe('buildCatchUp', () => {
  it('empty inputs return empty groups', () => {
    const groups = buildCatchUp([], [], [], '2026-06-15T00:00:00Z', USER)
    expect(groups).toEqual({
      forYou: [],
      decisions: [],
      money: [],
      changes: [],
      totalCount: 0
    })
  })

  it('only mentions populate For you and nothing else', () => {
    const groups = buildCatchUp(
      [],
      [makeMention('1', '2026-06-15T10:00:00Z')],
      [],
      '2026-06-15T00:00:00Z',
      USER
    )
    expect(groups.forYou).toHaveLength(1)
    expect(groups.forYou[0]).toMatchObject({ kind: 'mention' })
    expect(groups.decisions).toHaveLength(0)
    expect(groups.money).toHaveLength(0)
    expect(groups.changes).toHaveLength(0)
    expect(groups.totalCount).toBe(1)
  })

  it('For you lists mentions newest-first, then dues soonest-first', () => {
    const groups = buildCatchUp(
      [],
      [
        makeMention('old', '2026-06-15T09:00:00Z'),
        makeMention('new', '2026-06-15T14:00:00Z')
      ],
      [
        makeDue('d-late', '2026-06-20T00:00:00Z'),
        makeDue('d-soon', '2026-06-16T00:00:00Z')
      ],
      '2026-06-15T00:00:00Z',
      USER
    )
    expect(
      groups.forYou.map(e => (e.kind === 'mention' ? e.item.id : e.item.id))
    ).toEqual(['new', 'old', 'd-soon', 'd-late'])
  })

  it('activity splits into decisions / money / changes; other dropped', () => {
    const groups = buildCatchUp(
      [
        makeActivity('a1', 'decision', '2026-06-15T10:00:00Z'),
        makeActivity('a2', 'money', '2026-06-15T11:00:00Z'),
        makeActivity('a3', 'change', '2026-06-15T12:00:00Z'),
        makeActivity('a4', 'other', '2026-06-15T13:00:00Z')
      ],
      [],
      [],
      '2026-06-15T00:00:00Z',
      USER
    )
    expect(groups.decisions.map(a => a.id)).toEqual(['a1'])
    expect(groups.money.map(a => a.id)).toEqual(['a2'])
    expect(groups.changes.map(a => a.id)).toEqual(['a3'])
    // 'other' dropped
    expect(groups.totalCount).toBe(3)
  })

  it('each bucket is newest-first', () => {
    const groups = buildCatchUp(
      [
        makeActivity('old', 'money', '2026-06-15T10:00:00Z'),
        makeActivity('new', 'money', '2026-06-15T13:00:00Z'),
        makeActivity('mid', 'money', '2026-06-15T12:00:00Z')
      ],
      [],
      [],
      '2026-06-15T00:00:00Z',
      USER
    )
    expect(groups.money.map(a => a.id)).toEqual(['new', 'mid', 'old'])
  })

  it('drops activity older than lastSeen', () => {
    const groups = buildCatchUp(
      [
        makeActivity('before', 'money', '2026-06-14T10:00:00Z'),
        makeActivity('after', 'money', '2026-06-15T10:00:00Z')
      ],
      [],
      [],
      '2026-06-15T00:00:00Z',
      USER
    )
    expect(groups.money.map(a => a.id)).toEqual(['after'])
  })

  it('drops activity the user triggered themselves', () => {
    const groups = buildCatchUp(
      [
        makeActivity('mine', 'money', '2026-06-15T10:00:00Z', USER),
        makeActivity('theirs', 'money', '2026-06-15T10:00:00Z', 'u-other')
      ],
      [],
      [],
      '2026-06-15T00:00:00Z',
      USER
    )
    expect(groups.money.map(a => a.id)).toEqual(['theirs'])
  })

  it('null lastSeen means "I have never caught up" — everything passes the cutoff', () => {
    const groups = buildCatchUp(
      [makeActivity('old', 'money', '2020-01-01T00:00:00Z')],
      [makeMention('m1', '2020-01-01T00:00:00Z')],
      [],
      null,
      USER
    )
    expect(groups.money).toHaveLength(1)
    expect(groups.forYou).toHaveLength(1)
  })

  it('lastSeen in the future (clock skew) → nothing passes', () => {
    const groups = buildCatchUp(
      [makeActivity('a', 'money', '2026-06-15T10:00:00Z')],
      [makeMention('m', '2026-06-15T10:00:00Z')],
      [],
      '2099-01-01T00:00:00Z',
      USER
    )
    expect(groups.totalCount).toBe(0)
  })
})
