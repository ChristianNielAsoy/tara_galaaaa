import { ref } from 'vue'
import { supabase } from '@/boot/supabase'

// ── Types ──────────────────────────────────────────────────────────────────

export interface RoomAssignment {
  profile_id: string
  display_name: string
  avatar_url: string | null
}

export interface TripRoom {
  id: string
  trip_id: string
  label: string
  capacity: number | null
  notes: string | null
  sort_order: number
  assignments: RoomAssignment[]
}

export type CapacityCheck =
  | { ok: true }
  | { ok: false; reason: 'full'; occupancy: number; capacity: number }

// ── Composable ─────────────────────────────────────────────────────────────

export function useRooms() {
  const rooms = ref<TripRoom[]>([])
  const loading = ref(false)
  const error = ref('')

  async function listRooms(tripId: string): Promise<void> {
    loading.value = true
    error.value = ''

    const { data, error: sbError } = await supabase
      .from('trip_rooms')
      .select(`
        id, trip_id, label, capacity, notes, sort_order,
        trip_room_assignments(
          profile_id,
          profiles(display_name, avatar_url)
        )
      `)
      .eq('trip_id', tripId)
      .order('sort_order', { ascending: true })
      .order('label', { ascending: true })

    loading.value = false

    if (sbError) {
      error.value = sbError.message
      rooms.value = []
      return
    }
    rooms.value = (data ?? []).map(mapRoom)
  }

  async function addRoom(
    tripId: string,
    label: string,
    capacity: number | null,
    notes: string | null,
    sortOrder = 0
  ): Promise<TripRoom | null> {
    const row = {
      trip_id: tripId,
      label: label.trim(),
      capacity,
      notes: notes?.trim() || null,
      sort_order: sortOrder
    }

    const { data, error: sbError } = await supabase
      .from('trip_rooms')
      .insert(row)
      .select(`
        id, trip_id, label, capacity, notes, sort_order,
        trip_room_assignments(
          profile_id,
          profiles(display_name, avatar_url)
        )
      `)
      .single()

    if (sbError || !data) {
      error.value = sbError?.message ?? ''
      return null
    }

    const room = mapRoom(data)
    rooms.value.push(room)
    return room
  }

  async function updateRoom(
    id: string,
    updates: Partial<
      Pick<TripRoom, 'label' | 'capacity' | 'notes' | 'sort_order'>
    >
  ): Promise<boolean> {
    const patch: Record<string, unknown> = {}
    if (updates.label !== undefined) patch.label = updates.label.trim()
    if (updates.capacity !== undefined) patch.capacity = updates.capacity
    if (updates.notes !== undefined) patch.notes = updates.notes?.trim() || null
    if (updates.sort_order !== undefined) patch.sort_order = updates.sort_order

    const { error: sbError } = await supabase
      .from('trip_rooms')
      .update(patch)
      .eq('id', id)

    if (sbError) {
      error.value = sbError.message
      return false
    }

    const room = rooms.value.find(r => r.id === id)
    if (room) Object.assign(room, patch)
    return true
  }

  async function deleteRoom(id: string): Promise<boolean> {
    const { error: sbError } = await supabase
      .from('trip_rooms')
      .delete()
      .eq('id', id)

    if (sbError) {
      error.value = sbError.message
      return false
    }
    rooms.value = rooms.value.filter(r => r.id !== id)
    return true
  }

  // Capacity is advisory — we warn in the composable, not via a DB trigger,
  // so the UI can show a friendly "Villa A Room 1 is full" nudge and still
  // let the organizer force-assign if they want.
  function checkCapacity(roomId: string): CapacityCheck {
    const room = rooms.value.find(r => r.id === roomId)
    if (!room || room.capacity == null) return { ok: true }
    const occupancy = room.assignments.length
    if (occupancy >= room.capacity) {
      return { ok: false, reason: 'full', occupancy, capacity: room.capacity }
    }
    return { ok: true }
  }

  async function assignMember(
    roomId: string,
    profileId: string
  ): Promise<boolean> {
    const { error: sbError } = await supabase
      .from('trip_room_assignments')
      .insert({ room_id: roomId, profile_id: profileId })

    if (sbError) {
      error.value = sbError.message
      return false
    }

    // Local state: pull display_name lazily — UI usually already has it.
    const room = rooms.value.find(r => r.id === roomId)
    if (room && !room.assignments.some(a => a.profile_id === profileId)) {
      room.assignments.push({
        profile_id: profileId,
        display_name: '',
        avatar_url: null
      })
    }
    return true
  }

  async function unassignMember(
    roomId: string,
    profileId: string
  ): Promise<boolean> {
    const { error: sbError } = await supabase
      .from('trip_room_assignments')
      .delete()
      .eq('room_id', roomId)
      .eq('profile_id', profileId)

    if (sbError) {
      error.value = sbError.message
      return false
    }

    const room = rooms.value.find(r => r.id === roomId)
    if (room) {
      room.assignments = room.assignments.filter(
        a => a.profile_id !== profileId
      )
    }
    return true
  }

  // "Who hasn't been placed in any room yet" — fed the trip's member list by the UI.
  function unassignedMembers(allProfileIds: string[]): string[] {
    const assigned = new Set<string>()
    for (const r of rooms.value) {
      for (const a of r.assignments) assigned.add(a.profile_id)
    }
    return allProfileIds.filter(id => !assigned.has(id))
  }

  return {
    rooms,
    loading,
    error,
    listRooms,
    addRoom,
    updateRoom,
    deleteRoom,
    assignMember,
    unassignMember,
    checkCapacity,
    unassignedMembers
  }
}

// ── Internal ───────────────────────────────────────────────────────────────

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function mapRoom(row: any): TripRoom {
  return {
    id: row.id,
    trip_id: row.trip_id,
    label: row.label,
    capacity: row.capacity ?? null,
    notes: row.notes ?? null,
    sort_order: row.sort_order ?? 0,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    assignments: (row.trip_room_assignments ?? []).map((a: any) => ({
      profile_id: a.profile_id,
      display_name: a.profiles?.display_name ?? 'Former member',
      avatar_url: a.profiles?.avatar_url ?? null
    }))
  }
}
