<template>
  <!-- Trip tabs: Trip / Pera / ＋ / Chat / Mapa.
       Mounted on routes INSIDE a trip (TripLayout). Never render alongside
       AppTabs — the router guarantees only one layout mounts at a time. -->
  <nav class="tabs" :aria-label="t('nav.landmark.trip')">
    <router-link
      v-for="tab in leading"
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

    <!-- Center ＋ — real <button>, labelled from i18n. -->
    <button
      type="button"
      class="tab-add"
      :aria-label="t('nav.quickAdd')"
      @click="emit('add')"
    >
      <span class="ms ms--lg" aria-hidden="true">add</span>
    </button>

    <!-- Chat tab with unread badge. aria-label interpolates the count so
         screen readers hear "Chat, 3 unread" without reading the number
         twice. Badge itself is aria-hidden. -->
    <router-link
      :to="`/trip/${tripId}/chat`"
      class="tab tab--with-badge"
      active-class="is-current"
      :aria-current="isCurrent(chatTab) ? 'page' : undefined"
      :aria-label="chatAriaLabel"
      @click="focusMain"
    >
      <span class="ms tab__icon" aria-hidden="true">forum</span>
      <span v-if="unreadCount > 0" class="tab__badge" aria-hidden="true">
        {{ unreadCount > 99 ? '99+' : unreadCount }}
      </span>
      <span class="tab__label">{{ t('nav.chat') }}</span>
    </router-link>

    <router-link
      :to="`/trip/${tripId}/mapa`"
      class="tab"
      active-class="is-current"
      :aria-current="isCurrent(mapaTab) ? 'page' : undefined"
      :aria-label="t('nav.mapa')"
      @click="focusMain"
    >
      <span class="ms tab__icon" aria-hidden="true">map</span>
      <span class="tab__label">{{ t('nav.mapa') }}</span>
    </router-link>
  </nav>
</template>

<script setup lang="ts">
import { computed, nextTick } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRoute } from 'vue-router'
import { isCurrentTab } from '@/components/tabs-utils'

interface TripTab {
  to: string
  icon: string
  label: string
  exact?: boolean
}

const props = defineProps<{
  tripId: string
  unreadCount: number
}>()

const emit = defineEmits<{ add: [] }>()

const { t } = useI18n()
const route = useRoute()

const leading = computed<TripTab[]>(() => [
  { to: `/trip/${props.tripId}/byahe`, icon: 'luggage', label: t('nav.trip') },
  { to: `/trip/${props.tripId}/pera`, icon: 'payments', label: t('nav.pera') }
])

const chatTab = computed<TripTab>(() => ({
  to: `/trip/${props.tripId}/chat`,
  icon: 'forum',
  label: t('nav.chat')
}))
const mapaTab = computed<TripTab>(() => ({
  to: `/trip/${props.tripId}/mapa`,
  icon: 'map',
  label: t('nav.mapa')
}))

function isCurrent(tab: TripTab): boolean {
  return isCurrentTab(tab, route.path)
}

const chatAriaLabel = computed(() =>
  props.unreadCount > 0
    ? t('chat.unreadAria', { base: t('nav.chat'), n: props.unreadCount })
    : t('nav.chat')
)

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
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 2px;
  flex: 1;
  min-width: 44px;
  min-height: 44px;
  padding: 8px 4px;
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
    font-size: 0.75rem;
    font-weight: 500;
    line-height: 1;
  }

  &:focus-visible {
    outline: 2px solid var(--gala-dagat);
    outline-offset: -2px;
    border-radius: 6px;
  }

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

.tab__badge {
  position: absolute;
  top: 6px;
  left: calc(50% + 6px);
  min-width: 18px;
  height: 18px;
  padding: 0 5px;
  border-radius: 99px;
  background: var(--gala-jeep);
  color: #fff;
  font-family: var(--gala-font-ui);
  font-size: 0.6875rem;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 0 0 2px var(--gala-papel);
  pointer-events: none;
  line-height: 1;
}

.tab-add {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 50px;
  height: 50px;
  border-radius: 16px;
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
