<!--
  5f — Directions panel. A bottom-sheet list of legs between consecutive
  itinerary stops. Each leg calls `route_leg` edge fn (cached on the
  server by rounded from/to/mode), shows distance + duration, and tagged
  with "estimate" when the fallback kicks in.

  Tapping a leg opens LegActionsSheet (5ar).
  "Better order" button (5as) runs engine.suggestOrder.
-->
<template>
  <q-dialog v-model="open" position="bottom">
    <div
      class="dp-sheet"
      role="dialog"
      :aria-label="t('mapa.directions.title')"
    >
      <div class="dp-handle" aria-hidden="true" />
      <header class="dp-header">
        <h2 class="dp-title">{{ t('mapa.directions.title') }}</h2>
        <button
          type="button"
          class="dp-better"
          :disabled="stops.length < 3"
          @click="$emit('openBetterOrder')"
        >
          <span class="ms ms--sm" aria-hidden="true">auto_fix_high</span>
          {{ t('mapa.betterOrder.cta') }}
        </button>
      </header>

      <p v-if="loading" class="dp-loading">
        <span class="ms ms--sm" aria-hidden="true">hourglass_empty</span>
        {{ t('mapa.directions.loading') }}
      </p>

      <p v-else-if="stops.length < 2" class="dp-empty">
        {{ t('mapa.directions.empty') }}
      </p>

      <ol v-else class="dp-list">
        <li v-for="(leg, i) in legs" :key="`leg-${i}`" class="dp-leg">
          <div class="dp-leg__stops">
            <span class="dp-leg__from">{{ stops[i]?.label }}</span>
            <span class="ms ms--sm" aria-hidden="true">arrow_forward</span>
            <span class="dp-leg__to">{{ stops[i + 1]?.label }}</span>
          </div>
          <button
            type="button"
            class="dp-leg__row"
            :aria-label="
              t('mapa.directions.openActionsFor', {
                from: stops[i]?.label,
                to: stops[i + 1]?.label
              })
            "
            @click="emit('legTap', leg)"
          >
            <span class="dp-leg__dist">{{ formatKm(leg.distanceMeters) }}</span>
            <span class="dp-leg__dur">{{
              formatMin(leg.durationSeconds)
            }}</span>
            <span
              v-if="leg.source === 'estimate'"
              class="dp-leg__badge"
              :aria-label="t('mapa.directions.estimate')"
            >
              {{ t('mapa.directions.estimateShort') }}
            </span>
            <span class="ms ms--sm dp-leg__chev" aria-hidden="true"
              >chevron_right</span
            >
          </button>
        </li>
      </ol>

      <button
        type="button"
        class="gala-btn gala-btn--ghost dp-close"
        @click="open = false"
      >
        {{ t('common.close') }}
      </button>
    </div>
  </q-dialog>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import type { Leg } from '@/engine/maps'
import type { LabeledStop } from './BetterOrderSheet.vue'

const props = defineProps<{
  modelValue: boolean
  stops: LabeledStop[]
  legs: Leg[]
  loading: boolean
}>()
const emit = defineEmits<{
  'update:modelValue': [value: boolean]
  legTap: [leg: Leg]
  openBetterOrder: []
}>()

const { t } = useI18n()

const open = computed({
  get: () => props.modelValue,
  set: v => emit('update:modelValue', v)
})

function formatKm(m: number): string {
  if (m < 1000) return `${m} m`
  return `${(m / 1000).toFixed(1)} km`
}
function formatMin(s: number): string {
  const mins = Math.round(s / 60)
  if (mins < 60) return `${mins} min`
  const h = Math.floor(mins / 60)
  const rem = mins % 60
  return rem === 0 ? `${h} h` : `${h} h ${rem} min`
}
</script>

<style scoped lang="scss">
.dp-sheet {
  width: 100%;
  max-height: 85vh;
  overflow-y: auto;
  background: var(--gala-papel);
  border-radius: 22px 22px 0 0;
  padding: 10px 20px calc(16px + env(safe-area-inset-bottom, 0px));
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.dp-handle {
  width: 36px;
  height: 4px;
  border-radius: 2px;
  background: var(--gala-card-border);
  align-self: center;
}

.dp-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.dp-title {
  font-family: var(--gala-font-title);
  font-size: 1.125rem;
  font-weight: 700;
  color: var(--gala-tinta);
  margin: 0;
}

.dp-better {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  min-height: 44px;
  padding: 0 12px;
  background: var(--gala-araw);
  color: var(--gala-tinta);
  border: 1px solid var(--gala-tinta);
  border-radius: 99px;
  font-family: var(--gala-font-ui);
  font-size: 0.8125rem;
  font-weight: 700;
  cursor: pointer;

  &:disabled {
    opacity: 0.4;
    cursor: not-allowed;
  }
  &:focus-visible {
    outline: 2px solid var(--gala-dagat);
    outline-offset: 2px;
  }
}

.dp-loading,
.dp-empty {
  font-size: 0.8125rem;
  color: var(--gala-muted);
  text-align: center;
  padding: 20px 0;
  margin: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
}

.dp-list {
  list-style: none;
  padding: 0;
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.dp-leg {
  background: #fff;
  border: 1px solid var(--gala-card-border);
  border-radius: 12px;
  overflow: hidden;

  &__stops {
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 8px 12px 4px;
    font-size: 0.8125rem;
    color: var(--gala-muted);
  }

  &__from,
  &__to {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    color: var(--gala-tinta);
    font-weight: 600;
    max-width: 40%;
  }

  &__row {
    width: 100%;
    display: flex;
    align-items: center;
    gap: 10px;
    min-height: 48px;
    padding: 0 12px;
    background: none;
    border: none;
    border-top: 1px solid var(--gala-card-border);
    cursor: pointer;
    text-align: left;
  }

  &__dist {
    font-family: var(--gala-font-money);
    font-size: 0.9375rem;
    font-weight: 700;
    color: var(--gala-tinta);
  }

  &__dur {
    font-family: var(--gala-font-ui);
    font-size: 0.8125rem;
    color: var(--gala-muted);
    flex: 1;
  }

  &__badge {
    font-family: var(--gala-font-ui);
    font-size: 0.6875rem;
    font-weight: 700;
    padding: 2px 6px;
    border-radius: 99px;
    color: #c8402f;
    background: rgba(200, 64, 47, 0.08);
    border: 1px solid #c8402f;
  }

  &__chev {
    color: var(--gala-muted);
  }
}

.dp-close {
  margin-top: 6px;
}
</style>
