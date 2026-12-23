// Mention picker filter (screen 5af).
//
// Given a textarea body + caret position, decide whether the user is mid-way
// through typing an @-handle and, if so, which members best match the prefix
// they've typed so far.
//
// Pure — zero DOM / composable imports — so the component can show / hide the
// popover and the test suite can prove the prefix detection rules.

import type { MentionMember } from './mentions'

export interface MentionQuery {
  // The handle being typed, NOT including the leading '@'. Empty string means
  // the user just typed '@' and nothing else — list everyone.
  prefix: string
  // Range in the source body that the UI should replace when a member is
  // picked. Start is the '@'; end is the caret.
  startIndex: number
  endIndex: number
}

// Matches a trailing @ + word chars immediately before the caret.
// (?:^|[\s(]) ensures we don't match emails like foo@bar — there must be
// whitespace, a bracket, or the string start before the '@'.
const TRIGGER_RE = /(?:^|[\s(])@([\p{L}\p{N}_]*)$/u

/**
 * Returns the mention query the user is currently typing, or null if the caret
 * isn't inside an @-token. Use this to decide whether to show the picker.
 */
export function mentionQueryAt(
  body: string,
  caret: number
): MentionQuery | null {
  const upToCaret = body.slice(0, caret)
  const match = upToCaret.match(TRIGGER_RE)
  if (!match) return null

  const prefix = match[1] ?? ''
  const matchStart = match.index ?? 0
  // The '@' sits right before the captured group. Shift past the leading
  // boundary char when there was one.
  const atIndex = matchStart + match[0].lastIndexOf('@')

  return { prefix, startIndex: atIndex, endIndex: caret }
}

// Special pseudo-members shown at the top of the picker.
export const EVERYONE: MentionMember = {
  profileId: '__everyone__',
  handle: 'everyone',
  role: 'member'
}
export const ORGANIZERS: MentionMember = {
  profileId: '__organizers__',
  handle: 'organizers',
  role: 'owner'
}

/**
 * Filter + rank members for the picker. Prefix match wins over substring
 * match wins over no match. Case-insensitive. Includes @everyone +
 * @organizers at the top when the prefix matches them (or is empty).
 *
 * Returns a bounded list so the popover never scrolls off-screen.
 */
export function filterMentionMembers(
  members: MentionMember[],
  prefix: string,
  max = 6
): MentionMember[] {
  const p = prefix.toLowerCase()

  const specials: MentionMember[] = []
  if ('everyone'.startsWith(p)) specials.push(EVERYONE)
  if ('organizers'.startsWith(p)) specials.push(ORGANIZERS)

  const scored = members
    .map(m => ({ m, rank: matchRank(m.handle.toLowerCase(), p) }))
    .filter(x => x.rank >= 0)
    .sort((a, b) => a.rank - b.rank || a.m.handle.localeCompare(b.m.handle))
    .map(x => x.m)

  return [...specials, ...scored].slice(0, max)
}

// 0 = prefix match, 1 = substring match, -1 = no match
function matchRank(handle: string, prefix: string): number {
  if (prefix === '') return 0
  if (handle.startsWith(prefix)) return 0
  if (handle.includes(prefix)) return 1
  return -1
}
