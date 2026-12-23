// Parses @-mentions out of a chat message body and expands group tokens
// (@everyone, @organizers) into real profile ids. Pure — no network.
//
// Rules:
//   * @everyone  → every member of the trip.
//   * @organizers → every member with role 'owner' or 'co_organizer'.
//   * @<handle>  → the member whose handle matches case-insensitively.
//   * Each profile id is returned at most once.
//   * The @-handle is captured by the first stretch of word chars after @
//     (unicode letters + digits + underscore). Leading '@' at EOL is ignored.

export interface MentionMember {
  profileId: string
  handle: string
  role: 'owner' | 'co_organizer' | 'member' | 'guest'
}

const TOKEN_RE = /@([\p{L}\p{N}_]+)/gu

export function parseMentions(
  text: string,
  members: MentionMember[]
): string[] {
  if (!text) return []

  // Index members by lowercased handle for O(1) lookup. Last-write wins for
  // duplicate handles, which is fine — upstream enforces handle uniqueness.
  const byHandle = new Map<string, MentionMember>()
  for (const m of members) byHandle.set(m.handle.toLowerCase(), m)

  const result = new Set<string>()
  const matches = text.matchAll(TOKEN_RE)

  for (const match of matches) {
    const token = (match[1] ?? '').toLowerCase()
    if (!token) continue

    if (token === 'everyone') {
      for (const m of members) result.add(m.profileId)
      continue
    }

    if (token === 'organizers') {
      for (const m of members) {
        if (m.role === 'owner' || m.role === 'co_organizer')
          result.add(m.profileId)
      }
      continue
    }

    const hit = byHandle.get(token)
    if (hit) result.add(hit.profileId)
  }

  return [...result]
}
