import { ref } from 'vue'
import { supabase } from '@/boot/supabase'
import { useAuthStore } from '@/stores/auth'

// ── Types ──────────────────────────────────────────────────────────────────

export type DocKind = 'passport' | 'booking' | 'waiver' | 'insurance' | 'other'

export interface TripDoc {
  id: string
  trip_id: string
  uploaded_by: string | null
  uploader_name: string
  kind: DocKind
  title: string
  file_path: string
  mime_type: string
  size_bytes: number
  note: string | null
  is_deleted: boolean
  deleted_at: string | null
  uploaded_at: string
}

export type UploadResult =
  | { ok: true; doc: TripDoc }
  | {
      ok: false
      reason:
        | 'too_large'
        | 'empty_file'
        | 'not_signed_in'
        | 'storage_error'
        | 'db_error'
      message?: string
    }

const BUCKET = 'trip-docs'
const MAX_BYTES = 10 * 1024 * 1024 // 10 MB — matches the CHECK constraint on trip_docs

// ── Composable ─────────────────────────────────────────────────────────────

export function useTripDocs() {
  const docs = ref<TripDoc[]>([])
  const loading = ref(false)
  const error = ref('')

  async function listDocs(
    tripId: string,
    includeDeleted = false
  ): Promise<void> {
    loading.value = true
    error.value = ''

    let query = supabase
      .from('trip_docs')
      .select(`
        id, trip_id, uploaded_by, kind, title, file_path, mime_type,
        size_bytes, note, is_deleted, deleted_at, uploaded_at,
        profiles(display_name)
      `)
      .eq('trip_id', tripId)
      .order('uploaded_at', { ascending: false })

    if (!includeDeleted) query = query.eq('is_deleted', false)

    const { data, error: sbError } = await query
    loading.value = false

    if (sbError) {
      error.value = sbError.message
      docs.value = []
      return
    }
    docs.value = (data ?? []).map(mapRow)
  }

  async function uploadDoc(
    tripId: string,
    file: File,
    kind: DocKind,
    title: string,
    note?: string
  ): Promise<UploadResult> {
    const authStore = useAuthStore()
    if (!authStore.user) return { ok: false, reason: 'not_signed_in' }
    if (file.size === 0) return { ok: false, reason: 'empty_file' }
    if (file.size > MAX_BYTES) return { ok: false, reason: 'too_large' }

    const ext = file.name.includes('.') ? file.name.split('.').pop() : ''
    const path = `${tripId}/${crypto.randomUUID()}${ext ? '.' + ext : ''}`

    const { error: upErr } = await supabase.storage
      .from(BUCKET)
      .upload(path, file, {
        contentType: file.type || 'application/octet-stream',
        upsert: false
      })
    if (upErr)
      return { ok: false, reason: 'storage_error', message: upErr.message }

    const row = {
      trip_id: tripId,
      uploaded_by: authStore.user.id,
      kind,
      title: title.trim(),
      file_path: path,
      mime_type: file.type || 'application/octet-stream',
      size_bytes: file.size,
      note: note?.trim() || null
    }

    const { data, error: sbError } = await supabase
      .from('trip_docs')
      .insert(row)
      .select(`
        id, trip_id, uploaded_by, kind, title, file_path, mime_type,
        size_bytes, note, is_deleted, deleted_at, uploaded_at,
        profiles(display_name)
      `)
      .single()

    if (sbError || !data) {
      // Roll back the Storage upload so we don't leave an orphan object.
      await supabase.storage.from(BUCKET).remove([path])
      return { ok: false, reason: 'db_error', message: sbError?.message }
    }

    const doc = mapRow(data)
    docs.value = [doc, ...docs.value]
    return { ok: true, doc }
  }

  // Short-lived signed URL — safe to share within the group chat but expires
  // quickly so stale URLs can't leak if a trip member is later removed.
  async function getSignedUrl(
    path: string,
    expirySeconds = 300
  ): Promise<string | null> {
    const { data } = await supabase.storage
      .from(BUCKET)
      .createSignedUrl(path, expirySeconds)
    return data?.signedUrl ?? null
  }

  async function softDeleteDoc(id: string): Promise<boolean> {
    const now = new Date().toISOString()
    const { error: sbError } = await supabase
      .from('trip_docs')
      .update({ is_deleted: true, deleted_at: now })
      .eq('id', id)

    if (sbError) return false

    const doc = docs.value.find(d => d.id === id)
    if (doc) {
      doc.is_deleted = true
      doc.deleted_at = now
    }
    return true
  }

  async function restoreDoc(id: string): Promise<boolean> {
    const { error: sbError } = await supabase
      .from('trip_docs')
      .update({ is_deleted: false, deleted_at: null })
      .eq('id', id)

    if (sbError) return false

    const doc = docs.value.find(d => d.id === id)
    if (doc) {
      doc.is_deleted = false
      doc.deleted_at = null
    }
    return true
  }

  // Permanent purge — Storage object + row. Only call after the 10s Undo
  // window has elapsed on the UI side (not enforced here).
  async function hardDeleteDoc(id: string, filePath: string): Promise<boolean> {
    await supabase.storage.from(BUCKET).remove([filePath])
    const { error: sbError } = await supabase
      .from('trip_docs')
      .delete()
      .eq('id', id)
    if (sbError) return false
    docs.value = docs.value.filter(d => d.id !== id)
    return true
  }

  return {
    docs,
    loading,
    error,
    listDocs,
    uploadDoc,
    getSignedUrl,
    softDeleteDoc,
    restoreDoc,
    hardDeleteDoc
  }
}

// ── Internal ───────────────────────────────────────────────────────────────

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function mapRow(row: any): TripDoc {
  const p = row.profiles
  return {
    id: row.id,
    trip_id: row.trip_id,
    uploaded_by: row.uploaded_by ?? null,
    uploader_name: p?.display_name ?? 'Former member',
    kind: row.kind,
    title: row.title,
    file_path: row.file_path,
    mime_type: row.mime_type,
    size_bytes: Number(row.size_bytes ?? 0),
    note: row.note ?? null,
    is_deleted: Boolean(row.is_deleted),
    deleted_at: row.deleted_at ?? null,
    uploaded_at: row.uploaded_at
  }
}
