<template>
  <q-page class="pera-page">
    <!-- Header -->
    <header class="pera-header">
      <div class="pera-header__title">
        <span class="pera-header__label">PERA</span>
        <span class="pera-header__sub">{{ tripName }}</span>
      </div>
      <button
        type="button"
        class="pera-add-btn"
        :aria-label="t('pera.addExpense.title')"
        @click="showAddSheet = true"
      >
        <span class="ms ms--sm" aria-hidden="true">add</span>
        {{ t('pera.addExpense.title') }}
      </button>
    </header>

    <!-- Group / Akin toggle -->
    <div
      class="pera-tab-row"
      role="tablist"
      :aria-label="t('pocket.group') + ' / ' + t('pocket.akin')"
    >
      <button
        type="button"
        role="tab"
        class="pera-tab"
        :class="{ 'pera-tab--active': activeView === 'group' }"
        :aria-selected="activeView === 'group'"
        @click="activeView = 'group'"
      >
        {{ t('pocket.group') }}
      </button>
      <button
        type="button"
        role="tab"
        class="pera-tab"
        :class="{ 'pera-tab--active': activeView === 'akin' }"
        :aria-selected="activeView === 'akin'"
        @click="activeView = 'akin'"
      >
        {{ t('pocket.akin') }}
      </button>
    </div>

    <!-- Akin: Pocket panel -->
    <div v-if="activeView === 'akin'" class="pera-pocket-wrap">
      <PocketPanel :trip-id="tripId" />
    </div>

    <!-- Balance card -->
    <div v-if="activeView === 'group' && !expLoading" class="balance-card">
      <div class="balance-card__inner">
        <span
          class="ms balance-card__icon"
          :class="balanceClass"
          aria-hidden="true"
        >
          {{
            balanceCentavos < 0
              ? 'arrow_upward'
              : balanceCentavos > 0
                ? 'arrow_downward'
                : 'check_circle'
          }}
        </span>
        <div>
          <p class="balance-card__label">{{ balanceLabel }}</p>
          <p class="balance-card__amount" :class="balanceClass">
            {{
              balanceCentavos === 0
                ? t('pera.balance.settled')
                : formatPHP(Math.abs(balanceCentavos))
            }}
          </p>
        </div>
      </div>
    </div>

    <!-- Loading -->
    <div v-if="activeView === 'group' && expLoading" class="pera-list">
      <div v-for="i in 4" :key="i" class="pera-skeleton" />
    </div>

    <!-- Error -->
    <div v-else-if="activeView === 'group' && expError" class="pera-state">
      <span class="ms ms--lg" aria-hidden="true">error_outline</span>
      <p>{{ expError }}</p>
      <button
        class="gala-btn gala-btn--outline pera-state__btn"
        @click="reload"
        >{{ t('common.tryAgain') }}</button
      >
    </div>

    <!-- Empty -->
    <div
      v-else-if="activeView === 'group' && expenses.length === 0"
      class="pera-empty-pad"
    >
      <GEmptyState
        icon="receipt_long"
        :title="t('empty.pera.gastos.title')"
        :body="t('empty.pera.gastos.body')"
      >
        <GButton variant="red" icon-left="add" @click="showAddSheet = true">
          {{ t('empty.pera.gastos.button') }}
        </GButton>
      </GEmptyState>
    </div>

    <!-- Expense list -->
    <div v-else-if="activeView === 'group'" class="pera-list">
      <template v-for="group in expenseGroups" :key="group.date">
        <p class="pera-day-heading">{{ group.label }}</p>
        <ul role="list" class="pera-expense-list">
          <li
            v-for="exp in group.expenses"
            :key="exp.id"
            class="pera-expense-item"
          >
            <ExpenseRow
              :expense="exp"
              :members="members"
              :current-user-id="authStore.user?.id ?? ''"
              @bakit="openBakit(exp)"
            />
            <button
              type="button"
              class="pera-icon-btn"
              :aria-label="`Edit ${exp.description}`"
              @click="openEdit(exp)"
            >
              <span class="ms ms--sm" aria-hidden="true">edit</span>
            </button>
            <button
              type="button"
              class="pera-icon-btn pera-icon-btn--danger"
              :aria-label="`Delete ${exp.description}`"
              @click="initiateDelete(exp.id)"
            >
              <span class="ms ms--sm" aria-hidden="true">delete</span>
            </button>
          </li>
        </ul>
      </template>

      <!-- Settlements -->
      <template v-if="settlements.length > 0">
        <div class="pera-settle-header">
          <p class="pera-day-heading pera-day-heading--settle">{{
            t('settle.title')
          }}</p>
          <button
            type="button"
            class="abono-btn"
            :aria-label="t('abono.openCta')"
            @click="showAbonoSheet = true"
          >
            <span class="ms ms--sm" aria-hidden="true">swap_horiz</span>
            {{ t('abono.openCta') }}
          </button>
        </div>

        <!-- 6c-1: AI settlement hint (only if AI enabled + not dismissed this session) -->
        <div
          v-if="settlementHintText && !hintDismissed"
          class="ai-hint-chip"
          role="status"
          aria-live="polite"
        >
          <span class="ms ms--sm ai-hint-chip__icon" aria-hidden="true"
            >tips_and_updates</span
          >
          <p class="ai-hint-chip__text">{{ settlementHintText }}</p>
          <button
            type="button"
            class="ai-hint-chip__close"
            :aria-label="t('ai.hint.dismiss')"
            @click="hintDismissed = true"
          >
            <span class="ms ms--sm" aria-hidden="true">close</span>
          </button>
        </div>

        <p v-if="settlementError" role="alert" class="settle-error">{{
          settlementError
        }}</p>
        <ul role="list" class="pera-expense-list">
          <li v-for="s in settlements" :key="s.id" class="pera-settlement-item">
            <SettlementRow
              :settlement="s"
              :members="members"
              :current-user-id="authStore.user?.id ?? ''"
              @mark-paid="openMarkPaid(s)"
              @verify="onVerify(s)"
            />
          </li>
        </ul>
      </template>
      <div v-else class="pera-settled-banner">
        <span class="ms ms--sm" aria-hidden="true">check_circle</span>
        {{ t('settle.noSettlements') }}
        <button
          type="button"
          class="abono-link"
          @click="showAbonoSheet = true"
          >{{ t('abono.openCta') }}</button
        >
      </div>

      <!-- Last call (owner only, unlocked trips with pending settlements) -->
      <div v-if="canLastCall" class="last-call">
        <div class="last-call__head">
          <span class="ms ms--sm" aria-hidden="true">lock</span>
          <div>
            <p class="last-call__title">{{ t('settle.lastCall.title') }}</p>
            <p class="last-call__body">{{ t('settle.lastCall.body') }}</p>
          </div>
        </div>
        <button
          type="button"
          class="gala-btn gala-btn--primary last-call__btn"
          :disabled="locking"
          @click="doLastCall"
        >
          {{ locking ? t('pera.addExpense.saving') : t('settle.lastCall.cta') }}
        </button>
      </div>

      <!-- Locked banner (settled trips) -->
      <div v-if="tripStatus === 'settled'" class="locked-banner" role="status">
        <span class="ms ms--sm" aria-hidden="true">lock</span>
        <span class="locked-banner__text">{{
          t('settle.lastCall.locked')
        }}</span>
        <router-link :to="`/trip/${tripId}/recap`" class="locked-banner__link">
          {{ t('recap.open') }}
        </router-link>
      </div>
    </div>

    <!-- Undo bar -->
    <transition name="undo-slide">
      <div v-if="undoExpenseId" class="undo-bar" role="status">
        <span>{{ t('pera.deleted') }}</span>
        <button type="button" class="undo-bar__btn" @click="undoDelete">
          {{ t('pera.undo') }}
        </button>
      </div>
    </transition>

    <!-- Add Expense Sheet -->
    <AddExpenseSheet
      v-model="showAddSheet"
      :trip-id="tripId"
      :members="members"
      :current-user-id="authStore.user?.id ?? ''"
      @saved="onExpenseSaved"
    />

    <!-- Bakit? breakdown sheet -->
    <BakitSheet
      v-if="bakitExpense"
      ref="bakitSheetRef"
      :expense="bakitExpense"
      :members="members"
      :current-user-id="authStore.user?.id ?? ''"
    />

    <!-- Mark-paid sheet (partial or full) -->
    <MarkPaidSheet
      v-model="showMarkPaidSheet"
      :settlement="payingSettlement"
      :members="members"
      @saved="onSettlementSaved"
    />

    <!-- Edit Expense Sheet -->
    <AddExpenseSheet
      v-if="editingExpense"
      v-model="showEditSheet"
      :trip-id="tripId"
      :members="members"
      :current-user-id="authStore.user?.id ?? ''"
      :expense="editingExpense"
      @saved="onExpenseSaved"
      @deleted="initiateDelete"
    />

    <!-- Abono / pahiram transfer sheet (5f-6) -->
    <AbonoSheet
      v-model="showAbonoSheet"
      :trip-id="tripId"
      :members="members"
      :current-user-id="authStore.user?.id ?? ''"
      @saved="onAbonoSaved"
    />
  </q-page>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, inject, nextTick, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { useAuthStore } from '@/stores/auth'
import { useExpenses, type Expense } from '@/composables/useExpenses'
import { useMembers } from '@/composables/useMembers'
import { useSettlements } from '@/composables/useSettlements'
import { useTrips } from '@/composables/useTrips'
import { useAI } from '@/composables/useAI'
import ExpenseRow from '@/components/ExpenseRow.vue'
import SettlementRow from '@/components/SettlementRow.vue'
import AddExpenseSheet from '@/components/AddExpenseSheet.vue'
import AbonoSheet from '@/components/AbonoSheet.vue'
import BakitSheet from '@/components/BakitSheet.vue'
import MarkPaidSheet from '@/components/MarkPaidSheet.vue'
import GEmptyState from '@/components/g/GEmptyState.vue'
import GButton from '@/components/g/GButton.vue'
import PocketPanel from '@/components/PocketPanel.vue'
import { formatPHP } from '@/composables/useCurrency'
import { supabase } from '@/boot/supabase'
import type { DbSettlement } from '@/composables/useSettlements'

const { t } = useI18n()
const route = useRoute()
const authStore = useAuthStore()

const tripId = route.params['id'] as string
const tripName = computed(() => `Trip ${tripId.slice(0, 8)}…`)

const {
  expenses,
  loading: expLoading,
  error: expError,
  listExpenses,
  softDelete
} = useExpenses()
const { members, listMembers } = useMembers()
const { settlements, loadSettlements, verifySettlement } = useSettlements()
const { lockTrip } = useTrips()

const activeView = ref<'group' | 'akin'>('group')
const showAddSheet = ref(false)
const showEditSheet = ref(false)
const showMarkPaidSheet = ref(false)
const showAbonoSheet = ref(false)
const payingSettlement = ref<DbSettlement | null>(null)
const tripStatus = ref('')
const myRole = ref('')
const locking = ref(false)
const editingExpense = ref<Expense | null>(null)
const bakitSheetRef = ref<InstanceType<typeof BakitSheet> | null>(null)
const bakitExpense = ref<Expense | null>(null)
const undoExpenseId = ref<string | null>(null)
let undoTimer: ReturnType<typeof setTimeout> | null = null
const settlementError = ref('')
let settlementErrorTimer: ReturnType<typeof setTimeout> | null = null

// ── 6c-1: AI settlement hints ────────────────────────────────────────────
// Only fires when the AI toggle is on and there are pending settlements.
// Falls back silently on any error — hints are optional polish.
const ai = useAI()
const settlementHintText = ref('')
const hintDismissed = ref(false)
let lastHintKey = ''

function memberDisplay(id: string): string {
  const name = members.value.find(m => m.profile_id === id)?.display_name
  return name && name !== '?' ? name : t('common.formerMember')
}

async function maybeFetchSettlementHint() {
  if (!ai.enabled.value) {
    settlementHintText.value = ''
    return
  }
  const pending = settlements.value.filter(s => s.status === 'pending')
  if (pending.length === 0) {
    settlementHintText.value = ''
    return
  }

  // Key: dedupe calls when the pending set hasn't changed
  const key = pending
    .map(s => `${s.id}:${s.amount_centavos}`)
    .sort()
    .join('|')
  if (key === lastHintKey) return
  lastHintKey = key

  const input = pending.map(s => ({
    from: memberDisplay(s.from_id),
    to: memberDisplay(s.to_id),
    amount_centavos: s.amount_centavos
  }))
  const result = await ai.settlementHint(input)
  if (result.ok) {
    settlementHintText.value = result.value
    hintDismissed.value = false
  } else {
    settlementHintText.value = ''
  }
}

watch(
  () => settlements.value.map(s => s.id).join('|'),
  () => {
    void maybeFetchSettlementHint()
  }
)
watch(ai.enabled, on => {
  if (on) void maybeFetchSettlementHint()
})

// Let TripLayout's + button open this sheet
const registerOpenAddExpense = inject<(fn: () => void) => void>(
  'registerOpenAddExpense'
)

onMounted(async () => {
  registerOpenAddExpense?.(() => {
    showAddSheet.value = true
  })
  await Promise.all([listMembers(tripId), listExpenses(tripId), loadTripMeta()])
  await loadSettlements(tripId, expenses.value)
})

async function loadTripMeta() {
  const { data } = await supabase
    .from('trips')
    .select('status, trip_members!inner(profile_id, role)')
    .eq('id', tripId)
    .eq('trip_members.profile_id', authStore.user?.id ?? '')
    .maybeSingle()
  if (data) {
    tripStatus.value = (data as { status: string }).status
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const tm = (data as any).trip_members?.[0]
    myRole.value = tm?.role ?? ''
  }
}

async function reload() {
  await listExpenses(tripId)
  // nextTick ensures expenses.value is fully committed before settlements recompute
  await nextTick()
  await loadSettlements(tripId, expenses.value, true)
}

async function onExpenseSaved() {
  await reload()
}

function openEdit(exp: Expense) {
  editingExpense.value = exp
  showEditSheet.value = true
}

function openBakit(exp: Expense) {
  bakitExpense.value = exp
  bakitSheetRef.value?.open()
}

function initiateDelete(id: string) {
  if (undoTimer) clearTimeout(undoTimer)
  undoExpenseId.value = id
  undoTimer = setTimeout(() => commitDelete(), 10_000)
}

async function commitDelete() {
  if (!undoExpenseId.value) return
  const id = undoExpenseId.value
  undoExpenseId.value = null
  await softDelete(id, authStore.user?.id ?? '')
  await reload()
}

function undoDelete() {
  if (undoTimer) clearTimeout(undoTimer)
  undoTimer = null
  undoExpenseId.value = null
}

function showSettlementError(msg: string) {
  settlementError.value = msg
  if (settlementErrorTimer) clearTimeout(settlementErrorTimer)
  settlementErrorTimer = setTimeout(() => {
    settlementError.value = ''
  }, 4000)
}

function openMarkPaid(s: DbSettlement) {
  payingSettlement.value = s
  showMarkPaidSheet.value = true
}

async function onSettlementSaved() {
  await loadSettlements(tripId, expenses.value)
}

// Abono rows are inserted directly into settlements with status='pending'.
// Reload without forceRecompute. Abono rows carry `kind='abono'` so even a
// forceRecompute would spare them (expense-kind rows are the only ones cancelled),
// but a plain reload is enough here — AbonoSheet.addAbono already inserted the row.
async function onAbonoSaved() {
  await loadSettlements(tripId, expenses.value)
}

// ── Last call: owner locks the trip balances ───────────────────────────────
const canLastCall = computed(
  () =>
    activeView.value === 'group' &&
    myRole.value === 'owner' &&
    tripStatus.value !== 'settled' &&
    settlements.value.length > 0
)

async function doLastCall() {
  if (!window.confirm(t('settle.lastCall.confirm'))) return
  locking.value = true
  const ok = await lockTrip(tripId)
  locking.value = false
  if (!ok) {
    showSettlementError(t('settle.lastCall.lockError'))
    return
  }
  tripStatus.value = 'settled'
}

async function onVerify(s: { id: string }) {
  const ok = await verifySettlement(s.id)
  if (!ok) {
    showSettlementError(t('settle.verifyError'))
    return
  }
  await loadSettlements(tripId, expenses.value)
}

// Balance for current user
const balanceCentavos = computed(() => {
  const myId = authStore.user?.id ?? ''
  let paid = 0
  let owed = 0
  for (const exp of expenses.value) {
    if (exp.paid_by === myId) paid += exp.amount_centavos
    for (const share of exp.expense_shares) {
      if (share.profile_id === myId) owed += share.final_centavos
    }
  }
  return paid - owed
})

const balanceLabel = computed(() => {
  if (balanceCentavos.value > 0) return t('pera.balance.owedToYou')
  if (balanceCentavos.value < 0) return t('pera.balance.youOwe')
  return ''
})

const balanceClass = computed(() => ({
  'balance--owe': balanceCentavos.value < 0,
  'balance--owed': balanceCentavos.value > 0,
  'balance--clear': balanceCentavos.value === 0
}))

// Group expenses by date, excluding the pending-delete item
const expenseGroups = computed(() => {
  const groups: {
    date: string
    label: string
    expenses: typeof expenses.value
  }[] = []
  const seen = new Map<string, number>()
  const visible = expenses.value.filter(e => e.id !== undoExpenseId.value)

  for (const exp of visible) {
    const date = exp.expense_date
    if (!seen.has(date)) {
      seen.set(date, groups.length)
      groups.push({ date, label: formatDate(date), expenses: [] })
    }
    groups[seen.get(date)!]!.expenses.push(exp)
  }
  return groups
})

function formatDate(date: string): string {
  return new Date(date + 'T00:00:00').toLocaleDateString('en-PH', {
    weekday: 'short',
    month: 'short',
    day: 'numeric'
  })
}
</script>

<style scoped lang="scss">
.pera-page {
  display: flex;
  flex-direction: column;
  min-height: 100%;
}

// Phase 8b/8c: tablet caps the page at a comfortable reading width;
// desktop widens again and reserves a sticky side column (reserved for
// balance + settle panel — filled in by a follow-up pass that restructures
// the template; today the extra space just breathes).
@media (min-width: 600px) {
  .pera-page {
    max-width: 720px;
    margin-inline: auto;
    width: 100%;
  }
}
@media (min-width: 1024px) {
  .pera-page {
    max-width: 1120px;
    padding: 0 32px;
  }
}

.pera-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 20px 8px;
}

@media (min-width: 1024px) {
  .pera-header {
    padding: 24px 0 12px;
  }
  .pera-header__label {
    font-size: 2.25rem;
  }
}

.pera-header__title {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.pera-header__label {
  font-family: var(--gala-font-title);
  font-size: 1.75rem;
  font-weight: 800;
  letter-spacing: -0.03em;
  color: var(--gala-tinta);
  line-height: 1;
}

.pera-header__sub {
  font-size: 0.75rem;
  color: var(--gala-muted);
}

.pera-add-btn {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  min-height: 40px;
  padding: 0 14px;
  border-radius: 99px;
  border: 1.5px solid var(--gala-tinta);
  background: var(--gala-tinta);
  color: #fff;
  font-family: var(--gala-font-ui);
  font-size: 0.8125rem;
  font-weight: 700;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;

  &:focus-visible {
    outline: 2px solid var(--gala-dagat);
    outline-offset: 2px;
  }
}

// Balance card
.balance-card {
  margin: 8px 16px 4px;
  padding: 14px 18px;
  background: #fff;
  border: 1.5px solid var(--gala-card-border);
  border-radius: 14px;
}

.balance-card__inner {
  display: flex;
  align-items: center;
  gap: 12px;
}

.balance-card__icon {
  font-size: 24px !important;
  &.balance--owe {
    color: var(--gala-jeep);
  }
  &.balance--owed {
    color: var(--gala-dahon-text);
  }
  &.balance--clear {
    color: var(--gala-dahon-text);
  }
}

.balance-card__label {
  font-size: 0.75rem;
  color: var(--gala-muted);
  margin: 0;
}

.balance-card__amount {
  font-family: var(--gala-font-money);
  font-size: 1.25rem;
  font-weight: 600;
  margin: 0;

  &.balance--owe {
    color: var(--gala-jeep);
  }
  &.balance--owed {
    color: var(--gala-dahon-text);
  }
  &.balance--clear {
    color: var(--gala-dahon-text);
    font-family: var(--gala-font-ui);
  }
}

// Lists
.pera-list {
  display: flex;
  flex-direction: column;
  padding: 8px 16px 120px;
}

.pera-skeleton {
  height: 56px;
  border-radius: 10px;
  margin: 6px 0;
  background: linear-gradient(
    90deg,
    var(--gala-card-border) 25%,
    var(--gala-papel) 50%,
    var(--gala-card-border) 75%
  );
  background-size: 200% 100%;
  animation: shimmer 1.4s infinite;
}

@keyframes shimmer {
  0% {
    background-position: 200% 0;
  }
  100% {
    background-position: -200% 0;
  }
}

@media (prefers-reduced-motion: reduce) {
  .pera-skeleton {
    animation: none;
    background: var(--gala-card-border);
  }
}

// phase 2.6 — GEmptyState host. Loading/error still use .pera-state.
.pera-empty-pad {
  padding: 16px 20px;
}

.pera-state {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 40px 32px;
  color: var(--gala-muted);
  text-align: center;

  .ms {
    font-size: 48px !important;
  }
}

.pera-state__label {
  font-family: var(--gala-font-title);
  font-size: 1.0625rem;
  font-weight: 700;
  color: var(--gala-tinta);
  margin: 0;
}

.pera-state__hint {
  font-size: 0.875rem;
  color: var(--gala-muted);
  margin: 0;
  line-height: 1.4;
}

.pera-state__btn {
  margin-top: 8px;
  max-width: 180px;
}

.pera-day-heading {
  font-size: 0.75rem;
  font-weight: 700;
  color: var(--gala-muted);
  text-transform: uppercase;
  letter-spacing: 0.06em;
  margin: 16px 0 2px;

  &--settle {
    margin-top: 24px;
    color: var(--gala-tinta);
    text-transform: none;
    font-size: 1rem;
    letter-spacing: 0;
    font-family: var(--gala-font-title);
  }
}

.pera-expense-list {
  list-style: none;
  margin: 0;
  padding: 0;
}

.pera-expense-item {
  display: flex;
  align-items: center;
  border-bottom: 1px solid var(--gala-card-border);

  &:last-child {
    border-bottom: none;
  }

  > :first-child {
    flex: 1;
  }
}

.pera-icon-btn {
  min-width: 44px;
  min-height: 44px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: none;
  background: none;
  color: var(--gala-icon-grey);
  cursor: pointer;
  flex-shrink: 0;
  -webkit-tap-highlight-color: transparent;

  &--danger {
    color: var(--gala-danger-text);
    opacity: 0.7;
  }
  &:focus-visible {
    outline: 2px solid var(--gala-dagat);
    outline-offset: 2px;
    border-radius: 4px;
  }
}

.pera-settlement-item {
  border-bottom: 1px solid var(--gala-card-border);
  &:last-child {
    border-bottom: none;
  }
}

.settle-error {
  font-size: 0.8125rem;
  color: var(--gala-jeep);
  margin: 4px 0 8px;
  padding: 8px 12px;
  background: rgba(200, 64, 47, 0.08);
  border-radius: 8px;
}

.pera-settled-banner {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 24px;
  font-size: 0.875rem;
  color: var(--gala-dahon-text);

  .ms {
    font-size: 18px !important;
  }
}

.pera-settle-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-top: 16px;
}

// ── 6c-1: AI settlement hint chip ──────────────────────────────────────────
.ai-hint-chip {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  padding: 10px 12px;
  margin: 4px 0 8px;
  background: rgba(42, 111, 191, 0.08);
  border: 1px solid rgba(42, 111, 191, 0.25);
  border-radius: 10px;

  &__icon {
    color: var(--gala-dagat);
    flex-shrink: 0;
    margin-top: 2px;
  }
  &__text {
    flex: 1;
    font-size: 0.8125rem;
    color: var(--gala-tinta);
    margin: 0;
    line-height: 1.35;
  }
  &__close {
    width: 44px;
    height: 44px;
    margin: -10px -8px -10px 0;
    background: none;
    border: none;
    color: var(--gala-muted);
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 50%;

    &:hover {
      color: var(--gala-tinta);
      background: rgba(0, 0, 0, 0.04);
    }
    &:focus-visible {
      outline: 2px solid var(--gala-dagat);
      outline-offset: 2px;
    }
  }
}

.abono-btn {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  min-height: 44px;
  padding: 0 12px;
  border-radius: 99px;
  border: 1.5px solid var(--gala-card-border);
  background: #fff;
  color: var(--gala-muted);
  font-family: var(--gala-font-ui);
  font-size: 0.75rem;
  font-weight: 600;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
  transition:
    border-color 0.12s,
    color 0.12s;

  &:hover {
    border-color: var(--gala-tinta);
    color: var(--gala-tinta);
  }
  &:focus-visible {
    outline: 2px solid var(--gala-dagat);
    outline-offset: 2px;
  }
}

.abono-link {
  margin-left: auto;
  min-height: 44px;
  padding: 0 10px;
  border: none;
  background: none;
  color: var(--gala-dagat);
  font-family: var(--gala-font-ui);
  font-size: 0.8125rem;
  font-weight: 600;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;

  &:focus-visible {
    outline: 2px solid var(--gala-dagat);
    outline-offset: 2px;
    border-radius: 4px;
  }
}

// Undo bar
.undo-bar {
  position: fixed;
  bottom: 90px;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 20px;
  background: var(--gala-tinta);
  color: #fff;
  border-radius: 12px;
  font-size: 0.875rem;
  font-weight: 500;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.25);
  white-space: nowrap;
  z-index: 100;
}

.undo-bar__btn {
  border: none;
  background: none;
  color: var(--gala-araw);
  font-weight: 700;
  font-size: 0.875rem;
  cursor: pointer;
  padding: 0;
  min-height: 44px;
}

.undo-slide-enter-active,
.undo-slide-leave-active {
  transition:
    transform 0.2s ease,
    opacity 0.2s ease;
}
.undo-slide-enter-from,
.undo-slide-leave-to {
  transform: translateX(-50%) translateY(20px);
  opacity: 0;
}

// ── Group / Akin toggle ────────────────────────────────────────────────────────

.pera-tab-row {
  display: flex;
  gap: 4px;
  padding: 0 20px;
  margin: 0 0 12px;
  background: var(--gala-papel);
}

.pera-tab {
  flex: 1;
  font-family: var(--gala-font-ui);
  font-size: 0.875rem;
  font-weight: 700;
  color: var(--gala-muted);
  background: transparent;
  border: none;
  border-bottom: 2px solid transparent;
  cursor: pointer;
  min-height: 44px;
  padding: 10px 0;
  -webkit-tap-highlight-color: transparent;
  transition:
    color 0.15s,
    border-color 0.15s;

  &--active {
    color: var(--gala-tinta);
    border-bottom-color: var(--gala-jeep);
  }

  &:focus-visible {
    outline: 2px solid var(--gala-dagat);
    outline-offset: 2px;
    border-radius: 4px;
  }
}

.pera-pocket-wrap {
  padding: 0 20px;
}

// ── Last call banner (owner only) ──────────────────────────────────────────
.last-call {
  margin: 12px 20px 0;
  padding: 14px;
  background: var(--gala-araw);
  border: 1.5px solid var(--gala-tinta);
  border-radius: 14px;
  display: flex;
  flex-direction: column;
  gap: 10px;

  &__head {
    display: flex;
    align-items: flex-start;
    gap: 10px;
    .ms {
      color: var(--gala-tinta);
      flex-shrink: 0;
      margin-top: 2px;
    }
  }

  &__title {
    font-family: var(--gala-font-ui);
    font-size: 0.9375rem;
    font-weight: 700;
    color: var(--gala-tinta);
    margin: 0;
  }

  &__body {
    font-size: 0.8125rem;
    color: var(--gala-tinta);
    opacity: 0.8;
    margin: 2px 0 0;
  }

  &__btn {
    align-self: flex-start;
    min-height: 44px;
    padding: 0 18px;
    font-size: 0.875rem;
  }
}

.locked-banner {
  margin: 12px 20px 0;
  padding: 12px 14px;
  background: var(--gala-tinta);
  color: var(--gala-papel);
  border-radius: 12px;
  display: flex;
  align-items: center;
  gap: 8px;
  font-family: var(--gala-font-ui);
  font-size: 0.8125rem;
  font-weight: 600;

  .ms {
    color: var(--gala-araw);
    flex-shrink: 0;
  }

  &__text {
    flex: 1;
    min-width: 0;
  }

  &__link {
    font-family: var(--gala-font-ui);
    font-size: 0.8125rem;
    font-weight: 700;
    color: var(--gala-araw);
    background: none;
    border: 1px solid var(--gala-araw);
    border-radius: 99px;
    padding: 4px 12px;
    min-height: 32px;
    display: inline-flex;
    align-items: center;
    text-decoration: none;
    flex-shrink: 0;

    &:focus-visible {
      outline: 2px solid var(--gala-araw);
      outline-offset: 2px;
    }
  }
}
</style>
