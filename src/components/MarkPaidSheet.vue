<template>
  <q-dialog
    :model-value="modelValue"
    @update:model-value="emit('update:modelValue', $event)"
  >
    <div class="mp-sheet" role="dialog" :aria-label="t('settle.partial.title')">
      <div class="mp-sheet__handle" aria-hidden="true" />

      <!-- Header card -->
      <div class="mp-head">
        <MemberAvatar :name="toName" size="md" aria-hidden="true" />
        <div class="mp-head__info">
          <p class="mp-head__title">{{
            t('settle.partial.payTo', { name: toName })
          }}</p>
          <p v-if="settlement" class="mp-head__owes">
            {{ t('settle.partial.youOwe') }}
            <span class="mp-head__amount">{{
              formatPHP(settlement.amount_centavos)
            }}</span>
          </p>
        </div>
      </div>

      <!-- Headline -->
      <p class="mp-question">{{ t('settle.partial.howMuchNow') }}</p>

      <!-- Big amount display -->
      <p class="mp-amount">{{ formatPHP(payCentavos) }}</p>

      <!-- Quick pick chips -->
      <div
        class="mp-chips"
        role="group"
        :aria-label="t('settle.partial.quickPick')"
      >
        <button
          type="button"
          class="mp-chip"
          :class="{ 'mp-chip--active': quickChoice === 'half' }"
          :aria-pressed="quickChoice === 'half'"
          @click="setQuick('half')"
        >
          {{ t('settle.partial.half') }} {{ formatPHP(halfCentavos) }}
        </button>
        <button
          type="button"
          class="mp-chip"
          :class="{ 'mp-chip--active': quickChoice === 'full' }"
          :aria-pressed="quickChoice === 'full'"
          @click="setQuick('full')"
        >
          {{ t('settle.partial.full') }} {{ formatPHP(fullCentavos) }}
        </button>
      </div>

      <!-- Manual input -->
      <label class="mp-label" for="mp-amount">{{
        t('settle.partial.customAmount')
      }}</label>
      <input
        id="mp-amount"
        v-model.number="payPesos"
        type="number"
        class="mp-input"
        min="1"
        :max="Math.floor(fullCentavos / 100)"
        step="1"
        inputmode="numeric"
        :disabled="saving"
        @input="quickChoice = null"
      />

      <!-- Progress preview -->
      <div v-if="settlement && payCentavos < fullCentavos" class="mp-preview">
        <div class="mp-preview__bar">
          <div
            class="mp-preview__fill"
            :style="{ width: `${(payCentavos / fullCentavos) * 100}%` }"
          />
        </div>
        <div class="mp-preview__labels">
          <span
            >{{ t('settle.partial.nowLabel') }}
            <b>{{ formatPHP(payCentavos) }}</b></span
          >
          <span
            >{{ t('settle.partial.stillOpen') }}
            <b>{{ formatPHP(remainingCentavos) }}</b></span
          >
        </div>
      </div>

      <p v-if="payError" class="mp-error" role="alert">{{ payError }}</p>

      <!-- CTA -->
      <button
        type="button"
        class="gala-btn gala-btn--primary mp-cta"
        :disabled="!canConfirm || saving"
        @click="doConfirm"
      >
        {{
          saving
            ? t('pera.addExpense.saving')
            : t('settle.partial.confirmCta', { amount: formatPHP(payCentavos) })
        }}
      </button>
      <button
        type="button"
        class="gala-btn gala-btn--ghost"
        :disabled="saving"
        @click="emit('update:modelValue', false)"
      >
        {{ t('common.close') }}
      </button>
    </div>
  </q-dialog>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { supabase } from '@/boot/supabase'
import type { DbSettlement } from '@/composables/useSettlements'
import type { Member } from '@/composables/useMembers'
import { formatPHP } from '@/composables/useCurrency'
import MemberAvatar from '@/components/MemberAvatar.vue'

const props = defineProps<{
  modelValue: boolean
  settlement: DbSettlement | null
  members: Member[]
}>()

const emit = defineEmits<{
  'update:modelValue': [v: boolean]
  saved: []
}>()

const { t } = useI18n()

const payPesos = ref(0)
const quickChoice = ref<'half' | 'full' | null>('full')
const saving = ref(false)
const payError = ref('')

const toName = computed(() => {
  if (!props.settlement) return '?'
  return (
    props.members.find(m => m.profile_id === props.settlement!.to_id)
      ?.display_name ?? '?'
  )
})

const fullCentavos = computed(() => props.settlement?.amount_centavos ?? 0)
const halfCentavos = computed(() => Math.round(fullCentavos.value / 2))
const payCentavos = computed(() =>
  Math.max(0, Math.round((payPesos.value || 0) * 100))
)
const remainingCentavos = computed(() =>
  Math.max(0, fullCentavos.value - payCentavos.value)
)
const canConfirm = computed(
  () => payCentavos.value > 0 && payCentavos.value <= fullCentavos.value
)

watch(
  () => [props.modelValue, props.settlement] as const,
  ([open, s]) => {
    if (!open) return
    payError.value = ''
    quickChoice.value = 'full'
    if (s) payPesos.value = Math.round(s.amount_centavos / 100)
  },
  { immediate: true }
)

function setQuick(choice: 'half' | 'full') {
  quickChoice.value = choice
  if (choice === 'full') payPesos.value = Math.round(fullCentavos.value / 100)
  else payPesos.value = Math.round(halfCentavos.value / 100)
}

async function doConfirm() {
  if (!props.settlement || !canConfirm.value) return
  saving.value = true
  payError.value = ''

  const isFull = payCentavos.value >= fullCentavos.value
  const now = new Date().toISOString()

  if (isFull) {
    // Simple full mark-paid
    const { error } = await supabase
      .from('settlements')
      .update({ status: 'paid', paid_at: now })
      .eq('id', props.settlement.id)
    saving.value = false
    if (error) {
      payError.value = t('settle.markPaidError')
      return
    }
  } else {
    // Partial payment: original stays pending with reduced amount; insert a
    // child settlement with the paid portion so verify can run against it.
    const parentId = props.settlement.id
    const newParentAmount = fullCentavos.value - payCentavos.value
    const [childErr, parentErr] = await Promise.all([
      supabase
        .from('settlements')
        .insert({
          trip_id: props.settlement.trip_id,
          from_id: props.settlement.from_id,
          to_id: props.settlement.to_id,
          amount_centavos: payCentavos.value,
          status: 'paid',
          paid_at: now,
          partial_of: parentId
        })
        .then(r => r.error),
      supabase
        .from('settlements')
        .update({
          amount_centavos: newParentAmount
        })
        .eq('id', parentId)
        .then(r => r.error)
    ])
    saving.value = false
    if (childErr || parentErr) {
      payError.value = t('settle.partial.saveError')
      return
    }
  }

  emit('saved')
  emit('update:modelValue', false)
}
</script>

<style scoped lang="scss">
.mp-sheet {
  width: 100%;
  border-radius: 22px !important;
  padding: 10px 20px calc(24px + env(safe-area-inset-bottom, 0px));
  background: var(--gala-papel);
  display: flex;
  flex-direction: column;
  gap: 10px;
  max-height: 92vh;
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
}

// ── Header card ───────────────────────────────────────────────────────────
.mp-head {
  display: flex;
  align-items: center;
  gap: 12px;
  background: #fff;
  border: 1.5px solid var(--gala-tinta);
  border-radius: 16px;
  box-shadow: 3px 3px 0 var(--gala-araw);
  padding: 14px;

  &__info {
    flex: 1;
    min-width: 0;
  }

  &__title {
    font-family: var(--gala-font-ui);
    font-size: 0.9375rem;
    font-weight: 700;
    color: var(--gala-tinta);
    margin: 0;
  }

  &__owes {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    font-size: 0.75rem;
    color: var(--gala-muted);
    margin: 2px 0 0;
  }

  &__amount {
    font-family: var(--gala-font-money);
    font-size: 1rem;
    font-weight: 600;
    color: var(--gala-tinta);
  }
}

// ── Headline ──────────────────────────────────────────────────────────────
.mp-question {
  font-family: var(--gala-font-ui);
  font-size: 0.75rem;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--gala-muted);
  margin: 6px 0 0;
}

.mp-amount {
  font-family: var(--gala-font-title);
  font-size: 2.75rem;
  font-weight: 800;
  letter-spacing: -0.03em;
  color: var(--gala-tinta);
  margin: 0;
  font-variant-numeric: tabular-nums;
}

// ── Chips ─────────────────────────────────────────────────────────────────
.mp-chips {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
}

.mp-chip {
  font-family: var(--gala-font-ui);
  font-size: 0.8125rem;
  font-weight: 600;
  color: var(--gala-tinta);
  background: #fff;
  border: 1px solid var(--gala-card-border);
  border-radius: 99px;
  padding: 0 14px;
  min-height: 44px;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;

  &--active {
    background: var(--gala-araw);
    border-color: var(--gala-tinta);
    border-width: 1.5px;
    font-weight: 700;
  }

  &:focus-visible {
    outline: 2px solid var(--gala-dagat);
    outline-offset: 2px;
  }
}

// ── Manual input ──────────────────────────────────────────────────────────
.mp-label {
  font-size: 0.75rem;
  font-weight: 700;
  color: var(--gala-muted);
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.mp-input {
  width: 100%;
  height: 48px;
  border: 1px solid var(--gala-card-border);
  border-radius: 12px;
  padding: 0 14px;
  font-family: var(--gala-font-money);
  font-size: 1rem;
  color: var(--gala-tinta);
  background: #fff;
  box-sizing: border-box;

  &:focus {
    outline: 2px solid var(--gala-dagat);
    outline-offset: -2px;
    border-color: transparent;
  }
}

// ── Preview ───────────────────────────────────────────────────────────────
.mp-preview {
  display: flex;
  flex-direction: column;
  gap: 6px;

  &__bar {
    height: 12px;
    border-radius: 99px;
    background: #fff;
    border: 1px solid var(--gala-card-border);
    overflow: hidden;
  }

  &__fill {
    height: 100%;
    background: var(--gala-tinta);
    transition: width 0.15s;
  }

  &__labels {
    display: flex;
    justify-content: space-between;
    font-family: var(--gala-font-ui);
    font-size: 0.75rem;
    color: var(--gala-muted);

    b {
      font-family: var(--gala-font-money);
      color: var(--gala-tinta);
      font-weight: 600;
    }
  }
}

// ── Error + CTA ──────────────────────────────────────────────────────────
.mp-error {
  font-size: 0.8125rem;
  color: var(--gala-danger-text);
  background: rgba(200, 64, 47, 0.08);
  border-radius: 8px;
  padding: 8px 12px;
  margin: 0;
}

.mp-cta {
  min-height: 52px;
  font-size: 0.9375rem;
}
</style>
