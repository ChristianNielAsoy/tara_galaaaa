import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { get, set } from 'idb-keyval'
import { supabase } from '@/boot/supabase'

// ── Types ──────────────────────────────────────────────────────────────────

// Each queued write is one Supabase mutation. Payload shape varies by op.
// Insert: payload is the row (or array of rows) to insert.
// Update: payload.match = equality filters, payload.values = updated columns.
// Delete: payload.match = equality filters.
export type QueuedInsert = {
  operation: 'insert'
  table: string
  payload: Record<string, unknown> | Record<string, unknown>[]
}
export type QueuedUpdate = {
  operation: 'update'
  table: string
  payload: { match: Record<string, unknown>; values: Record<string, unknown> }
}
export type QueuedDelete = {
  operation: 'delete'
  table: string
  payload: { match: Record<string, unknown> }
}

export type QueuedWrite = (QueuedInsert | QueuedUpdate | QueuedDelete) & {
  id: string
  createdAt: number
  attempts: number
  lastError?: string
}

const STORAGE_KEY = 'gala:offline-queue'
const MAX_ATTEMPTS = 5

export const useOfflineStore = defineStore('offline', () => {
  const queue = ref<QueuedWrite[]>([])
  const isOnline = ref(typeof navigator !== 'undefined' ? navigator.onLine : true)
  const flushing = ref(false)

  const queueLength = computed(() => queue.value.length)
  const hasPending = computed(() => queue.value.length > 0)

  // ── Persistence ────────────────────────────────────────────────────────

  async function persist() {
    try { await set(STORAGE_KEY, queue.value) }
    catch { /* IndexedDB can be blocked (private mode); queue stays in-memory */ }
  }

  async function load() {
    try {
      const stored = await get<QueuedWrite[]>(STORAGE_KEY)
      if (Array.isArray(stored)) queue.value = stored
    } catch { /* ignore */ }
  }

  // ── Queue API ──────────────────────────────────────────────────────────

  async function enqueue(write: QueuedInsert | QueuedUpdate | QueuedDelete): Promise<QueuedWrite> {
    const entry: QueuedWrite = {
      ...write,
      id: crypto.randomUUID(),
      createdAt: Date.now(),
      attempts: 0,
    }
    queue.value.push(entry)
    await persist()
    return entry
  }

  async function dequeue(id: string) {
    queue.value = queue.value.filter((w) => w.id !== id)
    await persist()
  }

  async function clear() {
    queue.value = []
    await persist()
  }

  // ── Flush ──────────────────────────────────────────────────────────────

  // Drains the queue against Supabase. Processes entries in order; on a per-
  // entry failure, increments attempts and moves on. Entries past MAX_ATTEMPTS
  // are kept at the front for the caller to inspect (never auto-deleted).
  async function flushOnline(): Promise<{ sent: number; failed: number }> {
    if (flushing.value || !isOnline.value) return { sent: 0, failed: 0 }
    flushing.value = true

    let sent = 0
    let failed = 0

    // Snapshot ids in order so insertions during flush don't reshuffle.
    const ids = queue.value.map((w) => w.id)

    for (const id of ids) {
      const entry = queue.value.find((w) => w.id === id)
      if (!entry) continue
      if (entry.attempts >= MAX_ATTEMPTS) { failed++; continue }

      const err = await dispatch(entry)
      if (err) {
        entry.attempts += 1
        entry.lastError = err
        failed++
      } else {
        await dequeue(entry.id)
        sent++
      }
    }

    if (failed > 0) await persist()
    flushing.value = false
    return { sent, failed }
  }

  async function dispatch(entry: QueuedWrite): Promise<string | null> {
    try {
      if (entry.operation === 'insert') {
        const { error } = await supabase.from(entry.table).insert(entry.payload)
        return error?.message ?? null
      }
      if (entry.operation === 'update') {
        const { error } = await supabase
          .from(entry.table)
          .update(entry.payload.values)
          .match(entry.payload.match)
        return error?.message ?? null
      }
      if (entry.operation === 'delete') {
        const { error } = await supabase
          .from(entry.table)
          .delete()
          .match(entry.payload.match)
        return error?.message ?? null
      }
      return 'Unknown operation'
    } catch (e) {
      return e instanceof Error ? e.message : String(e)
    }
  }

  // ── Online / offline watchers ──────────────────────────────────────────

  if (typeof window !== 'undefined') {
    window.addEventListener('online', () => {
      isOnline.value = true
      // Fire-and-forget: UI can watch queueLength to show a syncing chip.
      void flushOnline()
    })
    window.addEventListener('offline', () => { isOnline.value = false })
  }

  // Load persisted queue on store creation.
  void load()

  return {
    queue,
    isOnline,
    flushing,
    queueLength,
    hasPending,
    enqueue,
    dequeue,
    clear,
    flushOnline,
  }
})
