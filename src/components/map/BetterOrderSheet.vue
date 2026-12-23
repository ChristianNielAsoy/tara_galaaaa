<!--
  5as — Better order. Runs engine.suggestOrder on the current itinerary
  stops, keeping fixed-time stops locked in place. Shows "your order"
  vs "suggested" with the minutes saved. A clear tap-to-apply button.
-->
<template>
  <q-dialog v-model="open" position="bottom">
    <div
      class="bo-sheet"
      role="dialog"
      :aria-label="t('mapa.betterOrder.title')"
    >
      <div class="bo-handle" aria-hidden="true" />
      <header class="bo-header">
        <h2 class="bo-title">{{ t('mapa.betterOrder.title') }}</h2>
        <p v-if="savedSeconds > 0" class="bo-savings">
          {{
            t('mapa.betterOrder.saved', { min: Math.round(savedSeconds / 60) })
          }}
        </p>
        <p v-else class="bo-savings">
          {{ t('mapa.betterOrder.alreadyOptimal') }}
        </p>
      </header>

      <div class="bo-cols">
        <section class="bo-col">
          <h3 class="bo-col__title">{{ t('mapa.betterOrder.yourOrder') }}</h3>
          <ol class="bo-list">
            <li v-for="s in originalOrder" :key="`orig-${s.id}`" class="bo-row">
              <span class="bo-row__name">{{ s.label }}</span>
              <span
                v-if="s.isFixed"
                class="bo-chip bo-chip--fixed"
                :aria-label="t('mapa.betterOrder.fixedAria')"
              >
                <span class="ms ms--sm" aria-hidden="true">lock</span>
                {{ t('mapa.betterOrder.fixed') }}
              </span>
            </li>
          </ol>
        </section>

        <section class="bo-col">
          <h3 class="bo-col__title">{{ t('mapa.betterOrder.suggested') }}</h3>
          <ol class="bo-list">
            <li
              v-for="(s, i) in suggestedOrder"
              :key="`sug-${s.id}`"
              class="bo-row"
            >
              <span class="bo-row__num">{{ i + 1 }}</span>
              <span class="bo-row__name">{{ labelFor(s.id) }}</span>
              <span
                v-if="s.isFixed"
                class="bo-chip bo-chip--fixed"
                :aria-label="t('mapa.betterOrder.fixedAria')"
              >
                <span class="ms ms--sm" aria-hidden="true">lock</span>
                {{ t('mapa.betterOrder.fixed') }}
              </span>
            </li>
          </ol>
        </section>
      </div>

      <div class="bo-actions">
        <button
          type="button"
          class="gala-btn gala-btn--primary"
          :disabled="savedSeconds === 0"
          @click="emit('apply', suggestedOrder)"
        >
          {{ t('mapa.betterOrder.apply') }}
        </button>
        <button
          type="button"
          class="gala-btn gala-btn--ghost"
          @click="open = false"
        >
          {{ t('common.cancel') }}
        </button>
      </div>
    </div>
  </q-dialog>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import type { Stop } from '@/engine/maps'

export interface LabeledStop extends Stop {
  label: string
}

const props = defineProps<{
  modelValue: boolean
  originalOrder: LabeledStop[]
  suggestedOrder: Stop[]
  savedSeconds: number
}>()
const emit = defineEmits<{
  'update:modelValue': [value: boolean]
  apply: [stops: Stop[]]
}>()

const { t } = useI18n()

const open = computed({
  get: () => props.modelValue,
  set: v => emit('update:modelValue', v)
})

function labelFor(id: string): string {
  return props.originalOrder.find(s => s.id === id)?.label ?? '—'
}
</script>

<style scoped lang="scss">
.bo-sheet {
  width: 100%;
  max-height: 85vh;
  overflow-y: auto;
  background: var(--gala-papel);
  border-radius: 22px 22px 0 0;
  padding: 10px 20px calc(16px + env(safe-area-inset-bottom, 0px));
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.bo-handle {
  width: 36px;
  height: 4px;
  border-radius: 2px;
  background: var(--gala-card-border);
  align-self: center;
}

.bo-header {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.bo-title {
  font-family: var(--gala-font-title);
  font-size: 1.125rem;
  font-weight: 700;
  color: var(--gala-tinta);
  margin: 0;
}

.bo-savings {
  font-size: 0.8125rem;
  color: #1f6b43;
  font-weight: 700;
  margin: 0;
}

.bo-cols {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
}

.bo-col {
  background: #fff;
  border: 1px solid var(--gala-card-border);
  border-radius: 12px;
  padding: 10px;
  display: flex;
  flex-direction: column;
  gap: 6px;

  &__title {
    font-family: var(--gala-font-ui);
    font-size: 0.75rem;
    font-weight: 700;
    color: var(--gala-muted);
    text-transform: uppercase;
    letter-spacing: 0.05em;
    margin: 0;
  }
}

.bo-list {
  list-style: decimal inside;
  padding: 0;
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.bo-row {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 0.8125rem;
  color: var(--gala-tinta);

  &__num {
    font-family: var(--gala-font-money);
    font-weight: 700;
    color: var(--gala-muted);
  }

  &__name {
    flex: 1;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
}

.bo-chip {
  display: inline-flex;
  align-items: center;
  gap: 2px;
  font-family: var(--gala-font-ui);
  font-size: 0.6875rem;
  font-weight: 600;
  padding: 2px 6px;
  border-radius: 99px;
  border: 1px solid var(--gala-muted);
  color: var(--gala-muted);

  &--fixed {
    background: var(--gala-papel);
  }
}

.bo-actions {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding-top: 4px;
}
</style>
