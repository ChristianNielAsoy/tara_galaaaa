import { ref, computed } from 'vue'
import { supabase } from '@/boot/supabase'
import { useAuthStore } from '@/stores/auth'
import type { DbSettlement } from './useSettlements'
import type { ItinerarySlot, ItineraryDay, TripTask } from './usePlan'

// ── Types ──────────────────────────────────────────────────────────────────

export type AlertKind =
  | 'pay_details_changed'
  | 'organizer_note'
  | 'late_expense'
  | 'trip_locked'
  | 'custom'
  // Derived kinds — not persisted, computed on the fly:
  | 'slot_starting'
  | 'task_overdue'
  | 'you_owe'

export interface PersistedAlert {
  id: string
  trip_id: string
  kind: AlertKind
  body: string
  priority: number
  created_by: string | null
  created_at: string
  dismissed_at: string | null
  dismissed_by: string | null
}

// Unified alert shape used by the UI. `source` distinguishes a row in
// trip_alerts from an in-memory derived one. Derived alerts have a synthetic
// stable id so UIs can key off it; dismissing a derived alert is in-session.
export interface Alert {
  id: string
  kind: AlertKind
  body: string
  priority: number
  source: 'persisted' | 'derived'
  createdAt: string
}

// Inputs to compute derived alerts. The caller passes whatever it already has
// loaded — there's no reason this composable should re-fetch.
export interface DerivedInputs {
  slots?: Array<ItinerarySlot & { day: Pick<ItineraryDay, 'date'> }>
  tasks?: TripTask[]
  settlements?: DbSettlement[]
}

// ── Composable ─────────────────────────────────────────────────────────────

export function useAlerts() {
  const persisted = ref<PersistedAlert[]>([])
  const loading = ref(false)
  const error = ref('')
  // Session-only dismissed ids for derived alerts.
  const dismissedDerivedIds = ref<Set<string>>(new Set())

  async function listForTrip(tripId: string) {
    loading.value = true
    error.value = ''

    const { data, error: sbError } = await supabase
      .from('trip_alerts')
      .select('*')
      .eq('trip_id', tripId)
      .is('dismissed_at', null)
      .order('priority', { ascending: false })

    loading.value = false
    if (sbError) {
      error.value = sbError.message
      return
    }

    persisted.value = (data ?? []) as PersistedAlert[]
  }

  async function createAlert(
    tripId: string,
    kind: AlertKind,
    body: string,
    priority = 50
  ): Promise<PersistedAlert | null> {
    const authStore = useAuthStore()
    if (!authStore.user) return null

    const { data, error: sbError } = await supabase
      .from('trip_alerts')
      .insert({
        trip_id: tripId,
        kind,
        body,
        priority,
        created_by: authStore.user.id
      })
      .select()
      .single()

    if (sbError || !data) return null
    const row = data as PersistedAlert
    persisted.value.unshift(row)
    return row
  }

  async function dismiss(alertId: string): Promise<boolean> {
    // Derived alerts carry a `derived:` prefix on their synthetic id — no DB write.
    if (alertId.startsWith('derived:')) {
      dismissedDerivedIds.value.add(alertId)
      return true
    }

    const authStore = useAuthStore()
    const { error: sbError } = await supabase
      .from('trip_alerts')
      .update({
        dismissed_at: new Date().toISOString(),
        dismissed_by: authStore.user?.id
      })
      .eq('id', alertId)

    if (!sbError) {
      persisted.value = persisted.value.filter(a => a.id !== alertId)
    }
    return !sbError
  }

  // ── Derived alerts ──────────────────────────────────────────────────────

  function derivedAlerts(inputs: DerivedInputs): Alert[] {
    const out: Alert[] = []
    const now = Date.now()
    const authStore = useAuthStore()
    const myId = authStore.user?.id

    // Upcoming slot (next 30 min)
    for (const slot of inputs.slots ?? []) {
      if (!slot.arrival_time || !slot.day?.date) continue
      const arrival = new Date(
        `${slot.day.date}T${slot.arrival_time}`
      ).getTime()
      const minsAway = Math.round((arrival - now) / 60000)
      if (minsAway > 0 && minsAway <= 30) {
        out.push({
          id: `derived:slot-start:${slot.id}`,
          kind: 'slot_starting',
          body: `${slot.title ?? 'Next stop'} in ${minsAway} min`,
          priority: 70,
          source: 'derived',
          createdAt: new Date().toISOString()
        })
      }
    }

    // Overdue tasks
    const today = new Date().toISOString().split('T')[0]!
    for (const task of inputs.tasks ?? []) {
      if (task.is_done || !task.due_date) continue
      if (task.due_date < today) {
        out.push({
          id: `derived:task-overdue:${task.id}`,
          kind: 'task_overdue',
          body: `Overdue: ${task.title}`,
          priority: 60,
          source: 'derived',
          createdAt: new Date().toISOString()
        })
      }
    }

    // You owe someone
    if (myId) {
      const owed = (inputs.settlements ?? []).filter(
        s => s.from_id === myId && s.status === 'pending'
      )
      for (const s of owed) {
        out.push({
          id: `derived:you-owe:${s.id}`,
          kind: 'you_owe',
          body: `You owe ₱${(s.amount_centavos / 100).toFixed(2)}`,
          priority: 80,
          source: 'derived',
          createdAt: s.id // stable-ish for dedupe
        })
      }
    }

    return out.filter(a => !dismissedDerivedIds.value.has(a.id))
  }

  // Merged view — pass derived inputs when calling; nothing re-fetches.
  function allAlerts(inputs: DerivedInputs = {}): Alert[] {
    const persistedAlerts: Alert[] = persisted.value.map(p => ({
      id: p.id,
      kind: p.kind,
      body: p.body,
      priority: p.priority,
      source: 'persisted',
      createdAt: p.created_at
    }))
    return [...persistedAlerts, ...derivedAlerts(inputs)].sort(
      (a, b) => b.priority - a.priority
    )
  }

  // The "one alert at a time" for Today screen (CLAUDE.md 5ad). Returns the
  // highest-priority non-dismissed alert, or null.
  function topAlert(inputs: DerivedInputs = {}): Alert | null {
    return allAlerts(inputs)[0] ?? null
  }

  // Convenience computed when the caller doesn't need derived inputs.
  const topPersisted = computed<Alert | null>(() => {
    if (persisted.value.length === 0) return null
    const p = [...persisted.value].sort((a, b) => b.priority - a.priority)[0]!
    return {
      id: p.id,
      kind: p.kind,
      body: p.body,
      priority: p.priority,
      source: 'persisted',
      createdAt: p.created_at
    }
  })

  return {
    persisted,
    loading,
    error,
    listForTrip,
    createAlert,
    dismiss,
    derivedAlerts,
    allAlerts,
    topAlert,
    topPersisted
  }
}
