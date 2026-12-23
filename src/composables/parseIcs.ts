// 7e — Minimal RFC 5545 .ics parser.
//
// Reverse of the hand-rolled exporter in `pages/trip/RecapPage.vue`. We
// only need the fields an itinerary slot cares about: SUMMARY, LOCATION,
// DTSTART, DTEND, DESCRIPTION. Nothing recurrence-related (barkada trips
// are one-shot events).
//
// No new dependency. ~120 lines.

export interface ParsedIcsEvent {
  summary: string
  location: string | null
  description: string | null
  startIso: string // ISO datetime, UTC if source was Z
  endIso: string | null
  dateOnly: boolean // true if DTSTART was VALUE=DATE (whole-day)
}

export interface ParseIcsResult {
  events: ParsedIcsEvent[]
  errors: string[] // per-event parse errors; bad events are skipped
}

// ── Line unfolding ─────────────────────────────────────────────────────
// RFC 5545 §3.1: lines over 75 octets are split with CRLF + single space/tab.
// Join those back together before field splitting.
function unfoldLines(src: string): string[] {
  const raw = src.replace(/\r\n/g, '\n').split('\n')
  const out: string[] = []
  for (const line of raw) {
    if (line.startsWith(' ') || line.startsWith('\t')) {
      if (out.length > 0) out[out.length - 1] += line.slice(1)
    } else {
      out.push(line)
    }
  }
  return out
}

// ── Escape decoding (§3.3.11) ──────────────────────────────────────────
function unescape(text: string): string {
  return text
    .replace(/\\n/gi, '\n')
    .replace(/\\,/g, ',')
    .replace(/\\;/g, ';')
    .replace(/\\\\/g, '\\')
}

// ── DTSTART / DTEND decoding ───────────────────────────────────────────
// Accepts:
//   DTSTART:20261223T093000Z          → UTC datetime
//   DTSTART;TZID=Asia/Manila:20261223T093000
//                                     → floating; treat as local
//   DTSTART;VALUE=DATE:20261223       → whole-day
function parseDateField(
  params: Record<string, string>,
  raw: string
): { iso: string; dateOnly: boolean } | null {
  const isDateOnly = params['VALUE'] === 'DATE' || /^\d{8}$/.test(raw)

  if (isDateOnly) {
    const m = raw.match(/^(\d{4})(\d{2})(\d{2})$/)
    if (!m) return null
    return { iso: `${m[1]}-${m[2]}-${m[3]}`, dateOnly: true }
  }

  const m = raw.match(/^(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})(\d{2})(Z)?$/)
  if (!m) return null
  const [, y, mo, d, h, mi, s, z] = m
  const iso = `${y}-${mo}-${d}T${h}:${mi}:${s}${z ? 'Z' : ''}`
  return { iso, dateOnly: false }
}

// ── Main parse ─────────────────────────────────────────────────────────

export function parseIcs(src: string): ParseIcsResult {
  const lines = unfoldLines(src)
  const events: ParsedIcsEvent[] = []
  const errors: string[] = []

  let current: Partial<ParsedIcsEvent> | null = null

  for (const line of lines) {
    if (!line) continue

    if (line === 'BEGIN:VEVENT') {
      current = {}
      continue
    }
    if (line === 'END:VEVENT') {
      if (current && current.summary && current.startIso) {
        events.push({
          summary: current.summary,
          location: current.location ?? null,
          description: current.description ?? null,
          startIso: current.startIso,
          endIso: current.endIso ?? null,
          dateOnly: current.dateOnly ?? false
        })
      } else if (current) {
        errors.push('Skipped event: missing SUMMARY or DTSTART')
      }
      current = null
      continue
    }

    if (!current) continue

    // Split "KEY;PARAM=VAL;PARAM2=VAL2:value" into key, params, value
    const colon = line.indexOf(':')
    if (colon < 0) continue
    const left = line.slice(0, colon)
    const value = line.slice(colon + 1)

    const parts = left.split(';')
    const key = parts[0].toUpperCase()
    const params: Record<string, string> = {}
    for (let i = 1; i < parts.length; i++) {
      const eq = parts[i].indexOf('=')
      if (eq < 0) continue
      params[parts[i].slice(0, eq).toUpperCase()] = parts[i].slice(eq + 1)
    }

    if (key === 'SUMMARY') current.summary = unescape(value)
    else if (key === 'LOCATION') current.location = unescape(value)
    else if (key === 'DESCRIPTION') current.description = unescape(value)
    else if (key === 'DTSTART') {
      const parsed = parseDateField(params, value)
      if (parsed) {
        current.startIso = parsed.iso
        current.dateOnly = parsed.dateOnly
      }
    } else if (key === 'DTEND') {
      const parsed = parseDateField(params, value)
      if (parsed) current.endIso = parsed.iso
    }
  }

  return { events, errors }
}
