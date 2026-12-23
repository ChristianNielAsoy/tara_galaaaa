import { ref } from 'vue'
import { supabase } from '@/boot/supabase'
import { useAuthStore } from '@/stores/auth'

// ── Types ──────────────────────────────────────────────────────────────────

export interface SettlementHintInput {
  from: string // display name, not profile id
  to: string
  amount_centavos: number
}

export interface ReceiptCandidates {
  amount_candidates: string[]
  description_candidates: string[]
}

type AIError =
  | 'not_signed_in'
  | 'ai_disabled'
  | 'rate_limited'
  | 'ai_declined'
  | 'network_error'
  | 'bad_response'

export type AIResult<T> =
  | { ok: true; value: T }
  | { ok: false; reason: AIError; retrySeconds?: number; message?: string }

// ── Local preference ─────────────────────────────────────────────────────
// AI assistance is OFF by default per CLAUDE.md. User flips a switch in Ako.
// Preference is local-only (no DB round-trip) — one device can opt in without
// opting the whole account in.

const PREF_KEY = 'gala:ai-enabled'

function readPref(): boolean {
  if (typeof localStorage === 'undefined') return false
  return localStorage.getItem(PREF_KEY) === '1'
}

// Shared across all useAI() consumers so the Ako toggle and PeraPage agree.
const enabled = ref(readPref())

export function useAI() {
  function setEnabled(next: boolean) {
    enabled.value = next
    if (typeof localStorage !== 'undefined') {
      if (next) localStorage.setItem(PREF_KEY, '1')
      else localStorage.removeItem(PREF_KEY)
    }
  }

  const lastError = ref('')
  const inFlight = ref(0)
  async function call<T>(kind: string, payload: unknown): Promise<AIResult<T>> {
    const authStore = useAuthStore()
    if (!authStore.user) return { ok: false, reason: 'not_signed_in' }
    if (!enabled.value) return { ok: false, reason: 'ai_disabled' }

    inFlight.value++
    try {
      const { data, error } = await supabase.functions.invoke('ai_proxy', {
        body: { kind, payload }
      })

      if (error) {
        lastError.value = error.message
        // supabase-js wraps non-2xx as FunctionsHttpError; try to read the
        // structured body underneath for the rate-limit code.
        const ctx = (error as unknown as { context?: { body?: unknown } })
          .context
        const body = ctx?.body
        if (
          body &&
          typeof body === 'object' &&
          'error' in (body as Record<string, unknown>)
        ) {
          const b = body as { error: string; retry_after_seconds?: number }
          if (b.error === 'rate_limited') {
            return {
              ok: false,
              reason: 'rate_limited',
              retrySeconds: b.retry_after_seconds
            }
          }
          if (b.error === 'ai_declined')
            return { ok: false, reason: 'ai_declined' }
        }
        return { ok: false, reason: 'network_error', message: error.message }
      }

      const d = data as {
        ok: boolean
        result?: T
        error?: string
        retry_after_seconds?: number
      } | null
      if (!d) return { ok: false, reason: 'bad_response' }
      if (!d.ok) {
        if (d.error === 'rate_limited') {
          return {
            ok: false,
            reason: 'rate_limited',
            retrySeconds: d.retry_after_seconds
          }
        }
        if (d.error === 'ai_declined')
          return { ok: false, reason: 'ai_declined' }
        return { ok: false, reason: 'bad_response', message: d.error }
      }
      if (d.result === undefined) return { ok: false, reason: 'bad_response' }
      return { ok: true, value: d.result }
    } catch (e) {
      lastError.value = e instanceof Error ? e.message : String(e)
      return { ok: false, reason: 'network_error', message: lastError.value }
    } finally {
      inFlight.value--
    }
  }

  // ── Call kinds ─────────────────────────────────────────────────────────

  async function settlementHint(
    settlements: SettlementHintInput[]
  ): Promise<AIResult<string>> {
    return call<string>('settlement_hint', { settlements })
  }

  async function smartCategory(description: string): Promise<AIResult<string>> {
    return call<string>('smart_category', { description })
  }

  // imageBase64: either a bare base64 string or a data URI — edge fn strips
  // any `data:...,` prefix before forwarding to Gemini.
  async function describeReceipt(
    imageBase64: string,
    mime = 'image/jpeg'
  ): Promise<AIResult<ReceiptCandidates>> {
    return call<ReceiptCandidates>('describe_receipt', {
      image_base64: imageBase64,
      image_mime: mime
    })
  }

  // ── Usage ledger (own rows via RLS) ────────────────────────────────────
  // Lets the UI show "4 of 5 AI calls left this hour".
  async function callsLeftThisHour(): Promise<number> {
    const authStore = useAuthStore()
    if (!authStore.user) return 0
    const since = new Date(Date.now() - 60 * 60 * 1000).toISOString()
    const { count } = await supabase
      .from('ai_usage')
      .select('id', { count: 'exact', head: true })
      .eq('profile_id', authStore.user.id)
      .gte('called_at', since)
    return Math.max(0, 5 - (count ?? 0))
  }

  return {
    enabled,
    setEnabled,
    lastError,
    inFlight,
    settlementHint,
    smartCategory,
    describeReceipt,
    callsLeftThisHour
  }
}
