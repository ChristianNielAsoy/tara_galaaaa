<template>
  <div class="pocket-panel">
    <!-- No wallet — setup -->
    <template v-if="!loading && !wallet">
      <div class="pocket-empty">
        <span class="ms ms--lg pocket-empty__icon" aria-hidden="true"
          >account_balance_wallet</span
        >
        <p>{{ t('pocket.wallet.setup') }}</p>
      </div>

      <button
        type="button"
        class="gala-btn gala-btn--primary"
        @click="showSetupSheet = true"
      >
        {{ t('pocket.wallet.setup') }}
      </button>
    </template>

    <!-- Loading -->
    <div v-else-if="loading" class="pocket-skeleton" />

    <!-- Wallet view -->
    <template v-else-if="wallet">
      <!-- Budget card -->
      <div class="pocket-card">
        <div class="pocket-card__head">
          <p class="pocket-card__label">{{ t('pocket.wallet.total') }}</p>
          <button
            type="button"
            class="pocket-edit-btn"
            :aria-label="t('pocket.wallet.edit')"
            @click="openEditWallet"
          >
            <span class="ms ms--sm" aria-hidden="true">edit</span>
          </button>
        </div>

        <p class="pocket-card__amount">{{ formatPHP(remainingCentavos) }}</p>
        <p class="pocket-card__sub">
          {{
            t('pocket.wallet.remainingOf', {
              amount: formatPHP(wallet.total_centavos)
            })
          }}
        </p>

        <q-linear-progress
          :value="Math.min(spentRatio, 1)"
          class="pocket-progress"
          :color="
            spentRatio >= 1 ? 'red-7' : spentRatio > 0.8 ? 'amber-7' : 'green-7'
          "
          track-color="grey-3"
          rounded
          size="10px"
        />

        <div class="pocket-card__row">
          <span class="pocket-card__row-label">{{
            t('pocket.envelope.spent')
          }}</span>
          <span class="pocket-card__row-value">{{
            formatPHP(totalSpentCentavos)
          }}</span>
        </div>

        <div v-if="wallet.days > 0" class="pocket-card__row">
          <span class="pocket-card__row-label"
            >{{ wallet.days }} {{ t('pocket.wallet.days') }}</span
          >
          <span class="pocket-card__row-value">
            {{ formatPHP(Math.round(wallet.total_centavos / wallet.days)) }}
            {{ t('pocket.wallet.dailyRate') }}
          </span>
        </div>
      </div>

      <!-- Envelopes -->
      <section class="pocket-section" :aria-label="t('pocket.envelope.spent')">
        <div class="pocket-section__head">
          <h3 class="pocket-section__heading">{{
            t('pocket.section.envelopes')
          }}</h3>
          <button
            type="button"
            class="pocket-section__add"
            @click="showEnvelopeSheet = true"
          >
            <span class="ms ms--sm" aria-hidden="true">add</span>
            {{ t('pocket.envelope.add') }}
          </button>
        </div>

        <p v-if="envelopes.length === 0" class="pocket-empty-row">
          {{ t('pocket.envelope.empty') }}
        </p>

        <ul v-else class="envelope-list" role="list">
          <li v-for="env in envelopes" :key="env.id" class="envelope-row">
            <span class="envelope-name">{{ env.name }}</span>
            <span class="envelope-kind">{{
              env.kind === 'daily'
                ? t('pocket.envelope.daily')
                : t('pocket.envelope.setAside')
            }}</span>
            <span class="envelope-amount">{{
              formatPHP(env.planned_centavos)
            }}</span>
            <button
              type="button"
              class="envelope-del-btn"
              :aria-label="t('pocket.envelope.deleteAria', { name: env.name })"
              @click="doDeleteEnvelope(env.id)"
            >
              <span class="ms ms--sm" aria-hidden="true">close</span>
            </button>
          </li>
        </ul>
      </section>

      <!-- Personal expenses -->
      <section class="pocket-section">
        <div class="pocket-section__head">
          <h3 class="pocket-section__heading">{{
            t('pocket.section.recent')
          }}</h3>
          <button
            type="button"
            class="pocket-section__add"
            @click="showLogSheet = true"
          >
            <span class="ms ms--sm" aria-hidden="true">add</span>
            {{ t('pocket.log.title') }}
          </button>
        </div>

        <p v-if="personalExpenses.length === 0" class="pocket-empty-row">
          {{ t('pocket.log.empty') }}
        </p>

        <ul v-else class="pexpense-list" role="list">
          <li
            v-for="pexp in personalExpenses"
            :key="pexp.id"
            class="pexpense-row"
          >
            <div class="pexpense-row__body">
              <span class="pexpense-row__title">{{ pexp.title }}</span>
              <span class="pexpense-row__meta">
                {{ envelopeName(pexp.envelope_id) }} ·
                {{ formatDate(pexp.spent_at) }}
              </span>
            </div>
            <span class="pexpense-row__amount">{{
              formatPHP(pexp.amount_centavos)
            }}</span>
            <button
              v-if="!pexp.promoted_to_expense_id"
              type="button"
              class="pexpense-promote-btn"
              :aria-label="t('pocket.promote')"
              @click="doPromote(pexp)"
            >
              <span class="ms ms--sm" aria-hidden="true">group_add</span>
            </button>
            <button
              type="button"
              class="pexpense-del-btn"
              :aria-label="t('pocket.log.deleteAria', { title: pexp.title })"
              @click="doDelPexp(pexp.id)"
            >
              <span class="ms ms--sm" aria-hidden="true">close</span>
            </button>
          </li>
        </ul>
      </section>
    </template>

    <!-- ── Setup wallet sheet ────────────────────────────────────────────── -->
    <q-dialog v-model="showSetupSheet">
      <div
        class="pocket-sheet"
        role="dialog"
        :aria-label="t('pocket.wallet.setup')"
      >
        <div class="pocket-sheet__handle" aria-hidden="true" />
        <h2 class="pocket-sheet__heading">{{ t('pocket.wallet.setup') }}</h2>

        <label class="pocket-label" for="w-total"
          >{{ t('pocket.wallet.total') }} (₱)</label
        >
        <input
          id="w-total"
          v-model.number="setupForm.totalPesos"
          type="number"
          class="pocket-input"
          min="0"
          step="1"
          inputmode="numeric"
        />

        <label class="pocket-label" for="w-days">{{
          t('pocket.wallet.days')
        }}</label>
        <input
          id="w-days"
          v-model.number="setupForm.days"
          type="number"
          class="pocket-input"
          min="1"
          step="1"
          inputmode="numeric"
        />

        <label class="pocket-toggle-row">
          <span>{{ t('pocket.wallet.countGroupShares') }}</span>
          <input
            v-model="setupForm.countGroupShares"
            type="checkbox"
            class="pocket-toggle-input"
            role="switch"
          />
        </label>

        <p v-if="setupError" class="pocket-error" role="alert">{{
          setupError
        }}</p>

        <div class="pocket-sheet__actions">
          <button
            type="button"
            class="gala-btn gala-btn--primary"
            :disabled="!setupForm.totalPesos || setupForm.days < 1 || saving"
            @click="doSaveWallet"
          >
            {{
              saving
                ? '…'
                : wallet
                  ? t('pocket.wallet.edit')
                  : t('pocket.wallet.setup')
            }}
          </button>
          <button
            type="button"
            class="gala-btn gala-btn--ghost"
            @click="showSetupSheet = false"
          >
            {{ t('common.close') }}
          </button>
        </div>
      </div>
    </q-dialog>

    <!-- ── Add envelope sheet ────────────────────────────────────────────── -->
    <q-dialog v-model="showEnvelopeSheet">
      <div
        class="pocket-sheet"
        role="dialog"
        :aria-label="t('pocket.envelope.add')"
      >
        <div class="pocket-sheet__handle" aria-hidden="true" />
        <h2 class="pocket-sheet__heading">{{ t('pocket.envelope.add') }}</h2>

        <label class="pocket-label" for="env-name">{{
          t('pocket.envelope.name')
        }}</label>
        <input
          id="env-name"
          v-model="envForm.name"
          type="text"
          class="pocket-input"
          :placeholder="t('pocket.envelope.namePlaceholder')"
        />

        <label class="pocket-label">{{ t('pocket.envelope.kind') }}</label>
        <div
          class="pocket-kind-row"
          role="group"
          :aria-label="t('pocket.envelope.kindAria')"
        >
          <button
            type="button"
            class="pocket-kind-btn"
            :class="{ 'pocket-kind-btn--active': envForm.kind === 'daily' }"
            :aria-pressed="envForm.kind === 'daily'"
            @click="envForm.kind = 'daily'"
          >
            {{ t('pocket.envelope.daily') }}
          </button>
          <button
            type="button"
            class="pocket-kind-btn"
            :class="{ 'pocket-kind-btn--active': envForm.kind === 'set_aside' }"
            :aria-pressed="envForm.kind === 'set_aside'"
            @click="envForm.kind = 'set_aside'"
          >
            {{ t('pocket.envelope.setAside') }}
          </button>
        </div>

        <label class="pocket-label" for="env-amount"
          >{{ t('pocket.envelope.plannedAmount') }} (₱)</label
        >
        <input
          id="env-amount"
          v-model.number="envForm.plannedPesos"
          type="number"
          class="pocket-input"
          min="0"
          step="1"
          inputmode="numeric"
        />

        <div class="pocket-sheet__actions">
          <button
            type="button"
            class="gala-btn gala-btn--primary"
            :disabled="!envForm.name.trim() || !envForm.plannedPesos || saving"
            @click="doAddEnvelope"
          >
            {{ saving ? '…' : t('pocket.envelope.add') }}
          </button>
          <button
            type="button"
            class="gala-btn gala-btn--ghost"
            @click="showEnvelopeSheet = false"
          >
            {{ t('common.close') }}
          </button>
        </div>
      </div>
    </q-dialog>

    <!-- ── Log personal expense sheet ────────────────────────────────────── -->
    <q-dialog v-model="showLogSheet">
      <div
        class="pocket-sheet"
        role="dialog"
        :aria-label="t('pocket.log.title')"
      >
        <div class="pocket-sheet__handle" aria-hidden="true" />
        <h2 class="pocket-sheet__heading">{{ t('pocket.log.title') }}</h2>

        <label class="pocket-label" for="log-amount"
          >{{ t('pocket.log.amount') }} (₱)</label
        >
        <input
          id="log-amount"
          v-model.number="logForm.amountPesos"
          type="number"
          class="pocket-input"
          min="0"
          step="0.01"
          inputmode="decimal"
        />

        <label class="pocket-label" for="log-title">{{
          t('pocket.log.what')
        }}</label>
        <input
          id="log-title"
          v-model="logForm.title"
          type="text"
          class="pocket-input"
          :placeholder="t('pocket.log.whatPlaceholder')"
        />

        <label class="pocket-label" for="log-env">{{
          t('pocket.log.envelope')
        }}</label>
        <select id="log-env" v-model="logForm.envelopeId" class="pocket-select">
          <option :value="null">{{ t('pocket.log.noEnvelope') }}</option>
          <option v-for="env in envelopes" :key="env.id" :value="env.id">{{
            env.name
          }}</option>
        </select>

        <div class="pocket-sheet__actions">
          <button
            type="button"
            class="gala-btn gala-btn--primary"
            :disabled="!logForm.amountPesos || !logForm.title.trim() || saving"
            @click="doLog"
          >
            {{ saving ? '…' : t('pocket.log.save') }}
          </button>
          <button
            type="button"
            class="gala-btn gala-btn--ghost"
            @click="showLogSheet = false"
          >
            {{ t('common.close') }}
          </button>
        </div>
      </div>
    </q-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, reactive } from 'vue'
import { useI18n } from 'vue-i18n'
import { usePocket } from '@/composables/usePocket'
import type { PersonalExpense } from '@/composables/usePocket'
import { formatPHP } from '@/composables/useCurrency'

const props = defineProps<{
  tripId: string
}>()

const { t } = useI18n()
const {
  wallet,
  envelopes,
  personalExpenses,
  totalSpentCentavos,
  remainingCentavos,
  loadWallet,
  createWallet,
  updateWallet,
  addEnvelope,
  deleteEnvelope,
  logPersonalExpense,
  deletePersonalExpense
} = usePocket()

const loading = ref(false)
const saving = ref(false)

// Sheet visibility
const showSetupSheet = ref(false)
const showEnvelopeSheet = ref(false)
const showLogSheet = ref(false)

// Setup form
const setupForm = reactive({ totalPesos: 0, days: 1, countGroupShares: true })
const setupError = ref('')

// Envelope form
const envForm = reactive({
  name: '',
  kind: 'daily' as 'daily' | 'set_aside',
  plannedPesos: 0
})

// Log form
const logForm = reactive({
  amountPesos: 0,
  title: '',
  envelopeId: null as string | null
})

const spentRatio = computed(() =>
  wallet.value?.total_centavos
    ? totalSpentCentavos.value / wallet.value.total_centavos
    : 0
)

function envelopeName(id: string | null): string {
  if (!id) return t('pocket.log.noEnvelope')
  return envelopes.value.find(e => e.id === id)?.name ?? '?'
}

function formatDate(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric'
    })
  } catch {
    return iso
  }
}

onMounted(async () => {
  loading.value = true
  await loadWallet(props.tripId)
  loading.value = false
})

function openEditWallet() {
  if (!wallet.value) return
  setupForm.totalPesos = Math.round(wallet.value.total_centavos / 100)
  setupForm.days = wallet.value.days
  setupForm.countGroupShares = wallet.value.count_group_shares
  showSetupSheet.value = true
}

async function doSaveWallet() {
  saving.value = true
  setupError.value = ''
  const totalCentavos = setupForm.totalPesos * 100

  const ok = wallet.value
    ? await updateWallet(wallet.value.id, {
        total_centavos: totalCentavos,
        days: setupForm.days,
        count_group_shares: setupForm.countGroupShares
      })
    : !!(await createWallet(
        props.tripId,
        totalCentavos,
        setupForm.days,
        setupForm.countGroupShares
      ))

  saving.value = false
  if (!ok) {
    setupError.value = t('pocket.wallet.saveError')
    return
  }
  showSetupSheet.value = false
}

async function doAddEnvelope() {
  if (!wallet.value) return
  saving.value = true
  const result = await addEnvelope(
    wallet.value.id,
    envForm.name.trim(),
    envForm.kind,
    envForm.plannedPesos * 100
  )
  saving.value = false
  if (result) {
    showEnvelopeSheet.value = false
    envForm.name = ''
    envForm.plannedPesos = 0
  }
}

async function doDeleteEnvelope(id: string) {
  await deleteEnvelope(id)
}

async function doLog() {
  if (!wallet.value) return
  saving.value = true
  const result = await logPersonalExpense(
    wallet.value.id,
    Math.round(logForm.amountPesos * 100),
    logForm.title.trim(),
    logForm.envelopeId ?? undefined
  )
  saving.value = false
  if (result) {
    showLogSheet.value = false
    logForm.amountPesos = 0
    logForm.title = ''
    logForm.envelopeId = null
  }
}

async function doDelPexp(id: string) {
  await deletePersonalExpense(id)
}

async function doPromote(_pexp: PersonalExpense) {
  // Promote shows a hint for now; wiring to AddExpenseSheet pre-fill is deferred.
  // TODO: emit event to parent which opens the AddExpenseSheet pre-filled with this amount/title
  // and then calls promoteToGroupExpense with the resulting group expense id.
}
</script>

<style scoped lang="scss">
.pocket-panel {
  display: flex;
  flex-direction: column;
  gap: 14px;
  padding: 0 0 24px;
}

.pocket-empty {
  text-align: center;
  color: var(--gala-muted);
  padding: 24px 12px;
  background: #fff;
  border: 1px solid var(--gala-card-border);
  border-radius: 14px;

  &__icon {
    font-size: 48px !important;
    opacity: 0.5;
    display: block;
    margin-bottom: 6px;
  }
  p {
    font-size: 0.875rem;
    margin: 0;
  }
}

.pocket-empty-row {
  font-size: 0.875rem;
  color: var(--gala-muted);
  padding: 8px 0;
  margin: 0;
}

.pocket-skeleton {
  height: 160px;
  border-radius: 14px;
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
  .pocket-skeleton {
    animation: none;
    background: var(--gala-card-border);
  }
}

// ── Budget card ────────────────────────────────────────────────────────────────

.pocket-card {
  background: #fff;
  border: 1px solid var(--gala-card-border);
  border-radius: 14px;
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.pocket-card__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.pocket-card__label {
  font-size: 0.75rem;
  font-weight: 700;
  color: var(--gala-muted);
  text-transform: uppercase;
  letter-spacing: 0.05em;
  margin: 0;
}

.pocket-edit-btn {
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: none;
  border: none;
  color: var(--gala-muted);
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
  &:focus-visible {
    outline: 2px solid var(--gala-dagat);
    outline-offset: 2px;
    border-radius: 50%;
  }
}

.pocket-card__amount {
  font-family: var(--gala-font-money);
  font-size: 1.75rem;
  font-weight: 700;
  color: var(--gala-tinta);
  margin: 0;
}

.pocket-card__sub {
  font-family: var(--gala-font-money);
  font-size: 0.8125rem;
  color: var(--gala-muted);
  margin: 0;
}

.pocket-progress {
  border-radius: 99px;
}

.pocket-card__row {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.pocket-card__row-label {
  font-size: 0.8125rem;
  color: var(--gala-muted);
}

.pocket-card__row-value {
  font-family: var(--gala-font-money);
  font-size: 0.875rem;
  color: var(--gala-tinta);
}

// ── Sections ───────────────────────────────────────────────────────────────────

.pocket-section {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.pocket-section__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.pocket-section__heading {
  font-family: var(--gala-font-title);
  font-size: 0.9375rem;
  font-weight: 700;
  color: var(--gala-tinta);
  margin: 0;
}

.pocket-section__add {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-family: var(--gala-font-ui);
  font-size: 0.8125rem;
  font-weight: 700;
  color: var(--gala-dagat);
  background: none;
  border: none;
  cursor: pointer;
  min-height: 44px;
  padding: 0 4px;
  -webkit-tap-highlight-color: transparent;
  &:focus-visible {
    outline: 2px solid var(--gala-dagat);
    outline-offset: 2px;
    border-radius: 4px;
  }
}

// ── Envelopes ──────────────────────────────────────────────────────────────────

.envelope-list,
.pexpense-list {
  list-style: none;
  margin: 0;
  padding: 0;
  background: #fff;
  border: 1px solid var(--gala-card-border);
  border-radius: 12px;
  overflow: hidden;
}

.envelope-row {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 14px;
  border-bottom: 1px solid var(--gala-card-border);
  min-height: 48px;

  &:last-child {
    border-bottom: none;
  }
}

.envelope-name {
  flex: 1;
  font-size: 0.9375rem;
  color: var(--gala-tinta);
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.envelope-kind {
  font-size: 0.6875rem;
  font-weight: 700;
  padding: 2px 8px;
  border-radius: 99px;
  background: var(--gala-card-border);
  color: var(--gala-muted);
  flex-shrink: 0;
}

.envelope-amount {
  font-family: var(--gala-font-money);
  font-size: 0.875rem;
  color: var(--gala-tinta);
  flex-shrink: 0;
}

.envelope-del-btn,
.pexpense-del-btn,
.pexpense-promote-btn {
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: none;
  border: none;
  color: var(--gala-muted);
  cursor: pointer;
  flex-shrink: 0;
  opacity: 0.7;
  -webkit-tap-highlight-color: transparent;
  &:focus-visible {
    outline: 2px solid var(--gala-dagat);
    outline-offset: 2px;
    border-radius: 50%;
  }
}

.pexpense-promote-btn {
  color: var(--gala-dagat);
  opacity: 1;
}

// ── Personal expenses ──────────────────────────────────────────────────────────

.pexpense-row {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 14px;
  border-bottom: 1px solid var(--gala-card-border);
  min-height: 48px;

  &:last-child {
    border-bottom: none;
  }

  &__body {
    flex: 1;
    display: flex;
    flex-direction: column;
    min-width: 0;
  }

  &__title {
    font-size: 0.9375rem;
    color: var(--gala-tinta);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  &__meta {
    font-size: 0.75rem;
    color: var(--gala-muted);
  }

  &__amount {
    font-family: var(--gala-font-money);
    font-size: 0.875rem;
    color: var(--gala-tinta);
    flex-shrink: 0;
  }
}

// ── Sheets ─────────────────────────────────────────────────────────────────────

.pocket-sheet {
  width: 100%;
  border-radius: 22px !important;
  padding: 10px 20px calc(24px + env(safe-area-inset-bottom, 0px));
  background: var(--gala-papel);
  display: flex;
  flex-direction: column;
  gap: 10px;
  max-height: 85vh;
  overflow-y: auto;

  &__handle {
    width: 36px;
    height: 4px;
    border-radius: 2px;
    background: var(--gala-card-border);
    align-self: center;
    margin-bottom: 2px;
    flex-shrink: 0;
  }

  &__heading {
    font-family: var(--gala-font-title);
    font-size: 1.125rem;
    font-weight: 700;
    color: var(--gala-tinta);
    margin: 0;
  }

  &__actions {
    display: flex;
    flex-direction: column;
    gap: 8px;
    padding-top: 4px;
  }
}

.pocket-label {
  font-size: 0.75rem;
  font-weight: 700;
  color: var(--gala-muted);
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.pocket-input,
.pocket-select {
  width: 100%;
  height: 48px;
  border: 1px solid var(--gala-card-border);
  border-radius: 12px;
  padding: 0 14px;
  font-family: var(--gala-font-ui);
  font-size: 0.9375rem;
  color: var(--gala-tinta);
  background: #fff;
  box-sizing: border-box;

  &:focus {
    outline: 2px solid var(--gala-dagat);
    outline-offset: -2px;
    border-color: transparent;
  }
}

.pocket-select {
  appearance: none;
}

.pocket-error {
  font-size: 0.8125rem;
  color: var(--gala-danger-text);
  background: rgba(200, 64, 47, 0.08);
  border-radius: 8px;
  padding: 8px 12px;
  margin: 0;
}

.pocket-toggle-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 0.9375rem;
  color: var(--gala-tinta);
  min-height: 44px;
  cursor: pointer;
}

.pocket-toggle-input {
  width: 44px;
  height: 26px;
  cursor: pointer;
}

.pocket-kind-row {
  display: flex;
  gap: 8px;
}

.pocket-kind-btn {
  flex: 1;
  font-family: var(--gala-font-ui);
  font-size: 0.8125rem;
  font-weight: 600;
  color: var(--gala-muted);
  background: #fff;
  border: 2px solid var(--gala-card-border);
  border-radius: 10px;
  cursor: pointer;
  min-height: 44px;
  padding: 8px 4px;
  -webkit-tap-highlight-color: transparent;

  &--active {
    border-color: var(--gala-dagat);
    color: var(--gala-dagat);
  }
  &:focus-visible {
    outline: 2px solid var(--gala-dagat);
    outline-offset: 2px;
  }
}
</style>
