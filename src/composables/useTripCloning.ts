import { ref } from 'vue'
import { supabase } from '@/boot/supabase'

// ── Types ──────────────────────────────────────────────────────────────────

export type CloneTripResult =
  | { ok: true; tripId: string }
  | {
      ok: false
      reason:
        | 'not_signed_in'
        | 'invalid_name'
        | 'starts_on_in_past'
        | 'source_trip_not_found'
        | 'not_a_member'
        | 'rpc_error'
      message?: string
    }

// ── Composable ─────────────────────────────────────────────────────────────

export function useTripCloning() {
  const cloning = ref(false)
  const error = ref('')

  async function cloneTrip(
    sourceTripId: string,
    newName: string,
    newStartsOn: string // ISO date 'YYYY-MM-DD'
  ): Promise<CloneTripResult> {
    cloning.value = true
    error.value = ''

    const { data, error: sbError } = await supabase.rpc('clone_trip', {
      p_source_trip_id: sourceTripId,
      p_new_name: newName.trim(),
      p_new_starts_on: newStartsOn
    })

    cloning.value = false

    if (sbError) {
      const msg = sbError.message ?? ''
      error.value = msg
      // Pg RAISE EXCEPTION bubbles up with the message string intact.
      if (/not_signed_in/.test(msg))
        return { ok: false, reason: 'not_signed_in', message: msg }
      if (/invalid_name/.test(msg))
        return { ok: false, reason: 'invalid_name', message: msg }
      if (/starts_on_in_past/.test(msg))
        return { ok: false, reason: 'starts_on_in_past', message: msg }
      if (/source_trip_not_found/.test(msg))
        return { ok: false, reason: 'source_trip_not_found', message: msg }
      if (/not_a_member/.test(msg))
        return { ok: false, reason: 'not_a_member', message: msg }
      return { ok: false, reason: 'rpc_error', message: msg }
    }

    if (!data)
      return { ok: false, reason: 'rpc_error', message: 'empty_response' }
    return { ok: true, tripId: data as string }
  }

  return {
    cloning,
    error,
    cloneTrip
  }
}
