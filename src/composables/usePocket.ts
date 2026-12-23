import { ref, computed } from 'vue'
import { supabase } from '@/boot/supabase'
import { useAuthStore } from '@/stores/auth'

export interface PocketWallet {
  id: string
  trip_id: string
  user_id: string
  total_centavos: number
  days: number
  count_group_shares: boolean
  share_range: boolean
}

export interface PocketEnvelope {
  id: string
  wallet_id: string
  name: string
  kind: 'daily' | 'set_aside'
  planned_centavos: number
  sort: number
}

export interface PersonalExpense {
  id: string
  wallet_id: string
  envelope_id: string | null
  amount_centavos: number
  title: string
  spent_at: string
  deleted_at: string | null
  promoted_to_expense_id: string | null
}

export function usePocket() {
  const wallet = ref<PocketWallet | null>(null)
  const envelopes = ref<PocketEnvelope[]>([])
  const personalExpenses = ref<PersonalExpense[]>([])

  // Total spent across all personal expenses (not deleted, not promoted)
  const totalSpentCentavos = computed(() =>
    personalExpenses.value
      .filter(e => !e.deleted_at && !e.promoted_to_expense_id)
      .reduce((sum, e) => sum + e.amount_centavos, 0)
  )

  const remainingCentavos = computed(
    () => (wallet.value?.total_centavos ?? 0) - totalSpentCentavos.value
  )

  async function loadWallet(tripId: string): Promise<PocketWallet | null> {
    const authStore = useAuthStore()
    if (!authStore.user) return null

    const { data } = await supabase
      .from('pocket_wallets')
      .select('*')
      .eq('trip_id', tripId)
      .eq('user_id', authStore.user.id)
      .maybeSingle()

    wallet.value = data as PocketWallet | null

    if (wallet.value) {
      await Promise.all([
        listEnvelopes(wallet.value.id),
        listPersonalExpenses(wallet.value.id)
      ])
    }
    return wallet.value
  }

  async function createWallet(
    tripId: string,
    totalCentavos: number,
    days: number,
    countGroupShares = true
  ): Promise<PocketWallet | null> {
    const authStore = useAuthStore()
    if (!authStore.user) return null

    const { data, error } = await supabase
      .from('pocket_wallets')
      .insert({
        trip_id: tripId,
        user_id: authStore.user.id,
        total_centavos: totalCentavos,
        days,
        count_group_shares: countGroupShares
      })
      .select()
      .single()

    if (error || !data) return null
    wallet.value = data as PocketWallet
    envelopes.value = []
    personalExpenses.value = []
    return wallet.value
  }

  async function updateWallet(
    id: string,
    updates: Partial<
      Pick<PocketWallet, 'total_centavos' | 'days' | 'count_group_shares'>
    >
  ): Promise<boolean> {
    const { error } = await supabase
      .from('pocket_wallets')
      .update(updates)
      .eq('id', id)
    if (!error && wallet.value) Object.assign(wallet.value, updates)
    return !error
  }

  // ─── ENVELOPES ─────────────────────────────────────────────────────────────

  async function listEnvelopes(walletId: string) {
    const { data } = await supabase
      .from('pocket_envelopes')
      .select('*')
      .eq('wallet_id', walletId)
      .order('sort', { ascending: true })
    envelopes.value = (data ?? []) as PocketEnvelope[]
  }

  async function addEnvelope(
    walletId: string,
    name: string,
    kind: 'daily' | 'set_aside',
    plannedCentavos: number
  ): Promise<PocketEnvelope | null> {
    const nextSort = envelopes.value.length
    const { data, error } = await supabase
      .from('pocket_envelopes')
      .insert({
        wallet_id: walletId,
        name,
        kind,
        planned_centavos: plannedCentavos,
        sort: nextSort
      })
      .select()
      .single()
    if (error || !data) return null
    const envelope = data as PocketEnvelope
    envelopes.value.push(envelope)
    return envelope
  }

  async function updateEnvelope(
    id: string,
    updates: Partial<Pick<PocketEnvelope, 'name' | 'planned_centavos' | 'sort'>>
  ): Promise<boolean> {
    const { error } = await supabase
      .from('pocket_envelopes')
      .update(updates)
      .eq('id', id)
    if (!error) {
      const e = envelopes.value.find(e => e.id === id)
      if (e) Object.assign(e, updates)
    }
    return !error
  }

  async function deleteEnvelope(id: string): Promise<boolean> {
    const { error } = await supabase
      .from('pocket_envelopes')
      .delete()
      .eq('id', id)
    if (!error) envelopes.value = envelopes.value.filter(e => e.id !== id)
    return !error
  }

  // ─── PERSONAL EXPENSES ────────────────────────────────────────────────────

  async function listPersonalExpenses(walletId: string) {
    const { data } = await supabase
      .from('personal_expenses')
      .select('*')
      .eq('wallet_id', walletId)
      .is('deleted_at', null)
      .order('spent_at', { ascending: false })
    personalExpenses.value = (data ?? []) as PersonalExpense[]
  }

  async function logPersonalExpense(
    walletId: string,
    amountCentavos: number,
    title: string,
    envelopeId?: string
  ): Promise<PersonalExpense | null> {
    const { data, error } = await supabase
      .from('personal_expenses')
      .insert({
        wallet_id: walletId,
        envelope_id: envelopeId ?? null,
        amount_centavos: amountCentavos,
        title
      })
      .select()
      .single()
    if (error || !data) return null
    const expense = data as PersonalExpense
    personalExpenses.value.unshift(expense)
    return expense
  }

  async function deletePersonalExpense(id: string): Promise<boolean> {
    const now = new Date().toISOString()
    const { error } = await supabase
      .from('personal_expenses')
      .update({ deleted_at: now })
      .eq('id', id)
    if (!error)
      personalExpenses.value = personalExpenses.value.filter(e => e.id !== id)
    return !error
  }

  // Mark a personal expense as promoted to a group expense (audit trail only — no delete)
  async function promoteToGroupExpense(
    id: string,
    groupExpenseId: string
  ): Promise<boolean> {
    const { error } = await supabase
      .from('personal_expenses')
      .update({ promoted_to_expense_id: groupExpenseId })
      .eq('id', id)
    if (!error) {
      const e = personalExpenses.value.find(e => e.id === id)
      if (e) e.promoted_to_expense_id = groupExpenseId
    }
    return !error
  }

  return {
    wallet,
    envelopes,
    personalExpenses,
    totalSpentCentavos,
    remainingCentavos,
    loadWallet,
    createWallet,
    updateWallet,
    listEnvelopes,
    addEnvelope,
    updateEnvelope,
    deleteEnvelope,
    listPersonalExpenses,
    logPersonalExpense,
    deletePersonalExpense,
    promoteToGroupExpense
  }
}
