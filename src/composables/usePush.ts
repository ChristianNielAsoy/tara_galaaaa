import { ref, computed } from 'vue'
import { supabase } from '@/boot/supabase'
import { useAuthStore } from '@/stores/auth'

// ── Types ──────────────────────────────────────────────────────────────────

export interface PushSubscriptionRow {
  id: string
  profile_id: string
  endpoint: string
  p256dh: string
  auth: string
  user_agent: string | null
  created_at: string
}

export type SubscribeResult =
  | { ok: true; subscription: PushSubscriptionRow }
  | {
      ok: false
      reason:
        | 'unsupported'
        | 'permission_denied'
        | 'no_vapid_key'
        | 'network_error'
        | 'not_signed_in'
      message?: string
    }

// ── Module-level state ─────────────────────────────────────────────────────

// Current browser subscription (if any). Null means "not subscribed on this
// device/browser". Multiple tabs share state via the browser's push manager
// so we don't need Pinia here.
const current = ref<PushServiceRegistration | null>(null)
const checking = ref(false)

interface PushServiceRegistration {
  endpoint: string
  p256dh: string
  auth: string
}

// VAPID public key lives in VITE_ env so the client can call pushManager.subscribe.
// The matching private key stays in Supabase Secrets and is never bundled.
const VAPID_PUBLIC_KEY = (import.meta.env.VITE_VAPID_PUBLIC_KEY ?? '') as string

// ── Composable ─────────────────────────────────────────────────────────────

export function usePush() {
  const supported = computed(
    () =>
      typeof window !== 'undefined' &&
      'serviceWorker' in navigator &&
      'PushManager' in window &&
      'Notification' in window
  )

  const permission = computed<NotificationPermission | 'unsupported'>(() => {
    if (!supported.value) return 'unsupported'
    return Notification.permission
  })

  const isSubscribed = computed(() => current.value !== null)

  // ── Subscribe ─────────────────────────────────────────────────────────

  async function subscribe(): Promise<SubscribeResult> {
    const authStore = useAuthStore()
    if (!authStore.user) return { ok: false, reason: 'not_signed_in' }
    if (!supported.value) return { ok: false, reason: 'unsupported' }
    if (!VAPID_PUBLIC_KEY) return { ok: false, reason: 'no_vapid_key' }

    const perm = await Notification.requestPermission()
    if (perm !== 'granted') return { ok: false, reason: 'permission_denied' }

    try {
      const reg = await navigator.serviceWorker.ready
      let sub = await reg.pushManager.getSubscription()
      if (!sub) {
        // Pass the raw ArrayBuffer — avoids Uint8Array<ArrayBufferLike> vs
        // Uint8Array<ArrayBuffer> variance that the PushManager types trip on.
        const keyBytes = urlBase64ToUint8Array(VAPID_PUBLIC_KEY)
        sub = await reg.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: keyBytes.buffer.slice(
            keyBytes.byteOffset,
            keyBytes.byteOffset + keyBytes.byteLength
          ) as ArrayBuffer
        })
      }

      const keys = extractKeys(sub)
      if (!keys)
        return {
          ok: false,
          reason: 'network_error',
          message: 'Missing push keys'
        }

      const row = {
        profile_id: authStore.user.id,
        endpoint: sub.endpoint,
        p256dh: keys.p256dh,
        auth: keys.auth,
        user_agent: navigator.userAgent.slice(0, 500)
      }

      // Upsert on endpoint — if this device already subscribed previously,
      // reuse the row rather than throwing on the UNIQUE constraint.
      const { data, error } = await supabase
        .from('push_subscriptions')
        .upsert(row, { onConflict: 'endpoint' })
        .select()
        .single()

      if (error)
        return { ok: false, reason: 'network_error', message: error.message }

      current.value = {
        endpoint: sub.endpoint,
        p256dh: keys.p256dh,
        auth: keys.auth
      }
      return { ok: true, subscription: data as PushSubscriptionRow }
    } catch (e) {
      return {
        ok: false,
        reason: 'network_error',
        message: e instanceof Error ? e.message : String(e)
      }
    }
  }

  // ── Unsubscribe ───────────────────────────────────────────────────────

  async function unsubscribe(): Promise<boolean> {
    if (!supported.value) return false
    try {
      const reg = await navigator.serviceWorker.ready
      const sub = await reg.pushManager.getSubscription()
      if (sub) {
        const endpoint = sub.endpoint
        await sub.unsubscribe()
        await supabase
          .from('push_subscriptions')
          .delete()
          .eq('endpoint', endpoint)
      }
      current.value = null
      return true
    } catch {
      return false
    }
  }

  // ── Mount-time sync ──────────────────────────────────────────────────
  // Call this from an Ako-page onMounted to populate `current` from the
  // browser's push manager (so `isSubscribed` reflects reality).
  async function refresh() {
    if (!supported.value) {
      current.value = null
      return
    }
    checking.value = true
    try {
      const reg = await navigator.serviceWorker.ready
      const sub = await reg.pushManager.getSubscription()
      if (!sub) {
        current.value = null
        return
      }
      const keys = extractKeys(sub)
      current.value = keys
        ? { endpoint: sub.endpoint, p256dh: keys.p256dh, auth: keys.auth }
        : null
    } catch {
      current.value = null
    } finally {
      checking.value = false
    }
  }

  // ── Per-trip mute ─────────────────────────────────────────────────────

  async function toggleTripMute(
    tripId: string,
    muted: boolean
  ): Promise<boolean> {
    const authStore = useAuthStore()
    if (!authStore.user) return false
    const { error } = await supabase
      .from('trip_members')
      .update({ notifications_muted: muted })
      .eq('trip_id', tripId)
      .eq('profile_id', authStore.user.id)
    return !error
  }

  async function isTripMuted(tripId: string): Promise<boolean> {
    const authStore = useAuthStore()
    if (!authStore.user) return false
    const { data } = await supabase
      .from('trip_members')
      .select('notifications_muted')
      .eq('trip_id', tripId)
      .eq('profile_id', authStore.user.id)
      .maybeSingle()
    return (data?.notifications_muted ?? false) as boolean
  }

  return {
    supported,
    permission,
    isSubscribed,
    checking,
    subscribe,
    unsubscribe,
    refresh,
    toggleTripMute,
    isTripMuted
  }
}

// ── Helpers ────────────────────────────────────────────────────────────────

// web-push's VAPID keys arrive base64url-encoded; pushManager.subscribe wants
// a Uint8Array. Standard conversion per the Web Push spec.
function urlBase64ToUint8Array(base64String: string): Uint8Array {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4)
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/')
  const raw = atob(base64)
  const out = new Uint8Array(raw.length)
  for (let i = 0; i < raw.length; i++) out[i] = raw.charCodeAt(i)
  return out
}

function extractKeys(
  sub: PushSubscription
): { p256dh: string; auth: string } | null {
  const p256dhBuf = sub.getKey('p256dh')
  const authBuf = sub.getKey('auth')
  if (!p256dhBuf || !authBuf) return null
  return {
    p256dh: arrayBufferToBase64Url(p256dhBuf),
    auth: arrayBufferToBase64Url(authBuf)
  }
}

function arrayBufferToBase64Url(buf: ArrayBuffer): string {
  const bytes = new Uint8Array(buf)
  let binary = ''
  for (let i = 0; i < bytes.byteLength; i++)
    binary += String.fromCharCode(bytes[i]!)
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}
