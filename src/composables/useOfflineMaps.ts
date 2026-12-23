// Phase C — Offline map manager.
//
// Downloads a PMTiles file into the Cache API so MapLibre can serve it from
// cache when the user is on bad signal. The PMTiles protocol handler reads
// range requests from the Cache without going to the network when the file
// is already cached.
//
// Caveats (see TODOs):
//   * This version fetches the *whole* file. The PMTiles format supports
//     byte-range fetches scoped to a bbox via its directory; a later pass
//     can issue just the bytes covering the trip bounding box and cut the
//     download by 95%+ for a single city.
//   * Cancellation uses AbortController; resuming requires re-starting the
//     request (Cache API doesn't expose partial writes by default).

import { ref } from 'vue'
import { supabase } from '@/boot/supabase'

const CACHE_NAME = 'gala-pmtiles'

export interface OfflineAreaRow {
  id: string
  trip_id: string
  name: string
  pmtiles_path: string
  bbox: { north: number; south: number; east: number; west: number }
  bytes: number | null
  built_at: string
}

export interface OfflineAreaState extends OfflineAreaRow {
  cached: boolean
  downloading: boolean
  progressPct: number
}

export function useOfflineMaps() {
  const areas = ref<OfflineAreaState[]>([])
  const error = ref('')
  const totalBytes = ref(0)

  // Map of area id → AbortController so cancel can reach the in-flight fetch.
  const inflight = new Map<string, AbortController>()

  async function listAreas(tripId: string): Promise<void> {
    const { data, error: sbError } = await supabase
      .from('offline_areas')
      .select('*')
      .eq('trip_id', tripId)
      .order('built_at', { ascending: false })
    if (sbError) {
      error.value = sbError.message
      return
    }
    const rows = (data ?? []) as OfflineAreaRow[]
    const cache = 'caches' in globalThis ? await caches.open(CACHE_NAME) : null
    const result: OfflineAreaState[] = []
    for (const row of rows) {
      const cached = cache
        ? (await cache.match(row.pmtiles_path)) !== undefined
        : false
      result.push({
        ...row,
        cached,
        downloading: inflight.has(row.id),
        progressPct: 0
      })
    }
    areas.value = result
    await refreshTotal()
  }

  async function refreshTotal(): Promise<void> {
    if (!('caches' in globalThis)) {
      totalBytes.value = 0
      return
    }
    const cache = await caches.open(CACHE_NAME)
    const keys = await cache.keys()
    let sum = 0
    for (const req of keys) {
      const res = await cache.match(req)
      if (!res) continue
      const len = res.headers.get('Content-Length')
      if (len) sum += Number(len)
      else {
        // Headers didn't include a length — fall back to clone().arrayBuffer().
        try {
          const buf = await res.clone().arrayBuffer()
          sum += buf.byteLength
        } catch {
          /* ignore */
        }
      }
    }
    totalBytes.value = sum
  }

  async function addArea(
    tripId: string,
    name: string,
    pmtilesUrl: string,
    bbox: { north: number; south: number; east: number; west: number }
  ): Promise<OfflineAreaRow | null> {
    const { data, error: sbError } = await supabase
      .from('offline_areas')
      .insert({
        trip_id: tripId,
        name,
        pmtiles_path: pmtilesUrl,
        bbox,
        bytes: null
      })
      .select()
      .single()
    if (sbError) {
      error.value = sbError.message
      return null
    }
    await listAreas(tripId)
    return data as OfflineAreaRow
  }

  async function download(area: OfflineAreaState): Promise<void> {
    if (!('caches' in globalThis)) {
      error.value = 'no_cache_api'
      return
    }
    if (inflight.has(area.id)) return

    const controller = new AbortController()
    inflight.set(area.id, controller)
    updateArea(area.id, { downloading: true, progressPct: 0 })

    try {
      const res = await fetch(area.pmtiles_path, { signal: controller.signal })
      if (!res.ok || !res.body) throw new Error(`status_${res.status}`)

      const totalLen = Number(res.headers.get('Content-Length') ?? '0')
      const reader = res.body.getReader()
      const chunks: Uint8Array[] = []
      let received = 0
      // eslint-disable-next-line no-constant-condition
      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        if (value) {
          chunks.push(value)
          received += value.byteLength
          if (totalLen > 0) {
            updateArea(area.id, {
              progressPct: Math.min(
                100,
                Math.round((received / totalLen) * 100)
              )
            })
          }
        }
      }

      const blob = new Blob(chunks as BlobPart[])
      const cache = await caches.open(CACHE_NAME)
      await cache.put(
        area.pmtiles_path,
        new Response(blob, {
          headers: {
            'Content-Length': String(blob.size),
            'Content-Type': 'application/octet-stream'
          }
        })
      )

      await supabase
        .from('offline_areas')
        .update({ bytes: blob.size })
        .eq('id', area.id)

      updateArea(area.id, {
        cached: true,
        downloading: false,
        progressPct: 100,
        bytes: blob.size
      })
    } catch (err) {
      updateArea(area.id, { downloading: false, progressPct: 0 })
      if ((err as Error).name !== 'AbortError') {
        error.value = (err as Error).message
      }
    } finally {
      inflight.delete(area.id)
      await refreshTotal()
    }
  }

  function cancel(area: OfflineAreaState): void {
    const controller = inflight.get(area.id)
    if (controller) controller.abort()
  }

  async function deleteArea(area: OfflineAreaState): Promise<void> {
    cancel(area)
    if ('caches' in globalThis) {
      const cache = await caches.open(CACHE_NAME)
      await cache.delete(area.pmtiles_path)
    }
    const { error: sbError } = await supabase
      .from('offline_areas')
      .delete()
      .eq('id', area.id)
    if (sbError) {
      error.value = sbError.message
      return
    }
    areas.value = areas.value.filter(a => a.id !== area.id)
    await refreshTotal()
  }

  function updateArea(id: string, patch: Partial<OfflineAreaState>) {
    const idx = areas.value.findIndex(a => a.id === id)
    if (idx === -1) return
    areas.value[idx] = { ...areas.value[idx]!, ...patch }
  }

  return {
    areas,
    error,
    totalBytes,
    listAreas,
    addArea,
    download,
    cancel,
    deleteArea
  }
}
