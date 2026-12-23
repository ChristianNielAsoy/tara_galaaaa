import { ref } from 'vue'
import { supabase } from '@/boot/supabase'

// ── Types ──────────────────────────────────────────────────────────────────

export interface YearlyRollup {
  year: number
  trip_count: number
  days_away: number
  total_centavos: number
  biggest_trip: { id: string; name: string; total_centavos: number } | null
  places_count: number
}

export interface OpenBalance {
  from_id: string
  to_id: string
  net_centavos: number // positive → `from_id` owes `to_id`; negative → other way
  settlement_count: number
  oldest_created_at: string | null
}

export interface TripAwards {
  biggest_planner: {
    profile_id: string
    display_name: string
    slot_count: number
  } | null
  umaabsent: {
    profile_id: string
    display_name: string
    checkin_rate: number
  } | null
  alalay: {
    profile_id: string
    display_name: string
    abono_count: number
  } | null
}

export interface OnThisDayCard {
  trip_id: string
  trip_name: string
  destination: string | null
  anniversary_label: string // e.g. "2 years ago today"
  date: string // ISO
}

// ── Composable ─────────────────────────────────────────────────────────────

export function useCrossTripMemory() {
  const loading = ref(false)
  const error = ref('')

  // ── Yearly rollup for a barkada ───────────────────────────────────────

  async function yearlyRollup(
    barkadaId: string,
    year: number
  ): Promise<YearlyRollup> {
    loading.value = true
    error.value = ''

    const yearStart = `${year}-01-01`
    const yearEnd = `${year}-12-31`

    // Pull trips for this barkada whose itinerary intersects the year. We lean
    // on itinerary_days (trips have no first-class start/end columns) via a
    // nested select; each trip's day list is filtered to the target year.
    const { data: trips, error: sbError } = await supabase
      .from('trips')
      .select(`
        id, name, destination, created_at,
        itinerary_days(date),
        expenses(amount_centavos, is_deleted, expense_date),
        places(id)
      `)
      .eq('barkada_id', barkadaId)

    loading.value = false
    if (sbError) {
      error.value = sbError.message
      return emptyRollup(year)
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const rows = (trips ?? []) as any[]

    let tripCount = 0
    let daysAway = 0
    let totalCentavos = 0
    const placeIds = new Set<string>()
    let biggest: YearlyRollup['biggest_trip'] = null

    for (const t of rows) {
      const days = (t.itinerary_days ?? [])
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        .map((d: any) => d.date as string)
        .filter((d: string) => d >= yearStart && d <= yearEnd)

      // Fallback for trips with no itinerary yet: use created_at if it falls
      // in the target year. Days-away = 0 in that case.
      const createdInYear =
        typeof t.created_at === 'string' &&
        t.created_at >= yearStart &&
        t.created_at <= `${yearEnd}T23:59:59Z`

      if (days.length === 0 && !createdInYear) continue
      tripCount++
      daysAway += days.length

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const tripTotal = (t.expenses ?? [])
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        .filter(
          (e: any) =>
            !e.is_deleted &&
            typeof e.expense_date === 'string' &&
            e.expense_date >= yearStart &&
            e.expense_date <= yearEnd
        )
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        .reduce(
          (sum: number, e: any) => sum + Number(e.amount_centavos ?? 0),
          0
        )
      totalCentavos += tripTotal

      if (!biggest || tripTotal > biggest.total_centavos) {
        biggest = { id: t.id, name: t.name, total_centavos: tripTotal }
      }
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      for (const p of t.places ?? []) placeIds.add(p.id as string)
    }

    return {
      year,
      trip_count: tripCount,
      days_away: daysAway,
      total_centavos: totalCentavos,
      biggest_trip: biggest,
      places_count: placeIds.size
    }
  }

  // ── Open running balance between two people across all trips ─────────
  // Pulls every pending/paid-not-verified settlement involving both ids
  // (direction-agnostic) and nets them. `kind='abono'` rows count the same
  // as computed expense settlements — a loan is still an open balance.

  async function openBalanceAcross(
    profileId: string,
    otherProfileId: string
  ): Promise<OpenBalance> {
    const { data, error: sbError } = await supabase
      .from('settlements')
      .select('from_id, to_id, amount_centavos, created_at, status')
      .in('status', ['pending', 'paid'])
      .or(
        `and(from_id.eq.${profileId},to_id.eq.${otherProfileId}),` +
          `and(from_id.eq.${otherProfileId},to_id.eq.${profileId})`
      )

    if (sbError) {
      error.value = sbError.message
      return {
        from_id: profileId,
        to_id: otherProfileId,
        net_centavos: 0,
        settlement_count: 0,
        oldest_created_at: null
      }
    }

    let net = 0
    let oldest: string | null = null
    for (const row of data ?? []) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const r = row as any
      const amt = Number(r.amount_centavos ?? 0)
      // Positive = `profileId` owes `otherProfileId`.
      if (r.from_id === profileId) net += amt
      else net -= amt
      if (!oldest || r.created_at < oldest) oldest = r.created_at
    }

    return {
      from_id: profileId,
      to_id: otherProfileId,
      net_centavos: net,
      settlement_count: (data ?? []).length,
      oldest_created_at: oldest
    }
  }

  // ── Awards across a set of trips ─────────────────────────────────────

  async function tripAwards(tripIds: string[]): Promise<TripAwards> {
    if (tripIds.length === 0) {
      return { biggest_planner: null, umaabsent: null, alalay: null }
    }

    // Three queries in parallel — cheaper than one mega join, and each table
    // is already indexed by trip/day.
    const [{ data: slots }, { data: checkins }, { data: settlements }] =
      await Promise.all([
        supabase
          .from('itinerary_slots')
          .select(
            'created_by, itinerary_days!inner(trip_id), profiles!itinerary_slots_created_by_fkey(display_name)'
          )
          .in('itinerary_days.trip_id', tripIds),
        supabase
          .from('slot_checkins')
          .select(
            'profile_id, slot_id, itinerary_slots!inner(itinerary_days!inner(trip_id))'
          )
          .in('itinerary_slots.itinerary_days.trip_id', tripIds),
        supabase
          .from('settlements')
          .select('to_id, kind, profiles!settlements_to_id_fkey(display_name)')
          .in('trip_id', tripIds)
          .eq('kind', 'abono')
      ])

    // ── biggest_planner = most slots created across these trips ─────────
    const plannerCounts = new Map<string, { name: string; count: number }>()
    for (const row of slots ?? []) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const r = row as any
      if (!r.created_by) continue
      const name = r.profiles?.display_name ?? 'Former member'
      const prev = plannerCounts.get(r.created_by) ?? { name, count: 0 }
      prev.count++
      prev.name = name
      plannerCounts.set(r.created_by, prev)
    }
    let biggestPlanner: TripAwards['biggest_planner'] = null
    for (const [pid, info] of plannerCounts) {
      if (!biggestPlanner || info.count > biggestPlanner.slot_count) {
        biggestPlanner = {
          profile_id: pid,
          display_name: info.name,
          slot_count: info.count
        }
      }
    }

    // ── umaabsent = lowest check-in rate across these trips ─────────────
    // slot_total = unique slots seen for tripIds; perSlots = unique slots the
    // person could have checked into (we use the same denominator here for
    // simplicity — anyone *could* check into any slot).
    const uniqueSlotIds = new Set<string>()
    for (const row of checkins ?? []) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      uniqueSlotIds.add((row as any).slot_id as string)
    }
    // Need the total universe of slots — re-use the slots query above.
    const totalSlots = (slots ?? []).length
    const checkinsByProfile = new Map<string, number>()
    for (const row of checkins ?? []) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const r = row as any
      checkinsByProfile.set(
        r.profile_id,
        (checkinsByProfile.get(r.profile_id) ?? 0) + 1
      )
    }
    let umaabsent: TripAwards['umaabsent'] = null
    if (totalSlots > 0 && checkinsByProfile.size > 0) {
      for (const [pid, count] of checkinsByProfile) {
        const rate = count / totalSlots
        if (!umaabsent || rate < umaabsent.checkin_rate) {
          umaabsent = { profile_id: pid, display_name: pid, checkin_rate: rate }
        }
      }
      // Pull the display name from the planner map if available; else resolve
      // in a single extra query against profiles.
      if (umaabsent) {
        const hit = plannerCounts.get(umaabsent.profile_id)
        if (hit) umaabsent.display_name = hit.name
        else {
          const { data: p } = await supabase
            .from('profiles')
            .select('display_name')
            .eq('id', umaabsent.profile_id)
            .maybeSingle()
          umaabsent.display_name =
            (p?.display_name as string) ?? 'Former member'
        }
      }
    }

    // ── alalay = most abonos (to_id, since receiver = lender) ───────────
    const alalayCounts = new Map<string, { name: string; count: number }>()
    for (const row of settlements ?? []) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const r = row as any
      const name = r.profiles?.display_name ?? 'Former member'
      const prev = alalayCounts.get(r.to_id) ?? { name, count: 0 }
      prev.count++
      prev.name = name
      alalayCounts.set(r.to_id, prev)
    }
    let alalay: TripAwards['alalay'] = null
    for (const [pid, info] of alalayCounts) {
      if (!alalay || info.count > alalay.abono_count) {
        alalay = {
          profile_id: pid,
          display_name: info.name,
          abono_count: info.count
        }
      }
    }

    return { biggest_planner: biggestPlanner, umaabsent, alalay }
  }

  // ── "On this day" nostalgia feed ─────────────────────────────────────
  // Returns trips the profile was a member of whose itinerary intersects
  // today's calendar day (month-day match, any year). Pure client-side —
  // we pull once and filter in-memory, since the match is a function of
  // month/day not a cheap WHERE clause.

  async function onThisDay(
    profileId: string,
    today: Date = new Date()
  ): Promise<OnThisDayCard[]> {
    const mm = String(today.getMonth() + 1).padStart(2, '0')
    const dd = String(today.getDate()).padStart(2, '0')
    const needle = `-${mm}-${dd}`

    const { data, error: sbError } = await supabase
      .from('trip_members')
      .select(`
        trip_id,
        trips!inner(id, name, destination, created_at,
          itinerary_days(date))
      `)
      .eq('profile_id', profileId)
      .eq('is_active', true)

    if (sbError) {
      error.value = sbError.message
      return []
    }

    const out: OnThisDayCard[] = []
    const nowYear = today.getFullYear()

    for (const row of data ?? []) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const t = (row as any).trips
      if (!t) continue
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const dates = ((t.itinerary_days ?? []) as any[]).map(
        d => d.date as string
      )
      const hit = dates.find(
        d => d.endsWith(needle) && d < `${nowYear}-${mm}-${dd}`
      )
      if (!hit) continue
      const hitYear = Number(hit.slice(0, 4))
      const yearsAgo = nowYear - hitYear
      out.push({
        trip_id: t.id as string,
        trip_name: t.name as string,
        destination: (t.destination as string | null) ?? null,
        anniversary_label:
          yearsAgo === 1 ? '1 year ago today' : `${yearsAgo} years ago today`,
        date: hit
      })
    }

    // Most recent anniversary first.
    out.sort((a, b) => (a.date < b.date ? 1 : -1))
    return out
  }

  return {
    loading,
    error,
    yearlyRollup,
    openBalanceAcross,
    tripAwards,
    onThisDay
  }
}

// ── Internal ───────────────────────────────────────────────────────────────

function emptyRollup(year: number): YearlyRollup {
  return {
    year,
    trip_count: 0,
    days_away: 0,
    total_centavos: 0,
    biggest_trip: null,
    places_count: 0
  }
}
