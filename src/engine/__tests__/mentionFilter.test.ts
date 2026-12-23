import { describe, it, expect } from 'vitest'
import {
  mentionQueryAt,
  filterMentionMembers,
  EVERYONE,
  ORGANIZERS
} from '../mentionFilter'
import type { MentionMember } from '../mentions'

const members: MentionMember[] = [
  { profileId: 'p-bea', handle: 'bea', role: 'owner' },
  { profileId: 'p-kat', handle: 'kat', role: 'co_organizer' },
  { profileId: 'p-migs', handle: 'migs', role: 'member' },
  { profileId: 'p-pia', handle: 'pia', role: 'member' },
  { profileId: 'p-beatle', handle: 'beatle', role: 'member' },
  { profileId: 'p-jo', handle: 'jo', role: 'guest' }
]

describe('mentionQueryAt', () => {
  it('returns null outside any @ token', () => {
    expect(mentionQueryAt('hello world', 11)).toBeNull()
  })

  it('returns an empty prefix right after typing @', () => {
    expect(mentionQueryAt('hi @', 4)).toEqual({
      prefix: '',
      startIndex: 3,
      endIndex: 4
    })
  })

  it('captures the partial handle while typing', () => {
    expect(mentionQueryAt('hoy @be', 7)).toEqual({
      prefix: 'be',
      startIndex: 4,
      endIndex: 7
    })
  })

  it('does not trigger on an email', () => {
    expect(mentionQueryAt('migs@gmail.com', 14)).toBeNull()
  })

  it('triggers at start of line', () => {
    expect(mentionQueryAt('@k', 2)).toEqual({
      prefix: 'k',
      startIndex: 0,
      endIndex: 2
    })
  })

  it('triggers after a parenthesis', () => {
    expect(mentionQueryAt('(@bea', 5)).toEqual({
      prefix: 'bea',
      startIndex: 1,
      endIndex: 5
    })
  })

  it('caret before the @ token returns null', () => {
    // body "hi @bea", caret at index 2 (right after "hi")
    expect(mentionQueryAt('hi @bea', 2)).toBeNull()
  })

  it('stops the token at a space', () => {
    // "@bea foo", caret at end — the @-token already ended; should not match "foo"
    expect(mentionQueryAt('@bea foo', 8)).toBeNull()
  })
})

describe('filterMentionMembers', () => {
  it('empty prefix returns @everyone + @organizers + up to max members', () => {
    const result = filterMentionMembers(members, '', 6)
    expect(result[0]).toEqual(EVERYONE)
    expect(result[1]).toEqual(ORGANIZERS)
    expect(result).toHaveLength(6)
  })

  it('ranks prefix matches above substring matches', () => {
    const result = filterMentionMembers(members, 'be', 10)
    // Both "bea" and "beatle" start with "be"; no substring-only matches.
    const handles = result.map(m => m.handle)
    // specials not matched
    expect(handles).not.toContain('everyone')
    expect(handles).not.toContain('organizers')
    // bea sorts before beatle alphabetically within the same rank
    expect(handles.slice(0, 2)).toEqual(['bea', 'beatle'])
  })

  it('substring matches rank after prefix matches', () => {
    // 'at' is substring of "kat" and "beatle"; prefix match of neither.
    const result = filterMentionMembers(members, 'at', 10)
    const handles = result.map(m => m.handle)
    expect(handles).toEqual(expect.arrayContaining(['kat', 'beatle']))
    expect(handles).not.toContain('bea')
  })

  it('filters out unrelated members', () => {
    const result = filterMentionMembers(members, 'xyz', 10)
    // Specials still show if their handle doesn't start with the prefix? No
    // — "everyone".startsWith("xyz") is false, same for organizers.
    expect(result).toEqual([])
  })

  it('max parameter caps the list', () => {
    const result = filterMentionMembers(members, '', 3)
    expect(result).toHaveLength(3)
  })

  it('prefix "e" includes @everyone and matching members', () => {
    const result = filterMentionMembers(members, 'e', 10)
    expect(result).toContainEqual(EVERYONE)
  })

  it('is case-insensitive', () => {
    const upper = filterMentionMembers(members, 'BE', 10)
    const lower = filterMentionMembers(members, 'be', 10)
    expect(upper).toEqual(lower)
  })
})
