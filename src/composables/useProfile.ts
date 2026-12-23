import { ref } from 'vue'
import { supabase } from '@/boot/supabase'
import { useAuthStore } from '@/stores/auth'

export interface PaymentHandle {
  id: string
  user_id: string
  method: 'gcash' | 'maya' | 'bank' | 'cash'
  number: string | null
  account_name: string | null
  is_default: boolean
  created_at: string
}

// Shape of the RPC response from `request_account_deletion()`.
export type AccountDeletionResult =
  | { ok: true }
  | {
      ok: false
      reason: 'not_signed_in' | 'balance_open' | 'rpc_error'
      openSettlementCount?: number
      message?: string
    }

export function useProfile() {
  const handles = ref<PaymentHandle[]>([])
  const loadingHandles = ref(false)

  async function loadHandles() {
    const authStore = useAuthStore()
    if (!authStore.user) return
    loadingHandles.value = true
    const { data } = await supabase
      .from('payment_handles')
      .select('*')
      .eq('user_id', authStore.user.id)
      .order('created_at', { ascending: true })
    loadingHandles.value = false
    handles.value = (data ?? []) as PaymentHandle[]
  }

  async function updateName(name: string): Promise<boolean> {
    const authStore = useAuthStore()
    if (!authStore.user) return false
    const { error } = await supabase
      .from('profiles')
      .update({ display_name: name.trim() })
      .eq('id', authStore.user.id)
    if (error) return false
    await authStore.loadProfile()
    return true
  }

  async function addHandle(
    method: PaymentHandle['method'],
    number: string,
    isDefault: boolean,
  ): Promise<boolean> {
    const authStore = useAuthStore()
    if (!authStore.user) return false

    if (isDefault) {
      await supabase
        .from('payment_handles')
        .update({ is_default: false })
        .eq('user_id', authStore.user.id)
    }

    const { error } = await supabase.from('payment_handles').insert({
      user_id: authStore.user.id,
      method,
      number: number.trim(),
      is_default: isDefault,
    })

    if (error) return false
    await loadHandles()
    return true
  }

  async function deleteHandle(id: string) {
    await supabase.from('payment_handles').delete().eq('id', id)
    await loadHandles()
  }

  // Phase 7b — server-side JSON export. UI session wraps the returned string
  // in a Blob + download anchor. Filename convention: `gala-export-YYYY-MM-DD.json`.
  // Rejects if not signed in; otherwise returns a stringified JSONB blob.
  async function exportMyData(): Promise<string | null> {
    const { data, error } = await supabase.rpc('export_my_data')
    if (error || !data) return null
    return JSON.stringify(data, null, 2)
  }

  async function requestAccountDeletion(): Promise<AccountDeletionResult> {
    const { data, error } = await supabase.rpc('request_account_deletion')
    if (error) {
      return { ok: false, reason: 'rpc_error', message: error.message }
    }

    const d = data as {
      ok: boolean
      reason?: 'not_signed_in' | 'balance_open'
      open_settlement_count?: number
    }

    if (d?.ok) return { ok: true }
    return {
      ok: false,
      reason: d?.reason ?? 'rpc_error',
      openSettlementCount: d?.open_settlement_count,
    }
  }

  return {
    handles,
    loadingHandles,
    loadHandles,
    updateName,
    addHandle,
    deleteHandle,
    exportMyData,
    requestAccountDeletion,
  }
}
