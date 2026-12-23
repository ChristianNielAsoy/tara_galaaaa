import { ref, computed } from 'vue'
import { supabase } from '@/boot/supabase'
import { useAuthStore } from '@/stores/auth'

// ── Types ──────────────────────────────────────────────────────────────────

export interface SlotCheckin {
  slot_id: string
  profile_id: string
  display_name: string
  checked_in_at: string
  checked_out_at: string | null
}

// Minimal slot projection (full slot lives in usePlan). Keeps this composable
// independent so the Today screen can mix check-ins with any slot source.
export interface CheckinSlot {
  id: string
  day_id: string
  arrival_time: string | null
  departure_time: string | null
}

// ── Composable ─────────────────────────────────────────────────────────────

export function useCheckins() {
  const checkins = ref<SlotCheckin[]>([])
  const loading = ref(false)
  const error = ref('')

  // Pulls every check-in for every slot in the trip (RLS already scopes to
  // trip members). The Today screen filters this by today's slots in memory.
  async function listForTrip(tripId: string) {
    loading.value = true
    error.value = ''

    const { data, error: sbError } = await supabase
      .from('slot_checkins')
      .select(`
        slot_id, profile_id, checked_in_at, checked_out_at,
        profiles(display_name),
        slot:itinerary_slots!inner(
          day:itinerary_days!inner(trip_id)
        )
      `)
      .eq('slot.day.trip_id', tripId)

    loading.value = false
    if (sbError) {
      error.value = sbError.message
      return
    }

    checkins.value = (data ?? []).map(row => {
      // Supabase nested select returns untyped — no static shape for joins.
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const p = (row as any).profiles
      return {
        slot_id: row.slot_id,
        profile_id: row.profile_id,
        display_name: p?.display_name ?? '?',
        checked_in_at: row.checked_in_at,
        checked_out_at: row.checked_out_at
      }
    })
  }

  async function checkIn(slotId: string): Promise<boolean> {
    const authStore = useAuthStore()
    if (!authStore.user) return false

    const { error: sbError } = await supabase
      .from('slot_checkins')
      .upsert({
        slot_id: slotId,
        profile_id: authStore.user.id,
        checked_in_at: new Date().toISOString(),
        checked_out_at: null
      })

    if (!sbError) {
      const existing = checkins.value.find(
        c => c.slot_id === slotId && c.profile_id === authStore.user!.id
      )
      const now = new Date().toISOString()
      if (existing) {
        existing.checked_in_at = now
        existing.checked_out_at = null
      } else {
        checkins.value.push({
          slot_id: slotId,
          profile_id: authStore.user.id,
          display_name: authStore.profile?.display_name ?? '?',
          checked_in_at: now,
          checked_out_at: null
        })
      }
    }
    return !sbError
  }

  async function checkOut(slotId: string): Promise<boolean> {
    const authStore = useAuthStore()
    if (!authStore.user) return false

    const now = new Date().toISOString()
    const { error: sbError } = await supabase
      .from('slot_checkins')
      .update({ checked_out_at: now })
      .eq('slot_id', slotId)
      .eq('profile_id', authStore.user.id)

    if (!sbError) {
      const existing = checkins.value.find(
        c => c.slot_id === slotId && c.profile_id === authStore.user!.id
      )
      if (existing) existing.checked_out_at = now
    }
    return !sbError
  }

  // ── Derived state ──────────────────────────────────────────────────────

  // The slot the current user is in RIGHT NOW: checked in but not checked out.
  // Pass the list of currently-active slot ids if you want to further scope.
  const currentSlotId = computed<string | null>(() => {
    const authStore = useAuthStore()
    const myId = authStore.user?.id
    if (!myId) return null
    const mine = checkins.value.find(
      c => c.profile_id === myId && !c.checked_out_at
    )
    return mine?.slot_id ?? null
  })

  // Given a `slotId`, who else from the group is also currently there.
  function peersInSlot(slotId: string): SlotCheckin[] {
    return checkins.value.filter(c => c.slot_id === slotId && !c.checked_out_at)
  }

  return {
    checkins,
    loading,
    error,
    listForTrip,
    checkIn,
    checkOut,
    currentSlotId,
    peersInSlot
  }
}
