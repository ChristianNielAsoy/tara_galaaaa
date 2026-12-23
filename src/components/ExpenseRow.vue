<template>
  <div class="expense-row">
    <div class="expense-row__icon" :aria-hidden="true">
      <!-- TODO: data session needs receipt_url in Expense type + listExpenses select -->
      <img
        v-if="receiptUrl"
        :src="receiptUrl"
        class="expense-row__receipt-thumb"
        alt=""
      />
      <span v-else class="ms">{{ categoryIcon }}</span>
    </div>
    <div class="expense-row__body">
      <p class="expense-row__desc">{{ expense.description }}</p>
      <p class="expense-row__meta">{{ payerLabel }}</p>
    </div>
    <button
      type="button"
      class="expense-row__amount"
      :aria-label="`${formatAmount(expense.amount_centavos)} — ${t('pera.bakitHint')}`"
      @click.stop="emit('bakit')"
    >
      {{ formatAmount(expense.amount_centavos) }}
    </button>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import type { Expense } from '@/composables/useExpenses'
import type { Member } from '@/composables/useMembers'
import { formatPHP } from '@/composables/useCurrency'

const props = defineProps<{
  expense: Expense
  members: Member[]
  currentUserId: string
  /** Receipt photo URL — available once data session adds receipt_url to Expense type */
  receiptUrl?: string | null
}>()

const emit = defineEmits<{ bakit: [] }>()

const { t } = useI18n()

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

const payerLabel = computed(() => {
  if (props.expense.paid_by === props.currentUserId) return t('expense.you')
  const member = props.members.find(m => m.profile_id === props.expense.paid_by)
  return member?.display_name ?? '?'
})

const formatAmount = formatPHP
</script>

<style scoped lang="scss">
.expense-row {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 0;
}

.expense-row__icon {
  width: 40px;
  height: 40px;
  border-radius: 10px;
  background: var(--gala-card-border);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  color: var(--gala-muted);
  overflow: hidden;
}

.expense-row__receipt-thumb {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.expense-row__body {
  flex: 1;
  min-width: 0;
}

.expense-row__desc {
  font-size: 0.9375rem;
  font-weight: 600;
  color: var(--gala-tinta);
  margin: 0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.expense-row__meta {
  font-size: 0.75rem;
  color: var(--gala-muted);
  margin: 2px 0 0;
}

.expense-row__amount {
  font-family: var(--gala-font-money);
  font-size: 0.9375rem;
  font-weight: 500;
  color: var(--gala-tinta);
  margin: 0;
  flex-shrink: 0;
  background: none;
  border: none;
  cursor: pointer;
  padding: 4px 0;
  min-height: 44px;
  display: flex;
  align-items: center;
  -webkit-tap-highlight-color: transparent;
  text-decoration: underline;
  text-decoration-color: transparent;
  text-underline-offset: 2px;
  transition: text-decoration-color 0.15s;

  &:hover,
  &:focus-visible {
    text-decoration-color: var(--gala-muted);
  }
  &:focus-visible {
    outline: 2px solid var(--gala-dagat);
    outline-offset: 2px;
    border-radius: 4px;
  }
}
</style>
