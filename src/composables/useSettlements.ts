import { ref } from 'vue'
import { supabase } from '@/boot/supabase'
import { netBalances, minTransfers } from '@/engine/balance'
import { useOfflineStore } from '@/stores/offline'
import type { PersonShare } from '@/engine/types'
import type { Expense } from './useExpenses'

export interface DbSettlement {
  id: string
  trip_id: string
  from_id: string
  to_id: string
  amount_centavos: number
  status: 'pending' | 'paid' | 'verified' | 'cancelled'
  paid_at: string | null
  verified_at: string | null
  proof_url: string | null
  kind: 'expense' | 'abono'
  note: string | null
}

export function useSettlements() {
  const settlements = ref<DbSettlement[]>([])

  async function loadSettlements(
    tripId: string,
    expenses: Expense[],
    forceRecompute = false
  ) {
    if (expenses.length === 0) {
      settlements.value = []
      return
    }

    // Normal load: return existing rows so paid/verified statuses are preserved
    if (!forceRecompute) {
      const { data: existing } = await supabase
        .from('settlements')
        .select('*')
        .eq('trip_id', tripId)
        .neq('status', 'cancelled')

      if (existing && existing.length > 0) {
        settlements.value = existing as DbSettlement[]
        return
      }
    }

    // forceRecompute: cancel pending EXPENSE-derived settlements only.
    // Paid/verified rows are real money that moved; abono rows are manual
    // entries that aren't computed from expense shares — both must be preserved.
    if (forceRecompute) {
      await supabase
        .from('settlements')
        .update({ status: 'cancelled' })
        .eq('trip_id', tripId)
        .eq('status', 'pending')
        .eq('kind', 'expense')
    }

    // Recompute from current expense shares and persist
    const personShares = buildPersonShares(expenses)
    if (personShares.length === 0) {
      settlements.value = []
      return
    }

    const balances = netBalances(personShares)
    const transfers = minTransfers(balances)

    if (transfers.length > 0) {
      const rows = transfers.map(t => ({
        trip_id: tripId,
        from_id: t.fromId,
        to_id: t.toId,
        amount_centavos: t.amountCentavos,
        status: 'pending',
        kind: 'expense'
      }))
      await supabase.from('settlements').insert(rows)
    }

    // Reload all non-cancelled rows so paid/verified ones stay visible
    const { data: all } = await supabase
      .from('settlements')
      .select('*')
      .eq('trip_id', tripId)
      .neq('status', 'cancelled')

    settlements.value = (all ?? []) as DbSettlement[]
  }

  async function markSettlementPaid(id: string): Promise<boolean> {
    const offline = useOfflineStore()
    const values = { status: 'paid', paid_at: new Date().toISOString() }
    const result = await offline.wrapWrite(
      () => supabase.from('settlements').update(values).eq('id', id).select(),
      {
        operation: 'update',
        table: 'settlements',
        payload: { match: { id }, values }
      },
      { idempotencyKey: `settlement:${id}:paid` }
    )

    // Optimistic update either way — the row is already visible in the list.
    const row = settlements.value.find(s => s.id === id)
    if (row && (result.queued || !result.error)) {
      row.status = 'paid'
      row.paid_at = values.paid_at
    }
    return result.queued || !result.error
  }

  async function verifySettlement(id: string): Promise<boolean> {
    const offline = useOfflineStore()
    const values = { status: 'verified', verified_at: new Date().toISOString() }
    const result = await offline.wrapWrite(
      () => supabase.from('settlements').update(values).eq('id', id).select(),
      {
        operation: 'update',
        table: 'settlements',
        payload: { match: { id }, values }
      },
      { idempotencyKey: `settlement:${id}:verified` }
    )

    const row = settlements.value.find(s => s.id === id)
    if (row && (result.queued || !result.error)) {
      row.status = 'verified'
      row.verified_at = values.verified_at
    }
    return result.queued || !result.error
  }

  // Abono / pahiram — manual transfer not derived from an expense.
  // Inserts a pending settlement with kind='abono' that forceRecompute leaves alone.
  async function addAbono(
    tripId: string,
    fromId: string,
    toId: string,
    amountCentavos: number,
    note?: string
  ): Promise<DbSettlement | null> {
    const row = {
      trip_id: tripId,
      from_id: fromId,
      to_id: toId,
      amount_centavos: amountCentavos,
      status: 'pending' as const,
      kind: 'abono' as const,
      note: note?.trim() || null
    }
    const { data, error } = await supabase
      .from('settlements')
      .insert(row)
      .select()
      .single()
    if (error || !data) return null
    const inserted = data as DbSettlement
    settlements.value = [...settlements.value, inserted]
    return inserted
  }

  return {
    settlements,
    loadSettlements,
    markSettlementPaid,
    verifySettlement,
    addAbono
  }
}

function buildPersonShares(expenses: Expense[]): PersonShare[] {
  const paidMap: Record<string, number> = {}
  const owedMap: Record<string, number> = {}

  for (const exp of expenses) {
    paidMap[exp.paid_by] = (paidMap[exp.paid_by] ?? 0) + exp.amount_centavos
    for (const share of exp.expense_shares) {
      owedMap[share.profile_id] =
        (owedMap[share.profile_id] ?? 0) + share.final_centavos
    }
  }

  const allIds = new Set([...Object.keys(paidMap), ...Object.keys(owedMap)])
  return Array.from(allIds).map(id => ({
    profileId: id,
    paidCentavos: paidMap[id] ?? 0,
    shareCentavos: owedMap[id] ?? 0,
    netCentavos: (paidMap[id] ?? 0) - (owedMap[id] ?? 0),
    bakit: ''
  }))
}
