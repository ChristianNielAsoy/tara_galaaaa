import { ref, onUnmounted } from 'vue'
import { supabase } from '@/boot/supabase'
import { useAuthStore } from '@/stores/auth'
import type { RealtimeChannel } from '@supabase/supabase-js'

// ── Types ──────────────────────────────────────────────────────────────────

export interface LocationSession {
  id: string
  trip_id: string
  profile_id: string
  display_name: string
  started_at: string
  expires_at: string
  stopped_at: string | null
}

// Broadcast payload — never persisted to the DB (CLAUDE.md hard rule 6).
export interface LivePosition {
  profileId: string
  lat: number
  lng: number
  accuracy: number | null
  heading: number | null
  speed: number | null
  at: string // ISO8601
}

const BROADCAST_EVENT = 'position'
const channelName = (tripId: string) => `trip:${tripId}:location`

export function useLocation() {
  const activeSessions = ref<LocationSession[]>([])
  const mySession = ref<LocationSession | null>(null)
  // Latest known position per profile_id. Ephemeral — cleared on unsubscribe.
  const positions = ref<Record<string, LivePosition>>({})
  const error = ref('')

  let channel: RealtimeChannel | null = null
  let watchId: number | null = null

  // ── Session CRUD ──────────────────────────────────────────────────────────

  async function loadActiveSessions(tripId: string) {
    const { data, error: sbError } = await supabase
      .from('location_sessions')
      .select(
        'id, trip_id, profile_id, started_at, expires_at, stopped_at, profiles(display_name)'
      )
      .eq('trip_id', tripId)
      .is('stopped_at', null)
      .gt('expires_at', new Date().toISOString())

    if (sbError) {
      error.value = sbError.message
      return
    }

    const authStore = useAuthStore()
    const myId = authStore.user?.id ?? ''

    activeSessions.value = (data ?? []).map(row => {
      // Supabase nested select returns untyped object for joined profiles row.
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const p = row.profiles as any
      return {
        id: row.id,
        trip_id: row.trip_id,
        profile_id: row.profile_id,
        display_name: p?.display_name ?? '?',
        started_at: row.started_at,
        expires_at: row.expires_at,
        stopped_at: row.stopped_at
      }
    })

    mySession.value =
      activeSessions.value.find(s => s.profile_id === myId) ?? null
  }

  // Opens a sharing session valid for `hoursValid` hours, starts the browser
  // geolocation watcher, and begins broadcasting positions on the trip channel.
  // Positions are NOT persisted. The session row exists only so other members
  // know who is sharing and when it will auto-stop.
  async function startSession(
    tripId: string,
    hoursValid = 4
  ): Promise<LocationSession | null> {
    const authStore = useAuthStore()
    if (!authStore.user) {
      error.value = 'Not signed in.'
      return null
    }
    if (typeof navigator === 'undefined' || !('geolocation' in navigator)) {
      error.value = 'Geolocation not supported.'
      return null
    }

    // Clear any prior session for this (trip, profile) — the partial unique
    // index only allows one with stopped_at IS NULL.
    await supabase
      .from('location_sessions')
      .update({ stopped_at: new Date().toISOString() })
      .eq('trip_id', tripId)
      .eq('profile_id', authStore.user.id)
      .is('stopped_at', null)

    const expiresAt = new Date(
      Date.now() + hoursValid * 3600 * 1000
    ).toISOString()

    const { data, error: sbError } = await supabase
      .from('location_sessions')
      .insert({
        trip_id: tripId,
        profile_id: authStore.user.id,
        expires_at: expiresAt
      })
      .select(
        'id, trip_id, profile_id, started_at, expires_at, stopped_at, profiles(display_name)'
      )
      .single()

    if (sbError || !data) {
      error.value = sbError?.message ?? 'Could not start session.'
      return null
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const p = (data as any).profiles
    mySession.value = {
      id: data.id,
      trip_id: data.trip_id,
      profile_id: data.profile_id,
      display_name: p?.display_name ?? '?',
      started_at: data.started_at,
      expires_at: data.expires_at,
      stopped_at: data.stopped_at
    }

    await subscribe(tripId)
    startWatching(tripId, authStore.user.id, expiresAt)

    return mySession.value
  }

  // Updates the session row to stopped_at = now(), stops the watcher, and
  // leaves the realtime channel. Peers see us go offline because they
  // re-fetch active sessions, or because expires_at hits.
  async function stopSession(tripId: string): Promise<boolean> {
    const authStore = useAuthStore()
    if (!authStore.user) return false

    stopWatching()

    const { error: sbError } = await supabase
      .from('location_sessions')
      .update({ stopped_at: new Date().toISOString() })
      .eq('trip_id', tripId)
      .eq('profile_id', authStore.user.id)
      .is('stopped_at', null)

    if (!sbError) {
      mySession.value = null
      activeSessions.value = activeSessions.value.filter(
        s => s.profile_id !== authStore.user!.id
      )
    }

    return !sbError
  }

  // ── Realtime positions ────────────────────────────────────────────────────

  // Subscribe to position broadcasts on this trip's channel. Called implicitly
  // by startSession; UI pages that only want to *watch* others can call it
  // directly without starting their own session.
  async function subscribe(tripId: string) {
    if (channel) return

    channel = supabase.channel(channelName(tripId), {
      config: { broadcast: { self: false } }
    })

    channel.on('broadcast', { event: BROADCAST_EVENT }, msg => {
      const pos = msg.payload as LivePosition
      if (!pos?.profileId) return
      positions.value = { ...positions.value, [pos.profileId]: pos }
    })

    await channel.subscribe()
  }

  function unsubscribe() {
    stopWatching()
    if (channel) {
      void supabase.removeChannel(channel)
      channel = null
    }
    positions.value = {}
  }

  // ── Browser geolocation watcher ────────────────────────────────────────────

  function startWatching(
    tripId: string,
    profileId: string,
    expiresAtIso: string
  ) {
    stopWatching()
    const expiresAtMs = new Date(expiresAtIso).getTime()

    watchId = navigator.geolocation.watchPosition(
      pos => {
        // Auto-stop once the session expires.
        if (Date.now() >= expiresAtMs) {
          void stopSession(tripId)
          return
        }
        if (!channel) return
        const payload: LivePosition = {
          profileId,
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          accuracy: pos.coords.accuracy ?? null,
          heading: pos.coords.heading ?? null,
          speed: pos.coords.speed ?? null,
          at: new Date().toISOString()
        }
        void channel.send({
          type: 'broadcast',
          event: BROADCAST_EVENT,
          payload
        })
      },
      err => {
        error.value = err.message
      },
      { enableHighAccuracy: true, maximumAge: 5000, timeout: 20000 }
    )
  }

  function stopWatching() {
    if (
      watchId !== null &&
      typeof navigator !== 'undefined' &&
      navigator.geolocation
    ) {
      navigator.geolocation.clearWatch(watchId)
    }
    watchId = null
  }

  onUnmounted(() => {
    unsubscribe()
  })

  return {
    activeSessions,
    mySession,
    positions,
    error,
    loadActiveSessions,
    startSession,
    stopSession,
    subscribe,
    unsubscribe
  }
}
