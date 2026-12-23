<!--
  5q — Explore as a list. Every Mapa view must also exist as a list
  (CLAUDE.md UX rule: "every map view has a list version"). Rows with
  missing hours show "Hours not added yet · Add" instead of inventing times.
-->
<template>
  <q-dialog v-model="open" position="bottom">
    <div class="els-sheet" role="dialog" :aria-label="t('mapa.explore.title')">
      <div class="els-handle" aria-hidden="true" />
      <header class="els-header">
        <h2 class="els-title">{{ t('mapa.explore.title') }}</h2>
        <p v-if="places.length" class="els-count">
          {{ t('mapa.explore.count', { n: places.length }) }}
        </p>
      </header>

      <p v-if="!places.length" class="els-empty">
        {{ t('mapa.explore.empty') }}
      </p>

      <ul v-else class="els-list" role="list">
        <li
          v-for="p in places"
          :key="p.id ?? p.osm_ref ?? p.name"
          class="els-row"
        >
          <div class="els-row__main">
            <h3 class="els-row__name">{{ p.name }}</h3>
            <div class="els-row__meta">
              <span v-if="p.rating" class="els-chip els-chip--rating">
                <span class="ms ms--sm" aria-hidden="true">star</span>
                {{ t('mapa.explore.barkadaStar', { n: p.rating }) }}
              </span>
              <span v-if="p.priceCentavos != null" class="els-chip">
                ₱{{ (p.priceCentavos / 100).toFixed(0) }}
              </span>
              <span
                v-if="p.hoursState === 'unknown'"
                class="els-chip els-chip--unknown"
              >
                <span class="ms ms--sm" aria-hidden="true">schedule</span>
                {{ t('mapa.explore.hoursUnknown') }}
              </span>
              <span
                v-else-if="p.hoursState === 'open'"
                class="els-chip els-chip--open"
              >
                <span class="ms ms--sm" aria-hidden="true">check_circle</span>
                {{ t('mapa.explore.openNow') }}
              </span>
              <span
                v-else-if="p.hoursState === 'closed'"
                class="els-chip els-chip--closed"
              >
                <span class="ms ms--sm" aria-hidden="true">block</span>
                {{ t('mapa.explore.closed') }}
              </span>
            </div>
          </div>
          <div class="els-row__actions">
            <button
              v-if="p.hoursState === 'unknown'"
              type="button"
              class="els-add"
              :aria-label="t('mapa.explore.addInfoFor', { name: p.name })"
              @click="emit('addInfo', p)"
            >
              <span class="ms ms--sm" aria-hidden="true">add</span>
              {{ t('mapa.explore.addInfo') }}
            </button>
            <button
              type="button"
              class="els-focus"
              :aria-label="t('mapa.explore.focusOn', { name: p.name })"
              @click="emit('focus', p)"
            >
              <span class="ms" aria-hidden="true">center_focus_strong</span>
            </button>
          </div>
        </li>
      </ul>

      <button
        type="button"
        class="gala-btn gala-btn--ghost els-close"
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

export interface ExplorePlace {
  id?: string | null
  osm_ref?: string | null
  name: string
  lat: number | null
  lng: number | null
  rating?: number | null
  priceCentavos?: number | null
  hoursState: 'open' | 'closed' | 'unknown'
}

const props = defineProps<{
  modelValue: boolean
  places: ExplorePlace[]
}>()
const emit = defineEmits<{
  'update:modelValue': [value: boolean]
  focus: [place: ExplorePlace]
  addInfo: [place: ExplorePlace]
}>()

const { t } = useI18n()

const open = computed({
  get: () => props.modelValue,
  set: v => emit('update:modelValue', v)
})
</script>

<style scoped lang="scss">
.els-sheet {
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

.els-handle {
  width: 36px;
  height: 4px;
  border-radius: 2px;
  background: var(--gala-card-border);
  align-self: center;
}

.els-header {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 8px;
}

.els-title {
  font-family: var(--gala-font-title);
  font-size: 1.125rem;
  font-weight: 700;
  color: var(--gala-tinta);
  margin: 0;
}

.els-count,
.els-empty {
  font-size: 0.8125rem;
  color: var(--gala-muted);
  margin: 0;
}

.els-list {
  list-style: none;
  padding: 0;
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.els-row {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  padding: 10px;
  background: #fff;
  border: 1px solid var(--gala-card-border);
  border-radius: 12px;

  &__main {
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 4px;
    min-width: 0;
  }

  &__name {
    font-family: var(--gala-font-ui);
    font-size: 0.9375rem;
    font-weight: 700;
    color: var(--gala-tinta);
    margin: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  &__meta {
    display: flex;
    flex-wrap: wrap;
    gap: 4px;
  }

  &__actions {
    display: flex;
    gap: 6px;
    align-items: center;
    flex-shrink: 0;
  }
}

.els-chip {
  display: inline-flex;
  align-items: center;
  gap: 2px;
  font-family: var(--gala-font-ui);
  font-size: 0.75rem;
  font-weight: 600;
  color: var(--gala-tinta);
  background: var(--gala-papel);
  border: 1px solid var(--gala-card-border);
  border-radius: 99px;
  padding: 4px 8px;

  &--rating {
    color: #1f6b43;
    border-color: #2e8b57;
  }
  &--open {
    color: #1f6b43;
    border-color: #2e8b57;
  }
  &--closed {
    color: var(--gala-muted);
  }
  &--unknown {
    color: var(--gala-muted);
    border-style: dashed;
  }
}

.els-add,
.els-focus {
  min-width: 44px;
  min-height: 44px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  font-family: var(--gala-font-ui);
  font-size: 0.75rem;
  font-weight: 700;
  background: var(--gala-papel);
  border: 1px solid var(--gala-card-border);
  border-radius: 10px;
  padding: 0 10px;
  color: var(--gala-tinta);
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;

  &:focus-visible {
    outline: 2px solid var(--gala-dagat);
    outline-offset: 2px;
  }
}

.els-close {
  margin-top: 6px;
}
</style>
