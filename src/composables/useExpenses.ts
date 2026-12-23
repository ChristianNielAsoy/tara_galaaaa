import { ref } from 'vue'
import { supabase } from '@/boot/supabase'
import { splitMixedBill } from '@/engine'
import { splitWeighted } from '@/engine/split/weighted'
import { useOfflineStore } from '@/stores/offline'
import type { Member } from './useMembers'

export interface ExpenseShare {
  id: string
  profile_id: string
  final_centavos: number
}

// JSONB bucket for any discount/modifier metadata we don't want a column for.
// Currently just `seniorPwdIds`; add fields here as the engine grows.
export interface DiscountMetadata {
  seniorPwdIds?: string[]
  [k: string]: unknown
}

export interface Expense {
  id: string
  trip_id: string
  paid_by: string
  amount_centavos: number
  currency: string
  exchange_rate: number
  description: string
  category: string | null
  expense_date: string
  receipt_url: string | null
  voucher_centavos: number
  voucher_target_id: string | null
  discount_metadata: DiscountMetadata
  created_at: string
  expense_shares: ExpenseShare[]
}

export interface DiscountConfig {
  voucherCentavos?: number
  voucherTargetId?: string | null
  seniorPwdIds?: string[]
}

export type SplitConfig =
  | { mode: 'equal' }
  | { mode: 'custom'; customShares: Record<string, number> } // centavos per person, must sum to total
  | { mode: 'shares'; weights: Record<string, number> } // weight per person
  | { mode: 'libre'; treaterId: string } // treater pays 0, payer fronts it as a gift

export function useExpenses() {
  const expenses = ref<Expense[]>([])
  const loading = ref(false)
  const error = ref('')

  async function listExpenses(tripId: string) {
    loading.value = true
    error.value = ''

    const { data, error: sbError } = await supabase
      .from('expenses')
      .select(
        'id, trip_id, paid_by, amount_centavos, currency, exchange_rate, description, category, expense_date, receipt_url, voucher_centavos, voucher_target_id, discount_metadata, created_at, expense_shares(id, profile_id, final_centavos)'
      )
      .eq('trip_id', tripId)
      .eq('is_deleted', false)
      .order('expense_date', { ascending: false })
      .order('created_at', { ascending: false })

    loading.value = false
    if (sbError) {
      error.value = sbError.message
      return
    }

    expenses.value = (data ?? []) as Expense[]
  }

  async function addExpense(
    tripId: string,
    paidBy: string,
    amountCentavos: number,
    description: string,
    category: string | null,
    members: Member[],
    splitConfig: SplitConfig = { mode: 'equal' },
    currency = 'PHP',
    exchangeRate = 1,
    discount: DiscountConfig = {}
  ): Promise<Expense | null> {
    const today = new Date().toISOString().split('T')[0]!
    const expenseId = crypto.randomUUID()
    const offline = useOfflineStore()

    const metadata: DiscountMetadata = {}
    if (discount.seniorPwdIds && discount.seniorPwdIds.length > 0) {
      metadata.seniorPwdIds = discount.seniorPwdIds
    }

    // Client-generated id so the offline queue can insert both the expense
    // and its shares as a consistent pair without waiting for a server round
    // trip. Supabase inserts respect client-supplied UUIDs.
    const row = {
      id: expenseId,
      trip_id: tripId,
      paid_by: paidBy,
      amount_centavos: amountCentavos,
      currency,
      exchange_rate: exchangeRate,
      description: description.trim(),
      category: category || null,
      expense_date: today,
      created_by: paidBy,
      voucher_centavos: discount.voucherCentavos ?? 0,
      voucher_target_id: discount.voucherTargetId ?? null,
      discount_metadata: metadata
    }

    const shareMap = computeShares(
      amountCentavos,
      paidBy,
      members,
      splitConfig,
      discount
    )
    const shareRows = Object.entries(shareMap).map(([profileId, centavos]) => ({
      expense_id: expenseId,
      profile_id: profileId,
      raw_centavos: centavos,
      discount_centavos: 0,
      final_centavos: centavos
    }))

    const expenseResult = await offline.wrapWrite(
      () => supabase.from('expenses').insert(row).select().single(),
      { operation: 'insert', table: 'expenses', payload: row },
      { idempotencyKey: `expense:${expenseId}`, optimistic: row }
    )

    if (!expenseResult.queued && (expenseResult.error || !expenseResult.data))
      return null

    const shareResult = await offline.wrapWrite(
      () => supabase.from('expense_shares').insert(shareRows).select(),
      { operation: 'insert', table: 'expense_shares', payload: shareRows },
      { idempotencyKey: `expense_shares:${expenseId}` }
    )

    // Online-only rollback: expense persisted but shares failed → soft-delete.
    // Offline: both calls are queued as a pair; the server processes them in
    // order and either both succeed or flushOnline parks the shares entry.
    if (!shareResult.queued && shareResult.error) {
      await supabase
        .from('expenses')
        .update({ is_deleted: true })
        .eq('id', expenseId)
      return null
    }

    const synthesizedShares: ExpenseShare[] = shareRows.map(r => ({
      id: crypto.randomUUID(),
      profile_id: r.profile_id,
      final_centavos: r.final_centavos
    }))

    return {
      ...row,
      receipt_url: null,
      discount_metadata: metadata,
      created_at: new Date().toISOString(),
      expense_shares: synthesizedShares
    } as Expense
  }

  async function softDelete(id: string, deletedBy: string) {
    const now = new Date().toISOString()
    await supabase
      .from('expenses')
      .update({ is_deleted: true, deleted_at: now, deleted_by: deletedBy })
      .eq('id', id)
    expenses.value = expenses.value.filter(e => e.id !== id)
  }

  async function restoreExpense(id: string): Promise<boolean> {
    const { error: sbError } = await supabase
      .from('expenses')
      .update({ is_deleted: false, deleted_at: null, deleted_by: null })
      .eq('id', id)
    return !sbError
  }

  // Edit metadata and optionally re-split.
  // If amount_centavos or paid_by changes and members + splitConfig are provided,
  // existing shares are deleted and recomputed.
  async function editExpense(
    id: string,
    updates: Partial<
      Pick<
        Expense,
        | 'description'
        | 'category'
        | 'expense_date'
        | 'amount_centavos'
        | 'paid_by'
      >
    >,
    members?: Member[],
    splitConfig?: SplitConfig
  ): Promise<boolean> {
    const offline = useOfflineStore()
    const values = { ...updates, updated_at: new Date().toISOString() }

    const result = await offline.wrapWrite(
      () => supabase.from('expenses').update(values).eq('id', id).select(),
      {
        operation: 'update',
        table: 'expenses',
        payload: { match: { id }, values }
      },
      { idempotencyKey: `expense:${id}:edit:${Date.now()}` }
    )

    if (!result.queued && result.error) return false

    const reshareNeeded =
      (updates.amount_centavos !== undefined ||
        updates.paid_by !== undefined) &&
      members &&
      splitConfig

    if (reshareNeeded) {
      const existing = expenses.value.find(e => e.id === id)
      const amount = updates.amount_centavos ?? existing?.amount_centavos ?? 0
      const paidBy = updates.paid_by ?? existing?.paid_by ?? ''

      // Shares rewrite stays online-only. Editing an expense during offline is
      // rare enough that queueing a delete+insert pair for shares isn't worth
      // the race-window risk — flushOnline doesn't guarantee strict ordering
      // across tables once latencies vary. If offline and reshare is needed,
      // the caller should re-save once reconnected (editExpense still returns
      // true so the metadata edit persists in the queue).
      if (offline.isOnline) {
        await supabase.from('expense_shares').delete().eq('expense_id', id)

        const shareMap = computeShares(amount, paidBy, members!, splitConfig!)
        const shareRows = Object.entries(shareMap).map(
          ([profileId, centavos]) => ({
            expense_id: id,
            profile_id: profileId,
            raw_centavos: centavos,
            discount_centavos: 0,
            final_centavos: centavos
          })
        )
        await supabase.from('expense_shares').insert(shareRows)
      }
    }

    // Reflect update in local reactive list
    const idx = expenses.value.findIndex(e => e.id === id)
    if (idx !== -1) {
      expenses.value[idx] = { ...expenses.value[idx]!, ...updates }
    }

    return true
  }

  return {
    expenses,
    loading,
    error,
    listExpenses,
    addExpense,
    softDelete,
    restoreExpense,
    editExpense
  }
}

function computeShares(
  amountCentavos: number,
  paidBy: string,
  members: Member[],
  splitConfig: SplitConfig,
  discount: DiscountConfig = {}
): Record<string, number> {
  const participants = members.map(m => m.profile_id)
  const discountMods = {
    voucherCentavos:
      discount.voucherCentavos && discount.voucherCentavos > 0
        ? discount.voucherCentavos
        : undefined,
    voucherTargetId: discount.voucherTargetId ?? undefined,
    seniorPWDIds:
      discount.seniorPwdIds && discount.seniorPwdIds.length > 0
        ? discount.seniorPwdIds
        : undefined
  }

  if (splitConfig.mode === 'equal') {
    const result = splitMixedBill({
      id: 'tmp',
      lines: [
        {
          id: 'line-1',
          description: '',
          amountCentavos,
          mode: 'equal',
          participants,
          skipOverflow: 'spread'
        }
      ],
      allParticipants: participants,
      roundingRule: 'peso',
      roundingAbsorberId: paidBy,
      ...discountMods
    })
    return Object.fromEntries(result.map(s => [s.profileId, s.shareCentavos]))
  }

  if (splitConfig.mode === 'custom') {
    // Use provided exact amounts; absorber gets any rounding remainder.
    // Voucher/senior discounts are not applied to custom shares — the user
    // already dictated the exact number for each person.
    return { ...splitConfig.customShares }
  }

  if (splitConfig.mode === 'shares') {
    const weights = splitConfig.weights
    const activeIds = Object.keys(weights).filter(id => (weights[id] ?? 0) > 0)
    if (activeIds.length === 0) return {}
    const activeWeights = Object.fromEntries(
      activeIds.map(id => [id, weights[id]!])
    )
    const weighted = splitWeighted(amountCentavos, activeWeights)
    // Participants with weight 0 get 0
    return Object.fromEntries(participants.map(id => [id, weighted[id] ?? 0]))
  }

  if (splitConfig.mode === 'libre') {
    const result = splitMixedBill({
      id: 'tmp',
      lines: [
        {
          id: 'line-1',
          description: '',
          amountCentavos,
          mode: 'libre',
          participants,
          treaterId: splitConfig.treaterId,
          skipOverflow: 'spread'
        }
      ],
      allParticipants: participants,
      roundingRule: 'none',
      roundingAbsorberId: splitConfig.treaterId,
      ...discountMods
    })
    return Object.fromEntries(result.map(s => [s.profileId, s.shareCentavos]))
  }

  return {}
}
