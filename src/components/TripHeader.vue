<template>
  <!-- Single flex row: back · (spacer) · actions. No absolutely-positioned
       buttons over text. The back button carries the trip / group name as
       its visible label so screen readers always hear "Back to X" — not
       just a lonely arrow. -->
  <header class="trip-head">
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
  </header>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n'

withDefaults(
  defineProps<{
    name: string
    backTo?: string
    menuLabel?: string
  }>(),
  { backTo: '/' }
)

const emit = defineEmits<{
  'open-notifications': []
  'open-menu': []
}>()

const { t } = useI18n()
</script>

<style scoped lang="scss">
.trip-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
  min-height: 44px;
  padding: 10px 16px;
  background: var(--gala-papel);
}

.trip-head__back {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-height: 44px;
  padding: 6px 8px;
  margin-left: -8px; // optical: align the arrow with the 16px page gutter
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

  .ms {
    color: var(--gala-tinta);
  }
}

.trip-head__name {
  // The back label truncates — the full text lives in aria-label so
  // screen readers never miss it.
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

  .ms {
    color: inherit;
  }

  &:focus-visible {
    outline: 2px solid var(--gala-dagat);
    outline-offset: 2px;
  }
}
</style>
