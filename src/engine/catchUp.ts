// "What did I miss?" grouping engine (screen 5al).
//
// Takes everything that happened in a trip since the user last caught up,
// bins it into four tabs (For you, Decisions, Money, Changes) and keeps the
// grouping stable so the UI can render without further sorting.
//
// Pure — no supabase / network / timezone-aware formatters. The caller is
// responsible for having already fetched the raw rows from audit_log and
// friends.

export type ActivityCategory = 'decision' | 'money' | 'change' | 'other'

export interface ActivityItem {
  id: string
  tripId: string
  category: ActivityCategory
  createdAt: string // ISO
  actorId: string // profile that triggered the entry
  title: string // short human-readable; renderer uses this verbatim
}

export interface MentionItem {
  id: string
  messageId: string
  createdAt: string
  actorId: string
  excerpt: string // short slice of the message body around the @-mention
}

export interface DueItem {
  id: string
  settlementId: string
  amountCentavos: number
  dueAt: string
  counterpartyId: string
}

export interface CatchUpGroups {
  forYou: Array<ForYouEntry>
  decisions: ActivityItem[]
  money: ActivityItem[]
  changes: ActivityItem[]
  totalCount: number
}

export type ForYouEntry =
  | { kind: 'mention'; item: MentionItem }
  | { kind: 'due'; item: DueItem }

// Cap the feed before rendering. Anything older than lastSeen is skipped
// regardless. 500 is well past "attention span for one sitting".
const MAX_ITEMS = 500

export function buildCatchUp(
  activity: ActivityItem[],
  mentions: MentionItem[],
  dues: DueItem[],
  lastSeen: string | null,
  userId: string
): CatchUpGroups {
  const cutoff = lastSeen ? Date.parse(lastSeen) : 0

  // Only keep things newer than lastSeen. For activity, also drop entries the
  // user themselves triggered — "what did I miss" shouldn't include their own
  // actions. Mentions and dues target the user so they always pass through.
  const fresh = activity.filter(
    a => Date.parse(a.createdAt) > cutoff && a.actorId !== userId
  )

  const freshMentions = mentions.filter(m => Date.parse(m.createdAt) > cutoff)
  const freshDues = dues.filter(
    d => Date.parse(d.dueAt) > cutoff || cutoff === 0
  )

  // For you = mentions (newest first) then dues (soonest first). This is the
  // order the user is most likely to want to act on.
  const forYou: ForYouEntry[] = [
    ...freshMentions
      .slice()
      .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt))
      .map((m): ForYouEntry => ({ kind: 'mention', item: m })),
    ...freshDues
      .slice()
      .sort((a, b) => Date.parse(a.dueAt) - Date.parse(b.dueAt))
      .map((d): ForYouEntry => ({ kind: 'due', item: d }))
  ]

  // Category buckets, each newest-first.
  const byCategory = {
    decision: [] as ActivityItem[],
    money: [] as ActivityItem[],
    change: [] as ActivityItem[]
  }
  for (const a of fresh) {
    if (a.category === 'decision') byCategory.decision.push(a)
    else if (a.category === 'money') byCategory.money.push(a)
    else if (a.category === 'change') byCategory.change.push(a)
    // 'other' → not surfaced in the catch-up view
  }

  const newest = (arr: ActivityItem[]) =>
    arr
      .slice()
      .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt))

  const decisions = newest(byCategory.decision).slice(0, MAX_ITEMS)
  const money = newest(byCategory.money).slice(0, MAX_ITEMS)
  const changes = newest(byCategory.change).slice(0, MAX_ITEMS)

  return {
    forYou,
    decisions,
    money,
    changes,
    totalCount: forYou.length + decisions.length + money.length + changes.length
  }
}
