// Phase C — live location sharing, backed by the `location_shares` table.
//
// This composable is a sibling of `useLocation` (which handles the ephemeral
// realtime broadcast + session metadata). The new table persists each
// member's last-known position so the Barkada layer on the map and the
// "roll call" list have something to read even when a member's app is
// backgrounded for a moment.
//
// Hard rules (CLAUDE.md #6):
//   * Opt-in per trip, time-limited (`until`), auto-stops at trip end.
//   * Past trips keep NO location history — rows are deleted on Stop.
//   * `paused_until` and `until` are honoured by the send loop immediately.
//   * Updates only while Gala is open — that's a browser limitation we
//     surface to the user as copy; no background tracking is attempted.

import { ref, onBeforeUnmount } from 'vue'
import type { RealtimeChannel } from '@supabase/supabase-js'
import { supabase } from '@/boot/supabase'
import { useAuthStore } from '@/stores/auth'
import { shouldSendLocation } from '@/engine/maps'

export type ShareAudience = 'all' | 'buddy'

export interface LocationShare {
  trip_id: string
  profile_id: string
  until: string
  audience: ShareAudience
  paused_until: string | null
  lat: number | null
  lng: number | null
  battery: number | null
  updated_at: string
}

interface BatteryManagerLike {
  level: number
}

interface NavigatorWithBattery extends Navigator {
  getBattery?(): Promise<BatteryManagerLike>
}

export function useLocationShare() {
  const myShare = ref<LocationShare | null>(null)
  const shares = ref<LocationShare[]>([])
  const error = ref('')
  const isSending = ref(false)

  let channel: RealtimeChannel | null = null
  let watchId: number | null = null
  let loopTimer: ReturnType<typeof setInterval> | null = null
  let lastSent: Date | null = null
  let batteryCache: number | null = null

  async function loadShares(tripId: string) {
    const { data, error: sbError } = await supabase
      .from('location_shares')
      .select('*')
      .eq('trip_id', tripId)
    if (sbError) {
      error.value = sbError.message
      return
    }
    shares.value = (data ?? []) as LocationShare[]
    const authStore = useAuthStore()
    const myId = authStore.user?.id
    myShare.value = shares.value.find(s => s.profile_id === myId) ?? null
  }

  async function subscribe(tripId: string) {
    if (channel) return
    channel = supabase
      .channel(`trip:${tripId}:shares`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'location_shares',
          filter: `trip_id=eq.${tripId}`
        },
        payload => {
          const authStore = useAuthStore()
          const myId = authStore.user?.id
          if (payload.eventType === 'DELETE') {
            const old = payload.old as Partial<LocationShare>
            shares.value = shares.value.filter(
              s => s.profile_id !== old.profile_id
            )
            if (old.profile_id === myId) myShare.value = null
          } else {
            const next = payload.new as LocationShare
            const idx = shares.value.findIndex(
              s => s.profile_id === next.profile_id
            )
            if (idx >= 0) shares.value[idx] = next
            else shares.value.push(next)
            if (next.profile_id === myId) myShare.value = next
          }
        }
      )
      .subscribe()
  }

  function unsubscribe() {
    if (channel) {
      void supabase.removeChannel(channel)
      channel = null
    }
    stopLoop()
  }

  // ── Start / stop / pause / extend ────────────────────────────────────

  /** Begin sharing for `hoursLong` hours (e.g. 4). Audience defaults to 'all'. */
  async function startSharing(
    tripId: string,
    hoursLong: number,
    audience: ShareAudience = 'all'
  ): Promise<boolean> {
    const authStore = useAuthStore()
    const myId = authStore.user?.id
    if (!myId) {
      error.value = 'not_signed_in'
      return false
    }
    const until = new Date(Date.now() + hoursLong * 3_600_000).toISOString()
    const { error: sbError } = await supabase.from('location_shares').upsert(
      {
        trip_id: tripId,
        profile_id: myId,
        until,
        audience,
        paused_until: null,
        lat: null,
        lng: null,
        battery: null,
        updated_at: new Date().toISOString()
      },
      { onConflict: 'trip_id,profile_id' }
    )
    if (sbError) {
      error.value = sbError.message
      return false
    }
    await loadShares(tripId)
    startLoop(tripId)
    return true
  }

  async function stopSharing(tripId: string): Promise<boolean> {
    const authStore = useAuthStore()
    const myId = authStore.user?.id
    if (!myId) return false
    stopLoop()
    const { error: sbError } = await supabase
      .from('location_shares')
      .delete()
      .eq('trip_id', tripId)
      .eq('profile_id', myId)
    if (sbError) {
      error.value = sbError.message
      return false
    }
    myShare.value = null
    shares.value = shares.value.filter(s => s.profile_id !== myId)
    return true
  }

  async function pauseSharing(
    tripId: string,
    minutes: number
  ): Promise<boolean> {
    const authStore = useAuthStore()
    const myId = authStore.user?.id
    if (!myId) return false
    const pausedUntil = new Date(Date.now() + minutes * 60_000).toISOString()
    const { error: sbError } = await supabase
      .from('location_shares')
      .update({ paused_until: pausedUntil })
      .eq('trip_id', tripId)
      .eq('profile_id', myId)
    if (sbError) {
      error.value = sbError.message
      return false
    }
    if (myShare.value) myShare.value.paused_until = pausedUntil
    return true
  }

  async function resumeSharing(tripId: string): Promise<boolean> {
    const authStore = useAuthStore()
    const myId = authStore.user?.id
    if (!myId) return false
    const { error: sbError } = await supabase
      .from('location_shares')
      .update({ paused_until: null })
      .eq('trip_id', tripId)
      .eq('profile_id', myId)
    if (sbError) return false
    if (myShare.value) myShare.value.paused_until = null
    return true
  }

  async function extendSharing(
    tripId: string,
    hoursLong: number
  ): Promise<boolean> {
    const authStore = useAuthStore()
    const myId = authStore.user?.id
    if (!myId) return false
    const until = new Date(Date.now() + hoursLong * 3_600_000).toISOString()
    const { error: sbError } = await supabase
      .from('location_shares')
      .update({ until })
      .eq('trip_id', tripId)
      .eq('profile_id', myId)
    if (sbError) return false
    if (myShare.value) myShare.value.until = until
    return true
  }

  // ── Send loop (geolocation watch + shouldSendLocation throttle) ─────

  function startLoop(tripId: string) {
    if (!('geolocation' in navigator)) return
    stopLoop()
    isSending.value = true
    lastSent = null

    void readBattery()

    watchId = navigator.geolocation.watchPosition(
      pos => {
        void maybeSend(tripId, pos.coords.latitude, pos.coords.longitude)
      },
      () => {
        // Permission denied / unavailable — surface via error ref and stop.
        error.value = 'geolocation_denied'
        stopLoop()
      },
      { enableHighAccuracy: false, maximumAge: 10_000, timeout: 30_000 }
    )

    // A heartbeat so we re-evaluate `until` / `paused_until` even when the
    // position hasn't changed. Fires every 20 s — cheap.
    loopTimer = setInterval(() => {
      if (!myShare.value) return
      const now = new Date()
      if (new Date(myShare.value.until).getTime() <= now.getTime()) {
        stopLoop()
      }
    }, 20_000)
  }

  function stopLoop() {
    if (watchId !== null && 'geolocation' in navigator) {
      navigator.geolocation.clearWatch(watchId)
    }
    watchId = null
    if (loopTimer) clearInterval(loopTimer)
    loopTimer = null
    isSending.value = false
  }

  async function readBattery() {
    const nav = navigator as NavigatorWithBattery
    if (typeof nav.getBattery !== 'function') return
    try {
      const b = await nav.getBattery()
      batteryCache = Math.round(b.level * 100)
    } catch {
      batteryCache = null
    }
  }

  async function maybeSend(tripId: string, lat: number, lng: number) {
    if (!myShare.value) return
    const now = new Date()
    const until = new Date(myShare.value.until)
    const pausedUntil = myShare.value.paused_until
      ? new Date(myShare.value.paused_until)
      : null
    const send = shouldSendLocation({
      lastSent,
      now,
      nearMeetup: false, // Phase C+ could compute this from the next itinerary slot.
      pausedUntil,
      until
    })
    if (!send) return

    const authStore = useAuthStore()
    const myId = authStore.user?.id
    if (!myId) return

    const { error: sbError } = await supabase
      .from('location_shares')
      .update({
        lat,
        lng,
        battery: batteryCache,
        updated_at: now.toISOString()
      })
      .eq('trip_id', tripId)
      .eq('profile_id', myId)
    if (sbError) {
      error.value = sbError.message
      return
    }
    lastSent = now
  }

  onBeforeUnmount(() => {
    unsubscribe()
  })

  return {
    myShare,
    shares,
    error,
    isSending,
    loadShares,
    subscribe,
    unsubscribe,
    startSharing,
    stopSharing,
    pauseSharing,
    resumeSharing,
    extendSharing
  }
}
