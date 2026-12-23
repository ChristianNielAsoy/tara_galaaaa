import { ref } from 'vue'
import { supabase } from '@/boot/supabase'

export interface AuditEntry {
  id: string
  action: 'create' | 'update' | 'delete' | 'restore'
  changedAt: string
  changedBy: string | null
  oldValue: Record<string, unknown> | null
  newValue: Record<string, unknown> | null
}

export function useAuditLog() {
  const entries = ref<AuditEntry[]>([])
  const loading = ref(false)
  const error = ref('')

  async function listAuditLog(
    entityId: string,
    entityType = 'expense'
  ): Promise<void> {
    loading.value = true
    error.value = ''

    const { data, error: sbError } = await supabase
      .from('audit_log')
      .select('id, created_at, changed_by, action, old_value, new_value')
      .eq('entity_id', entityId)
      .eq('entity_type', entityType)
      .order('created_at', { ascending: false })

    loading.value = false

    if (sbError) {
      error.value = sbError.message
      return
    }

    entries.value = (data ?? []).map(row => ({
      id: row.id as string,
      action: row.action as AuditEntry['action'],
      changedAt: row.created_at as string,
      changedBy: (row.changed_by as string | null) ?? null,
      oldValue: (row.old_value as Record<string, unknown> | null) ?? null,
      newValue: (row.new_value as Record<string, unknown> | null) ?? null
    }))
  }

  return { entries, loading, error, listAuditLog }
}
