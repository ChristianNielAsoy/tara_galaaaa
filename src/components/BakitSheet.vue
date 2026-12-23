<template>
  <q-dialog v-model="visible">
    <div
      class="bakit-sheet"
      role="dialog"
      aria-modal="true"
      aria-labelledby="bakit-title"
    >
      <div class="bakit-sheet__handle" aria-hidden="true" />

      <!-- Title row -->
      <div class="bakit-sheet__head">
        <div class="bakit-sheet__icon" :aria-hidden="true">
          <span class="ms">{{ categoryIcon }}</span>
        </div>
        <div>
          <p class="bakit-sheet__desc">{{ expense.description }}</p>
          <p class="bakit-sheet__meta">{{
            t('bakit.paidBy', { name: payerName })
          }}</p>
        </div>
        <p id="bakit-title" class="bakit-sheet__total">{{
          formatPHP(expense.amount_centavos)
        }}</p>
        <button
          type="button"
          class="bakit-sheet__hist-btn"
          :aria-label="t('pera.history')"
          :aria-pressed="showHistory"
          @click="toggleHistory"
        >
          <span class="ms ms--sm" aria-hidden="true">history</span>
        </button>
      </div>

      <!-- Per-person breakdown -->
      <div class="bakit-shares" :aria-label="t('bakit.breakdown')">
        <p class="bakit-shares__label">
          {{ splitSummary }}
        </p>

        <ul class="bakit-share-list" role="list">
          <li
            v-for="share in enrichedShares"
            :key="share.profile_id"
            class="bakit-share-row"
          >
            <MemberAvatar :name="share.name" size="sm" aria-hidden="true" />
            <span class="bakit-share-name">
              {{
                share.profile_id === currentUserId
                  ? `${share.name} (${t('expense.you')})`
                  : share.name
              }}
            </span>
            <span
              class="bakit-share-amount"
              :class="{
                'bakit-share-amount--zero': share.final_centavos === 0
              }"
            >
              {{
                share.final_centavos === 0
                  ? '—'
                  : formatPHP(share.final_centavos)
              }}
            </span>
          </li>
        </ul>
      </div>

      <!-- Discount breakdown (voucher + senior/PWD) -->
      <div
        v-if="discountLines.length > 0"
        class="bakit-discounts"
        :aria-label="t('discount.title')"
      >
        <p class="bakit-discounts__label">{{ t('discount.title') }}</p>
        <ul class="bakit-discount-list" role="list">
          <li
            v-for="line in discountLines"
            :key="line.key"
            class="bakit-discount-row"
          >
            <span class="ms ms--sm" aria-hidden="true">{{ line.icon }}</span>
            <span class="bakit-discount-text">{{ line.text }}</span>
            <span v-if="line.amount" class="bakit-discount-amount"
              >−{{ formatPHP(line.amount) }}</span
            >
          </li>
        </ul>
      </div>

      <!-- Edit history (toggled) -->
      <div v-if="showHistory" class="bakit-history">
        <div
          v-if="historyLoading"
          class="bakit-history__loading"
          aria-busy="true"
        >
          <span class="ms ms--sm" aria-hidden="true">hourglass_empty</span>
        </div>
        <p v-else-if="historyError" role="alert" class="bakit-history__error">{{
          t('bakit.historyError')
        }}</p>
        <p
          v-else-if="historyEntries.length === 0"
          class="bakit-history__empty"
          >{{ t('pera.historyEmpty') }}</p
        >
        <ul v-else class="bakit-history__list" role="list">
          <li
            v-for="item in historyEntries"
            :key="item.id"
            class="bakit-history__item"
          >
            <span class="bakit-history__who">{{
              memberName(item.changedBy)
            }}</span>
            <span class="bakit-history__what"
              >{{ t(`bakit.action.${item.action}`)
              }}{{ describeChange(item) }}</span
            >
            <time class="bakit-history__when" :datetime="item.changedAt">{{
              relativeDate(item.changedAt)
            }}</time>
          </li>
        </ul>
      </div>

      <button type="button" class="bakit-sheet__close" @click="visible = false">
        {{ t('common.close') }}
      </button>
    </div>
  </q-dialog>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useI18n } from 'vue-i18n'
import type { Expense } from '@/composables/useExpenses'
import type { Member } from '@/composables/useMembers'
import MemberAvatar from '@/components/MemberAvatar.vue'
import { formatPHP } from '@/composables/useCurrency'
import { useAuditLog, type AuditEntry } from '@/composables/useAuditLog'

const props = defineProps<{
  expense: Expense
  members: Member[]
  currentUserId: string
}>()

const { t } = useI18n()
const visible = ref(false)

const CATEGORY_ICONS: Record<string, string> = {
  food: 'restaurant',
  transport: 'directions_bus',
  stay: 'hotel',
  activities: 'attractions',
  other: 'more_horiz'
}

const categoryIcon = computed(
  () => CATEGORY_ICONS[props.expense.category ?? ''] ?? 'receipt'
)

const payerName = computed(() => {
  if (props.expense.paid_by === props.currentUserId) return t('expense.you')
  return (
    props.members.find(m => m.profile_id === props.expense.paid_by)
      ?.display_name ?? '?'
  )
})

const enrichedShares = computed(() =>
  props.expense.expense_shares.map(s => ({
    ...s,
    name:
      props.members.find(m => m.profile_id === s.profile_id)?.display_name ??
      '?'
  }))
)

const splitSummary = computed(() => {
  const n = props.expense.expense_shares.length
  if (n === 0) return ''
  const perPerson = props.expense.amount_centavos / n
  const allEqual = props.expense.expense_shares.every(
    s => Math.abs(s.final_centavos - perPerson) <= 1
  )
  return allEqual
    ? t('bakit.equalSplit', {
        total: formatPHP(props.expense.amount_centavos),
        n,
        perPerson: formatPHP(Math.round(perPerson))
      })
    : t('bakit.customSplit')
})

// Voucher + senior/PWD breakdown. Reads the persisted voucher_centavos +
// discount_metadata on the expense row. Empty when no discount is active.
interface DiscountLine {
  key: string
  icon: string
  text: string
  amount: number
}
const discountLines = computed<DiscountLine[]>(() => {
  const out: DiscountLine[] = []

  const voucherCentavos = props.expense.voucher_centavos ?? 0
  if (voucherCentavos > 0) {
    const targetId = props.expense.voucher_target_id
    const text = targetId
      ? t('bakit.voucherTarget', { name: shareName(targetId) })
      : t('bakit.voucherSpread')
    out.push({
      key: 'voucher',
      icon: 'local_offer',
      text,
      amount: voucherCentavos
    })
  }

  const seniorIds = props.expense.discount_metadata?.seniorPwdIds ?? []
  for (const id of seniorIds) {
    out.push({
      key: `senior:${id}`,
      icon: 'elderly',
      text: t('bakit.seniorPwd', { name: shareName(id) }),
      amount: 0
    })
  }

  return out
})

function shareName(profileId: string): string {
  if (profileId === props.currentUserId) return t('expense.you')
  return (
    props.members.find(m => m.profile_id === profileId)?.display_name ?? '?'
  )
}

function open() {
  visible.value = true
}

defineExpose({ open })

// ── History panel ──────────────────────────────────────────────────────────────

const {
  entries: historyEntries,
  loading: historyLoading,
  error: historyError,
  listAuditLog
} = useAuditLog()
const showHistory = ref(false)

function memberName(profileId: string | null): string {
  if (!profileId) return t('bakit.systemAction')
  if (profileId === props.currentUserId) return t('expense.you')
  return (
    props.members.find(m => m.profile_id === profileId)?.display_name ?? '?'
  )
}

function describeChange(entry: AuditEntry): string {
  if (entry.action === 'create') {
    const amount = entry.newValue?.amount_centavos
    return amount !== undefined ? ` · ${formatPHP(amount as number)}` : ''
  }
  if (entry.action !== 'update') return ''
  const old = entry.oldValue
  const next = entry.newValue
  if (!old || !next) return ''
  const diffs: string[] = []
  if (old.description !== next.description) diffs.push(`"${next.description}"`)
  if (old.amount_centavos !== next.amount_centavos)
    diffs.push(formatPHP(next.amount_centavos as number))
  if (old.category !== next.category)
    diffs.push((next.category as string) ?? 'other')
  return diffs.length > 0 ? ` · ${diffs.join(', ')}` : ''
}

function toggleHistory() {
  showHistory.value = !showHistory.value
  if (
    showHistory.value &&
    historyEntries.value.length === 0 &&
    !historyLoading.value
  ) {
    void listAuditLog(props.expense.id)
  }
}

function relativeDate(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime()
  const mins = Math.floor(diff / 60_000)
  if (mins < 1) return t('bakit.relativeTime.justNow')
  if (mins < 60) return t('bakit.relativeTime.minutesAgo', { n: mins })
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return t('bakit.relativeTime.hoursAgo', { n: hrs })
  return t('bakit.relativeTime.daysAgo', { n: Math.floor(hrs / 24) })
}
</script>

<style scoped lang="scss">
.bakit-sheet {
  width: 100%;
  border-radius: 22px !important;
  padding: 10px 20px calc(22px + env(safe-area-inset-bottom, 0px));
  background: var(--gala-papel);
  display: flex;
  flex-direction: column;
  gap: 16px;

  &__handle {
    width: 36px;
    height: 4px;
    border-radius: 2px;
    background: var(--gala-card-border);
    align-self: center;
    margin-bottom: 2px;
  }

  // ── Header ────────────────────────────────────────────────────────────────

  &__head {
    display: flex;
    align-items: center;
    gap: 12px;
  }

  &__icon {
    width: 40px;
    height: 40px;
    border-radius: 10px;
    background: var(--gala-card-border);
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    color: var(--gala-muted);
  }

  &__desc {
    font-size: 0.9375rem;
    font-weight: 600;
    color: var(--gala-tinta);
    margin: 0;
    flex: 1;
  }

  &__meta {
    font-size: 0.75rem;
    color: var(--gala-muted);
    margin: 2px 0 0;
  }

  &__total {
    font-family: var(--gala-font-money);
    font-size: 1.125rem;
    font-weight: 600;
    color: var(--gala-tinta);
    margin: 0;
    flex-shrink: 0;
  }

  &__close {
    align-self: center;
    font-family: var(--gala-font-ui);
    font-size: 0.875rem;
    font-weight: 600;
    color: var(--gala-muted);
    background: none;
    border: none;
    cursor: pointer;
    padding: 10px 16px;
    min-height: 44px;
    -webkit-tap-highlight-color: transparent;

    &:focus-visible {
      outline: 2px solid var(--gala-dagat);
      outline-offset: 3px;
    }
  }

  &__hist-btn {
    width: 44px;
    height: 44px;
    display: flex;
    align-items: center;
    justify-content: center;
    background: none;
    border: none;
    color: var(--gala-muted);
    cursor: pointer;
    flex-shrink: 0;
    border-radius: 50%;
    -webkit-tap-highlight-color: transparent;

    &[aria-pressed='true'] {
      color: var(--gala-dagat);
    }
    &:focus-visible {
      outline: 2px solid var(--gala-dagat);
      outline-offset: 2px;
    }
  }
}

// ── Share breakdown ────────────────────────────────────────────────────────────

.bakit-shares {
  background: #fff;
  border: 1px solid var(--gala-card-border);
  border-radius: 14px;
  padding: 12px 14px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.bakit-shares__label {
  font-size: 0.8125rem;
  font-weight: 600;
  color: var(--gala-tinta);
  margin: 0;
}

.bakit-share-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.bakit-share-row {
  display: flex;
  align-items: center;
  gap: 10px;
  min-height: 40px;
  border-top: 1px solid var(--gala-card-border);
  padding-top: 6px;

  &:first-child {
    border-top: none;
    padding-top: 0;
  }
}

.bakit-share-name {
  flex: 1;
  font-size: 0.9375rem;
  font-weight: 500;
  color: var(--gala-tinta);
  min-width: 0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.bakit-share-amount {
  font-family: var(--gala-font-money);
  font-size: 0.9375rem;
  font-weight: 500;
  color: var(--gala-tinta);
  flex-shrink: 0;

  &--zero {
    color: var(--gala-muted);
  }
}

// ── Discount block (voucher + senior/PWD) ────────────────────────────────────

.bakit-discounts {
  background: var(--gala-papel);
  border: 1px solid var(--gala-card-border);
  border-radius: 12px;
  padding: 10px 12px;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.bakit-discounts__label {
  font-family: var(--gala-font-ui);
  font-size: 0.6875rem;
  font-weight: 700;
  color: var(--gala-muted);
  text-transform: uppercase;
  letter-spacing: 0.05em;
  margin: 0;
}

.bakit-discount-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.bakit-discount-row {
  display: flex;
  align-items: center;
  gap: 6px;
  min-height: 24px;

  .ms {
    color: var(--gala-dahon-text);
    flex-shrink: 0;
  }
}

.bakit-discount-text {
  flex: 1;
  font-family: var(--gala-font-ui);
  font-size: 0.8125rem;
  color: var(--gala-tinta);
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.bakit-discount-amount {
  font-family: var(--gala-font-money);
  font-size: 0.8125rem;
  font-weight: 600;
  color: var(--gala-dahon-text);
  flex-shrink: 0;
}

// ── History panel ─────────────────────────────────────────────────────────────

.bakit-history {
  background: #fff;
  border: 1px solid var(--gala-card-border);
  border-radius: 14px;
  padding: 12px 14px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.bakit-history__loading {
  display: flex;
  justify-content: center;
  color: var(--gala-muted);
  padding: 8px 0;
}

.bakit-history__empty {
  font-size: 0.875rem;
  color: var(--gala-muted);
  text-align: center;
  margin: 0;
  padding: 4px 0;
}

.bakit-history__list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.bakit-history__item {
  display: grid;
  grid-template-columns: auto 1fr auto;
  align-items: baseline;
  gap: 6px;
  min-height: 36px;
  padding: 4px 0;
  border-top: 1px solid var(--gala-card-border);
  font-size: 0.8125rem;

  &:first-child {
    border-top: none;
  }
}

.bakit-history__who {
  font-weight: 600;
  color: var(--gala-tinta);
  white-space: nowrap;
}

.bakit-history__what {
  color: var(--gala-muted);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.bakit-history__when {
  color: var(--gala-muted);
  white-space: nowrap;
  font-size: 0.75rem;
}
</style>
