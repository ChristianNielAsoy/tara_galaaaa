import { ref } from 'vue'
import { supabase } from '@/boot/supabase'

// ── Types ──────────────────────────────────────────────────────────────────

export interface RideAssignment {
  profile_id: string
  display_name: string
  avatar_url: string | null
}

export interface TripRide {
  id: string
  trip_id: string
  label: string
  driver_profile_id: string | null
  driver_name: string | null
  capacity: number | null
  departure_time: string | null
  notes: string | null
  sort_order: number
  assignments: RideAssignment[]
}

export type CapacityCheck =
  | { ok: true }
  | { ok: false; reason: 'full'; passengers: number; capacity: number }

// ── Composable ─────────────────────────────────────────────────────────────

export function useRides() {
  const rides = ref<TripRide[]>([])
  const loading = ref(false)
  const error = ref('')

  async function listRides(tripId: string): Promise<void> {
    loading.value = true
    error.value = ''

    const { data, error: sbError } = await supabase
      .from('trip_rides')
      .select(`
        id, trip_id, label, driver_profile_id, capacity, departure_time,
        notes, sort_order,
        driver:profiles!trip_rides_driver_profile_id_fkey(display_name),
        trip_ride_assignments(
          profile_id,
          profiles(display_name, avatar_url)
        )
      `)
      .eq('trip_id', tripId)
      .order('sort_order', { ascending: true })
      .order('departure_time', { ascending: true, nullsFirst: false })

    loading.value = false

    if (sbError) {
      error.value = sbError.message
      rides.value = []
      return
    }
    rides.value = (data ?? []).map(mapRide)
  }

  async function addRide(
    tripId: string,
    label: string,
    opts: {
      driverProfileId?: string | null
      capacity?: number | null
      departureTime?: string | null
      notes?: string | null
      sortOrder?: number
    } = {}
  ): Promise<TripRide | null> {
    const row = {
      trip_id: tripId,
      label: label.trim(),
      driver_profile_id: opts.driverProfileId ?? null,
      capacity: opts.capacity ?? null,
      departure_time: opts.departureTime ?? null,
      notes: opts.notes?.trim() || null,
      sort_order: opts.sortOrder ?? 0
    }

    const { data, error: sbError } = await supabase
      .from('trip_rides')
      .insert(row)
      .select(`
        id, trip_id, label, driver_profile_id, capacity, departure_time,
        notes, sort_order,
        driver:profiles!trip_rides_driver_profile_id_fkey(display_name),
        trip_ride_assignments(
          profile_id,
          profiles(display_name, avatar_url)
        )
      `)
      .single()

    if (sbError || !data) {
      error.value = sbError?.message ?? ''
      return null
    }

    const ride = mapRide(data)
    rides.value.push(ride)
    return ride
  }

  async function updateRide(
    id: string,
    updates: Partial<
      Pick<
        TripRide,
        | 'label'
        | 'driver_profile_id'
        | 'capacity'
        | 'departure_time'
        | 'notes'
        | 'sort_order'
      >
    >
  ): Promise<boolean> {
    const patch: Record<string, unknown> = {}
    if (updates.label !== undefined) patch.label = updates.label.trim()
    if (updates.driver_profile_id !== undefined)
      patch.driver_profile_id = updates.driver_profile_id
    if (updates.capacity !== undefined) patch.capacity = updates.capacity
    if (updates.departure_time !== undefined)
      patch.departure_time = updates.departure_time
    if (updates.notes !== undefined) patch.notes = updates.notes?.trim() || null
    if (updates.sort_order !== undefined) patch.sort_order = updates.sort_order

    const { error: sbError } = await supabase
      .from('trip_rides')
      .update(patch)
      .eq('id', id)

    if (sbError) {
      error.value = sbError.message
      return false
    }

    const ride = rides.value.find(r => r.id === id)
    if (ride) Object.assign(ride, patch)
    return true
  }

  async function deleteRide(id: string): Promise<boolean> {
    const { error: sbError } = await supabase
      .from('trip_rides')
      .delete()
      .eq('id', id)

    if (sbError) {
      error.value = sbError.message
      return false
    }
    rides.value = rides.value.filter(r => r.id !== id)
    return true
  }

  function checkCapacity(rideId: string): CapacityCheck {
    const ride = rides.value.find(r => r.id === rideId)
    if (!ride || ride.capacity == null) return { ok: true }
    const passengers = ride.assignments.length
    if (passengers >= ride.capacity) {
      return { ok: false, reason: 'full', passengers, capacity: ride.capacity }
    }
    return { ok: true }
  }

  async function assignPassenger(
    rideId: string,
    profileId: string
  ): Promise<boolean> {
    const { error: sbError } = await supabase
      .from('trip_ride_assignments')
      .insert({ ride_id: rideId, profile_id: profileId })

    if (sbError) {
      error.value = sbError.message
      return false
    }

    const ride = rides.value.find(r => r.id === rideId)
    if (ride && !ride.assignments.some(a => a.profile_id === profileId)) {
      ride.assignments.push({
        profile_id: profileId,
        display_name: '',
        avatar_url: null
      })
    }
    return true
  }

  async function unassignPassenger(
    rideId: string,
    profileId: string
  ): Promise<boolean> {
    const { error: sbError } = await supabase
      .from('trip_ride_assignments')
      .delete()
      .eq('ride_id', rideId)
      .eq('profile_id', profileId)

    if (sbError) {
      error.value = sbError.message
      return false
    }

    const ride = rides.value.find(r => r.id === rideId)
    if (ride)
      ride.assignments = ride.assignments.filter(
        a => a.profile_id !== profileId
      )
    return true
  }

  function unassignedMembers(allProfileIds: string[]): string[] {
    const assigned = new Set<string>()
    for (const r of rides.value) {
      for (const a of r.assignments) assigned.add(a.profile_id)
    }
    return allProfileIds.filter(id => !assigned.has(id))
  }

  return {
    rides,
    loading,
    error,
    listRides,
    addRide,
    updateRide,
    deleteRide,
    assignPassenger,
    unassignPassenger,
    checkCapacity,
    unassignedMembers
  }
}

// ── Internal ───────────────────────────────────────────────────────────────

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function mapRide(row: any): TripRide {
  return {
    id: row.id,
    trip_id: row.trip_id,
    label: row.label,
    driver_profile_id: row.driver_profile_id ?? null,
    driver_name: row.driver?.display_name ?? null,
    capacity: row.capacity ?? null,
    departure_time: row.departure_time ?? null,
    notes: row.notes ?? null,
    sort_order: row.sort_order ?? 0,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    assignments: (row.trip_ride_assignments ?? []).map((a: any) => ({
      profile_id: a.profile_id,
      display_name: a.profiles?.display_name ?? 'Former member',
      avatar_url: a.profiles?.avatar_url ?? null
    }))
  }
}
