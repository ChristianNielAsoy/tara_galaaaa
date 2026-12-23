<template>
  <!-- App tabs: Home / Barkada / ＋ / Inbox / Ako.
       Mounted on routes OUTSIDE a trip (HomeLayout). Never render alongside
       TripTabs — the router guarantees only one layout mounts at a time. -->
  <nav class="tabs" :aria-label="t('nav.landmark.app')">
    <router-link
      v-for="tab in leading"
      :key="tab.to"
      :to="tab.to"
      class="tab"
      active-class="is-current"
      :exact="tab.exact"
      :aria-current="isCurrent(tab) ? 'page' : undefined"
      :aria-label="tab.label"
      @click="focusMain"
    >
      <span class="ms tab__icon" aria-hidden="true">{{ tab.icon }}</span>
      <span class="tab__label">{{ tab.label }}</span>
    </router-link>

    <!-- Center ＋ — real <button>, labelled from i18n. -->
    <button
      type="button"
      class="tab-add"
      :aria-label="t('nav.quickAdd')"
      @click="emit('add')"
    >
      <span class="ms ms--lg" aria-hidden="true">add</span>
    </button>

    <router-link
      v-for="tab in trailing"
      :key="tab.to"
      :to="tab.to"
      class="tab"
      active-class="is-current"
      :aria-current="isCurrent(tab) ? 'page' : undefined"
      :aria-label="tab.label"
      @click="focusMain"
    >
      <span class="ms tab__icon" aria-hidden="true">{{ tab.icon }}</span>
      <span class="tab__label">{{ tab.label }}</span>
    </router-link>
  </nav>
</template>

<script setup lang="ts">
import { computed, nextTick } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRoute } from 'vue-router'
import { isCurrentTab } from '@/components/tabs-utils'

interface AppTab {
  to: string
  icon: string
  label: string
  exact?: boolean
}

const { t } = useI18n()
const route = useRoute()

const emit = defineEmits<{ add: [] }>()

const leading = computed<AppTab[]>(() => [
  { to: '/', icon: 'home', label: t('nav.home'), exact: true },
  { to: '/barkada', icon: 'group', label: t('nav.barkada') }
])

const trailing = computed<AppTab[]>(() => [
  { to: '/inbox', icon: 'inbox', label: t('nav.inbox') },
  { to: '/ako', icon: 'person', label: t('nav.ako') }
])

function isCurrent(tab: AppTab): boolean {
  return isCurrentTab(tab, route.path)
}

// Shift focus to the page's primary heading after a tab change so screen
// readers announce the new context. Pages that want the lift need
// `tabindex="-1"` on their `<h1>` so programmatic focus is accepted.
function focusMain() {
  void nextTick(() => {
    const h1 = document.querySelector(
      'main h1, .q-page h1'
    ) as HTMLElement | null
    h1?.focus?.()
  })
}
</script>

<style scoped lang="scss">
.tabs {
  display: flex;
  align-items: center;
  justify-content: space-around;
  height: 74px;
  background: var(--gala-tab-bg);
  border-top: 1px solid var(--gala-card-border);
  padding-bottom: env(safe-area-inset-bottom, 0);
}

.tab {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 2px;
  flex: 1;
  min-width: 44px;
  min-height: 44px;
  padding: 8px 4px;
  // Inactive colour per audit: muted tinta #6B6458 (5.8:1 on papel) —
  // never #9A9182 or #7A7266 which fail 4.5:1.
  color: var(--gala-muted);
  text-decoration: none;
  -webkit-tap-highlight-color: transparent;
  transition: color 0.15s ease;

  &__icon {
    font-size: 22px;
    line-height: 1;
  }
  &__label {
    font-family: var(--gala-font-ui);
    font-size: 0.75rem; // 12px minimum
    font-weight: 500;
    line-height: 1;
  }

  &:focus-visible {
    outline: 2px solid var(--gala-dagat);
    outline-offset: -2px;
    border-radius: 6px;
  }

  // Current tab: tinta text + filled icon (per spec).
  &.is-current {
    color: var(--gala-tinta);
    .tab__icon {
      font-variation-settings:
        'FILL' 1,
        'wght' 400,
        'GRAD' 0,
        'opsz' 24;
    }
    .tab__label {
      font-weight: 700;
    }
  }
}

.tab-add {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 50px;
  height: 50px;
  border-radius: 12px;
  border: none;
  background: var(--gala-jeep);
  color: #fff;
  box-shadow: 0 4px 10px rgba(200, 64, 47, 0.3);
  cursor: pointer;
  flex-shrink: 0;
  -webkit-tap-highlight-color: transparent;

  .ms {
    font-size: 28px;
  }

  &:focus-visible {
    outline: 2px solid var(--gala-jeep);
    outline-offset: 3px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .tab {
    transition: none;
  }
}
</style>
