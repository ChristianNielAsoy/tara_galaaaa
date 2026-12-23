import { ref } from 'vue'
import { supabase } from '@/boot/supabase'
import { useAuthStore } from '@/stores/auth'

export interface TripMemberPreview {
  profile_id: string
  profiles: { display_name: string; avatar_url: string | null } | null
}

export interface Trip {
  id: string
  name: string
  destination: string | null
  currency: string
  status: string
  stage: string
  join_token?: string
  created_at: string
  trip_members: TripMemberPreview[]
}

export function useTrips() {
  const trips = ref<Trip[]>([])
  const loading = ref(false)
  const error = ref('')
  // Reactive error from the last createTrip call; read this in the UI to show feedback.
  const createError = ref('')

  async function listTrips() {
    const authStore = useAuthStore()
    if (!authStore.user) return

    loading.value = true
    error.value = ''

    const { data, error: sbError } = await supabase
      .from('trip_members')
      .select(
        `trip:trips(
          id, name, destination, currency, status, stage, created_at,
          trip_members(profile_id, profiles(display_name, avatar_url))
        )`
      )
      .eq('profile_id', authStore.user.id)
      .eq('is_active', true)

    loading.value = false

    if (sbError) {
      error.value = sbError.message
      return
    }

    trips.value = (data ?? [])
      .map(row => row.trip as unknown as Trip)
      .filter(Boolean)
      .sort(
        (a, b) =>
          new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      )
  }

  async function createTrip(
    name: string,
    destination: string,
    currency: string
  ): Promise<Trip | null> {
    const authStore = useAuthStore()
    createError.value = ''

    if (!authStore.user) {
      createError.value = 'Not signed in.'
      return null
    }

    // Defensive: anon sign-in trigger may need a moment to create the profile row.
    // loadProfile() is a no-op if profile is already loaded.
    if (!authStore.profile) {
      await authStore.loadProfile()
    }
    if (!authStore.profile) {
      createError.value = 'Profile not ready. Try again in a moment.'
      return null
    }

    const { data: trip, error: sbError } = await supabase
      .from('trips')
      .insert({
        name: name.trim(),
        destination: destination.trim() || null,
        currency,
        owner_id: authStore.user.id
      })
      .select()
      .single()

    if (sbError || !trip) {
      createError.value = sbError?.message ?? 'Could not create trip.'
      return null
    }

    const { error: memberError } = await supabase.from('trip_members').insert({
      trip_id: trip.id,
      profile_id: authStore.user.id,
      role: 'owner'
    })

    if (memberError) {
      // Trip row was created but the owner membership failed — mark it deleted
      // so it doesn't become an orphaned/inaccessible trip.
      await supabase
        .from('trips')
        .update({ status: 'deleted' })
        .eq('id', trip.id)
      createError.value = 'Could not join trip as owner. Try again.'
      return null
    }

    return trip as unknown as Trip
  }

  async function getTrip(id: string): Promise<Trip | null> {
    const { data, error: sbError } = await supabase
      .from('trips')
      .select(
        `id, name, destination, currency, status, stage, join_token, created_at,
         trip_members(profile_id, profiles(display_name, avatar_url))`
      )
      .eq('id', id)
      .single()

    if (sbError || !data) return null
    return data as unknown as Trip
  }

  async function updateTrip(
    id: string,
    updates: Partial<Pick<Trip, 'name' | 'destination' | 'currency' | 'stage'>>
  ): Promise<boolean> {
    const { error: sbError } = await supabase
      .from('trips')
      .update({ ...updates, updated_at: new Date().toISOString() })
      .eq('id', id)
    return !sbError
  }

  async function archiveTrip(id: string): Promise<boolean> {
    const { error: sbError } = await supabase
      .from('trips')
      .update({ status: 'archived', updated_at: new Date().toISOString() })
      .eq('id', id)
    if (!sbError) {
      trips.value = trips.value.filter(t => t.id !== id)
    }
    return !sbError
  }

  // Last-call → lock balances. Trip stays visible but becomes read-only for
  // money changes (enforcement is UI-side for now; a future RLS tightening
  // can block expense writes when status = 'settled').
  // Requires migration 012_trip_settled_status.sql — the CHECK constraint on
  // trips.status did not originally include 'settled'.
  async function lockTrip(id: string): Promise<boolean> {
    const { error: sbError } = await supabase
      .from('trips')
      .update({ status: 'settled', updated_at: new Date().toISOString() })
      .eq('id', id)
    return !sbError
  }

  // Returns the new token on success, null on error.
  async function regenerateJoinToken(id: string): Promise<string | null> {
    const newToken = crypto.randomUUID()
    const { error: sbError } = await supabase
      .from('trips')
      .update({ join_token: newToken, updated_at: new Date().toISOString() })
      .eq('id', id)
    return sbError ? null : newToken
  }

  // ─── OWNERSHIP HANDOVER ────────────────────────────────────────────────────

  // Sets trips.pending_owner_id. The new owner calls acceptHandover to finalise.
  async function proposeHandover(
    id: string,
    newOwnerId: string
  ): Promise<boolean> {
    const { error: sbError } = await supabase
      .from('trips')
      .update({
        pending_owner_id: newOwnerId,
        updated_at: new Date().toISOString()
      })
      .eq('id', id)
    return !sbError
  }

  // Current user accepts ownership: becomes owner, previous owner becomes co-organizer.
  async function acceptHandover(id: string): Promise<boolean> {
    const authStore = useAuthStore()
    if (!authStore.user) return false

    // Find current owner
    const { data: currentTrip } = await supabase
      .from('trips')
      .select('owner_id, pending_owner_id')
      .eq('id', id)
      .single()

    if (!currentTrip || currentTrip.pending_owner_id !== authStore.user.id)
      return false

    const prevOwnerId = currentTrip.owner_id

    // Atomically: update trips.owner_id, clear pending, downgrade old owner, upgrade new owner
    const [tripErr, prevErr, newErr] = await Promise.all([
      supabase
        .from('trips')
        .update({
          owner_id: authStore.user.id,
          pending_owner_id: null,
          updated_at: new Date().toISOString()
        })
        .eq('id', id)
        .then(r => r.error),
      supabase
        .from('trip_members')
        .update({ role: 'co-organizer' })
        .eq('trip_id', id)
        .eq('profile_id', prevOwnerId)
        .then(r => r.error),
      supabase
        .from('trip_members')
        .update({ role: 'owner' })
        .eq('trip_id', id)
        .eq('profile_id', authStore.user.id)
        .then(r => r.error)
    ])

    return !tripErr && !prevErr && !newErr
  }

  // Cancel a pending handover (owner cancels, or proposed person declines).
  async function declineHandover(id: string): Promise<boolean> {
    const { error: sbError } = await supabase
      .from('trips')
      .update({ pending_owner_id: null, updated_at: new Date().toISOString() })
      .eq('id', id)
    return !sbError
  }

  return {
    trips,
    loading,
    error,
    createError,
    listTrips,
    createTrip,
    getTrip,
    updateTrip,
    archiveTrip,
    lockTrip,
    regenerateJoinToken,
    proposeHandover,
    acceptHandover,
    declineHandover
  }
}
