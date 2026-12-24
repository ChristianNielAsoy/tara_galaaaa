<template>
  <!-- Single flex row at the top: back · (spacer) · actions. No absolutely
       positioned buttons over text. The back button carries the trip / group
       name as its visible label so screen readers always hear "Back to X".

       When headline / eyebrow / meta is set the header expands below the top
       row with a Bricolage display title and context lines. Compact mode
       (headline unset) is used on 3a, Pera, Chat, Mapa. On 5a the headline
       is the next stop, with "DAY 2 OF 5 · SAT APR 3" as eyebrow. -->
  <header class="trip-head" :class="{ 'trip-head--expanded': hasHero }">
    <div class="trip-head__row">
      <slot name="name">
        <router-link
          :to="backTo"
          class="trip-head__back"
          :aria-label="t('trip.header.backTo', { name })"
        >
          <span class="ms ms--sm" aria-hidden="true">arrow_back</span>
          <span class="trip-head__name">{{ name }}</span>
        </router-link>
      </slot>

      <slot name="actions">
        <div class="trip-head__actions">
          <button
            type="button"
            class="trip-head__icon-btn"
            :aria-label="t('trip.header.notifications')"
            @click="emit('open-notifications')"
          >
            <span class="ms ms--sm" aria-hidden="true">notifications</span>
          </button>
          <button
            type="button"
            class="trip-head__icon-btn"
            :aria-label="menuLabel ?? t('trip.header.menu')"
            @click="emit('open-menu')"
          >
            <span class="ms ms--sm" aria-hidden="true">more_horiz</span>
          </button>
        </div>
      </slot>
    </div>

    <div v-if="hasHero" class="trip-head__hero">
      <p v-if="eyebrow" class="trip-head__eyebrow">{{ eyebrow }}</p>
      <h1 v-if="headline" class="trip-head__headline">{{ headline }}</h1>
      <p v-if="meta" class="trip-head__meta">{{ meta }}</p>
    </div>
  </header>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'

const props = withDefaults(
  defineProps<{
    name: string
    backTo?: string
    menuLabel?: string
    headline?: string
    eyebrow?: string
    meta?: string
  }>(),
  { backTo: '/' }
)

const emit = defineEmits<{
  'open-notifications': []
  'open-menu': []
}>()

const { t } = useI18n()

const hasHero = computed(
  () => Boolean(props.headline) || Boolean(props.eyebrow) || Boolean(props.meta)
)
</script>

<style scoped lang="scss">
.trip-head {
  background: var(--gala-papel);
}

.trip-head__row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
  min-height: 44px;
  padding: 10px 16px;
}

.trip-head__back {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-height: 44px;
  padding: 6px 8px;
  margin-left: -8px; // optical: align arrow with 16px page gutter
  background: none;
  border: none;
  border-radius: 10px;
  color: var(--gala-tinta);
  text-decoration: none;
  font-family: var(--gala-font-ui);
  font-weight: 700;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;

  &:focus-visible {
    outline: 2px solid var(--gala-dagat);
    outline-offset: 2px;
  }

  .ms { color: var(--gala-tinta); }
}

.trip-head__name {
  font-size: 0.9375rem;
  font-weight: 700;
  color: var(--gala-tinta);
  max-width: 50vw;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.trip-head__actions {
  display: flex;
  align-items: center;
  gap: 4px;
  flex-shrink: 0;
}

.trip-head__icon-btn {
  width: 44px;
  height: 44px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: none;
  background: none;
  color: var(--gala-tinta);
  cursor: pointer;
  border-radius: 10px;
  -webkit-tap-highlight-color: transparent;

  .ms { color: inherit; }

  &:focus-visible {
    outline: 2px solid var(--gala-dagat);
    outline-offset: 2px;
  }
}

// ── Expanded hero section ────────────────────────────────────────────────
.trip-head__hero {
  padding: 2px 16px 8px;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.trip-head__eyebrow {
  margin: 0;
  font-family: var(--gala-font-ui);
  font-weight: 700;
  font-size: 0.75rem; // 12px, matches GSectionLabel
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--gala-muted);
}

.trip-head__headline {
  margin: 0;
  font-family: var(--gala-font-title);
  font-weight: 800;
  // Fluid: 40px at phone width, up to 52px on a wider phone.
  font-size: clamp(2.5rem, 11.5vw, 3.25rem);
  line-height: 0.95;
  letter-spacing: -0.03em;
  color: var(--gala-tinta);
  overflow-wrap: break-word;
}

.trip-head__meta {
  margin: 0;
  font-family: var(--gala-font-ui);
  font-weight: 500;
  font-size: 0.9375rem;
  line-height: 1.3;
  color: var(--gala-muted);
}
</style>
