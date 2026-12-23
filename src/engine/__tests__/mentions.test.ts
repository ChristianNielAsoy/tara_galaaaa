import { describe, it, expect } from 'vitest'
import { parseMentions, type MentionMember } from '../mentions'

const members: MentionMember[] = [
  { profileId: 'p-bea', handle: 'bea', role: 'owner' },
  { profileId: 'p-kat', handle: 'Kat', role: 'co_organizer' },
  { profileId: 'p-migs', handle: 'migs', role: 'member' },
  { profileId: 'p-pia', handle: 'pia', role: 'member' },
  { profileId: 'p-jo', handle: 'jo', role: 'guest' }
]

describe('parseMentions', () => {
  it('empty text returns []', () => {
    expect(parseMentions('', members)).toEqual([])
  })

  it('no @ returns []', () => {
    expect(parseMentions('kain tayo', members)).toEqual([])
  })

  it('unknown handle returns []', () => {
    expect(parseMentions('@ghost paasa', members)).toEqual([])
  })

  it('single handle', () => {
    expect(parseMentions('@bea pakibayad', members)).toEqual(['p-bea'])
  })

  it('handle match is case-insensitive', () => {
    expect(parseMentions('@KAT ka na bahala', members)).toEqual(['p-kat'])
    expect(parseMentions('@kat ka na bahala', members)).toEqual(['p-kat'])
  })

  it('duplicate mention returns id once', () => {
    expect(parseMentions('@bea @bea @bea', members)).toEqual(['p-bea'])
  })

  it('multiple distinct handles preserve first-seen order', () => {
    const result = parseMentions('@migs @kat @pia', members)
    expect(result).toEqual(['p-migs', 'p-kat', 'p-pia'])
  })

  it('@everyone expands to every member', () => {
    const result = parseMentions('@everyone leave by 5am', members)
    expect(result.sort()).toEqual(['p-bea', 'p-jo', 'p-kat', 'p-migs', 'p-pia'])
  })

  it('@organizers expands only to owner + co_organizer', () => {
    const result = parseMentions('@organizers please confirm rooms', members)
    expect(result.sort()).toEqual(['p-bea', 'p-kat'])
  })

  it('@everyone + named handle still de-duplicates', () => {
    const result = parseMentions('@everyone @bea', members)
    expect(result).toHaveLength(members.length)
    expect(new Set(result).size).toEqual(members.length)
  })

  it('handle embedded in punctuation', () => {
    expect(parseMentions('hoy (@bea), bayad!', members)).toEqual(['p-bea'])
  })

  it('bare @ at end of line is ignored', () => {
    expect(parseMentions('tara @', members)).toEqual([])
  })

  it('email-looking string does not match a handle', () => {
    // migs@gmail.com — @gmail is a handle lookup, not a mention of migs.
    expect(parseMentions('migs@gmail.com', members)).toEqual([])
  })

  it('unicode handles work', () => {
    const uni: MentionMember[] = [
      { profileId: 'p-café', handle: 'café', role: 'member' }
    ]
    expect(parseMentions('@café check this', uni)).toEqual(['p-café'])
  })
})
