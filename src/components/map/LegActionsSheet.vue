<!--
  5ar — Leg actions. Tap a leg in DirectionsPanel to open deep-links for
  Google Maps / Waze / Grab, log the fare as a trip expense, or change the
  travel mode. All URLs come from engine.directionsLink so the behaviour is
  tested in one place and never involves fabricated data.
-->
<template>
  <q-dialog v-model="open" position="bottom">
    <div
      class="la-sheet"
      role="dialog"
      :aria-label="t('mapa.directions.actions')"
    >
      <div class="la-handle" aria-hidden="true" />
      <header class="la-header">
        <h2 class="la-title">{{ t('mapa.directions.actions') }}</h2>
        <p v-if="leg" class="la-summary">
          {{
            t('mapa.directions.legSummary', {
              distance: formatKm(leg.distanceMeters),
              duration: formatMin(leg.durationSeconds)
            })
          }}
          <span v-if="leg.source === 'estimate'" class="la-estimate">
            · {{ t('mapa.directions.estimate') }}
          </span>
        </p>
      </header>

      <!-- Open in external apps -->
      <div class="la-section">
        <span class="la-label">{{ t('mapa.directions.openIn') }}</span>
        <a :href="googleUrl" target="_blank" rel="noopener" class="la-link">
          <span class="ms ms--sm" aria-hidden="true">map</span>
          Google Maps
        </a>
        <a :href="wazeUrl" target="_blank" rel="noopener" class="la-link">
          <span class="ms ms--sm" aria-hidden="true">navigation</span>
          Waze
        </a>
        <a :href="grabUrl" target="_blank" rel="noopener" class="la-link">
          <span class="ms ms--sm" aria-hidden="true">local_taxi</span>
          Grab
        </a>
      </div>

      <!-- Change travel mode -->
      <div class="la-section">
        <span class="la-label">{{ t('mapa.directions.changeMode') }}</span>
        <div
          class="la-modes"
          role="group"
          :aria-label="t('mapa.directions.changeMode')"
        >
          <button
            v-for="m in MODES"
            :key="m"
            type="button"
            class="la-mode"
            :class="{ 'la-mode--on': leg?.mode === m }"
            :aria-pressed="leg?.mode === m"
            @click="emit('setMode', m)"
          >
            <span class="ms ms--sm" aria-hidden="true">{{
              MODE_ICONS[m]
            }}</span>
            {{ t(`mapa.directions.mode.${m}`) }}
          </button>
        </div>
      </div>

      <div class="la-actions">
        <button
          type="button"
          class="gala-btn gala-btn--primary"
          :disabled="!leg"
          @click="emit('logFare')"
        >
          <span class="ms ms--sm" aria-hidden="true">receipt_long</span>
          {{ t('mapa.directions.logFare') }}
        </button>
        <button
          type="button"
          class="gala-btn gala-btn--ghost"
          @click="open = false"
        >
          {{ t('common.close') }}
        </button>
      </div>
    </div>
  </q-dialog>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { directionsLink } from '@/engine/maps'
import type { Leg, TravelMode } from '@/engine/maps'

const props = defineProps<{
  modelValue: boolean
  leg: Leg | null
}>()
const emit = defineEmits<{
  'update:modelValue': [value: boolean]
  logFare: []
  setMode: [mode: TravelMode]
}>()

const { t } = useI18n()

const MODES: readonly TravelMode[] = [
  'driving',
  'walking',
  'transit',
  'cycling'
]
const MODE_ICONS: Record<TravelMode, string> = {
  driving: 'directions_car',
  walking: 'directions_walk',
  transit: 'directions_bus',
  cycling: 'directions_bike'
}

const open = computed({
  get: () => props.modelValue,
  set: v => emit('update:modelValue', v)
})

const googleUrl = computed(() =>
  props.leg
    ? directionsLink('google', props.leg.from, props.leg.to, props.leg.mode)
    : '#'
)
const wazeUrl = computed(() =>
  props.leg
    ? directionsLink('waze', props.leg.from, props.leg.to, props.leg.mode)
    : '#'
)
const grabUrl = computed(() =>
  props.leg
    ? directionsLink('grab', props.leg.from, props.leg.to, props.leg.mode)
    : '#'
)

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
.la-sheet {
  width: 100%;
  background: var(--gala-papel);
  border-radius: 22px 22px 0 0;
  padding: 10px 20px calc(16px + env(safe-area-inset-bottom, 0px));
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.la-handle {
  width: 36px;
  height: 4px;
  border-radius: 2px;
  background: var(--gala-card-border);
  align-self: center;
}

.la-header {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.la-title {
  font-family: var(--gala-font-title);
  font-size: 1.125rem;
  font-weight: 700;
  color: var(--gala-tinta);
  margin: 0;
}

.la-summary {
  font-size: 0.8125rem;
  color: var(--gala-muted);
  margin: 0;
}

.la-estimate {
  color: #c8402f;
  font-weight: 700;
}

.la-section {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.la-label {
  font-size: 0.75rem;
  font-weight: 700;
  color: var(--gala-muted);
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.la-link {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 10px 14px;
  min-height: 44px;
  background: #fff;
  border: 1px solid var(--gala-card-border);
  border-radius: 10px;
  color: var(--gala-tinta);
  font-family: var(--gala-font-ui);
  font-size: 0.9375rem;
  font-weight: 700;
  text-decoration: none;

  &:focus-visible {
    outline: 2px solid var(--gala-dagat);
    outline-offset: 2px;
  }
}

.la-modes {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 6px;
}

.la-mode {
  min-height: 44px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  background: #fff;
  border: 1px solid var(--gala-card-border);
  border-radius: 10px;
  font-family: var(--gala-font-ui);
  font-size: 0.8125rem;
  font-weight: 700;
  color: var(--gala-tinta);
  cursor: pointer;

  &--on {
    background: var(--gala-araw);
    border-color: var(--gala-tinta);
  }
  &:focus-visible {
    outline: 2px solid var(--gala-dagat);
    outline-offset: 2px;
  }
}

.la-actions {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding-top: 4px;
}
</style>
