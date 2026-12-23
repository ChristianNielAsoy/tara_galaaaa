<template>
  <div class="settlement-row">
    <div class="settlement-row__left">
      <MemberAvatar :name="fromName" size="sm" />
      <span class="ms settlement-row__arrow" aria-hidden="true"
        >arrow_forward</span
      >
      <MemberAvatar :name="toName" size="sm" />
    </div>

    <div class="settlement-row__body">
      <p class="settlement-row__amount">{{
        formatAmount(settlement.amount_centavos)
      }}</p>
      <span
        class="settlement-row__pill"
        :class="`settlement-row__pill--${settlement.status}`"
      >
        {{ t(`settle.status.${settlement.status}`) }}
      </span>
    </div>

    <!-- Action buttons -->
    <div class="settlement-row__actions">
      <button
        v-if="
          settlement.status === 'pending' &&
          settlement.from_id === currentUserId
        "
        type="button"
        class="settlement-row__action-btn settlement-row__action-btn--pay"
        @click="emit('mark-paid')"
      >
        {{ t('settle.markPaid') }}
      </button>
      <button
        v-else-if="
          settlement.status === 'paid' && settlement.to_id === currentUserId
        "
        type="button"
        class="settlement-row__action-btn settlement-row__action-btn--verify"
        @click="emit('verify')"
      >
        {{ t('settle.verify') }}
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import MemberAvatar from '@/components/MemberAvatar.vue'
import type { DbSettlement } from '@/composables/useSettlements'
import type { Member } from '@/composables/useMembers'
import { formatPHP } from '@/composables/useCurrency'

const props = defineProps<{
  settlement: DbSettlement
  members: Member[]
  currentUserId: string
}>()

const emit = defineEmits<{
  'mark-paid': []
  verify: []
}>()

const { t } = useI18n()

function getName(profileId: string) {
  return (
    props.members.find(m => m.profile_id === profileId)?.display_name ?? '?'
  )
}

const fromName = computed(() => getName(props.settlement.from_id))
const toName = computed(() => getName(props.settlement.to_id))

const formatAmount = formatPHP
</script>

<style scoped lang="scss">
.settlement-row {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 0;
  flex-wrap: wrap;
}

.settlement-row__left {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-shrink: 0;
}

.settlement-row__arrow {
  color: var(--gala-muted);
  font-size: 18px !important;
}

.settlement-row__body {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.settlement-row__amount {
  font-family: var(--gala-font-money);
  font-size: 0.9375rem;
  font-weight: 600;
  color: var(--gala-tinta);
  margin: 0;
}

.settlement-row__pill {
  display: inline-block;
  padding: 2px 8px;
  border-radius: 99px;
  font-size: 0.75rem;
  font-weight: 700;
  letter-spacing: 0.03em;
  align-self: flex-start;

  &--pending {
    background: rgba(242, 178, 27, 0.15);
    color: var(--gala-warn-text);
  }
  &--paid {
    background: rgba(42, 111, 191, 0.12);
    color: var(--gala-dagat);
  }
  &--verified {
    background: rgba(46, 139, 87, 0.12);
    color: var(--gala-dahon-text);
  }
  &--cancelled {
    background: var(--gala-card-border);
    color: var(--gala-muted);
  }
}

.settlement-row__actions {
  flex-shrink: 0;
}

.settlement-row__action-btn {
  min-height: 44px;
  padding: 0 14px;
  border-radius: 99px;
  border: 1.5px solid currentColor;
  background: transparent;
  font-family: var(--gala-font-ui);
  font-size: 0.8125rem;
  font-weight: 700;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;

  &--pay {
    color: var(--gala-dagat);
  }
  &--verify {
    color: var(--gala-dahon-text);
  }

  &:focus-visible {
    outline: 2px solid var(--gala-dagat);
    outline-offset: 2px;
    border-radius: 99px;
  }
}
</style>
