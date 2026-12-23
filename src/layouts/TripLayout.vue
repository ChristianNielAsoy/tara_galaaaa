<template>
  <q-layout
    view="lHh lpr lFf"
    class="trip-shell"
    :class="{
      'trip-shell--rail': showRail,
      'trip-shell--rail-collapsed': showRail && railCollapsed
    }"
  >
    <!-- Phase 8c: desktop vertical nav rail. CSS hides under 1024px. -->
    <NavRail
      v-if="showRail"
      :leading="railLeading"
      :trailing="railTrailing"
      :add-label="t('nav.add')"
      :aria-label="t('nav.trip')"
      :collapse-label="t('nav.railCollapse')"
      :expand-label="t('nav.railExpand')"
      :collapsed="railCollapsed"
      @add="openAddExpense"
      @toggle-collapsed="toggleRail"
    />

    <q-page-container>
      <router-view />
    </q-page-container>

    <!-- Bottom tabs — labelled nav (nav.landmark.trip), aria-current on
         the current tab. Hidden at ≥1024px where the NavRail takes over. -->
    <q-footer :style="{ padding: 0, border: 'none' }" class="trip-bottom-bar">
      <TripTabs
        :trip-id="tripId"
        :unread-count="unreadCount"
        @add="openAddExpense"
      />
    </q-footer>
  </q-layout>
</template>

<script setup lang="ts">
import { computed, provide, ref, onMounted, onBeforeUnmount, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { useChat } from '@/composables/useChat'
import NavRail, { type NavRailItem } from '@/components/NavRail.vue'
import TripTabs from '@/components/TripTabs.vue'

const { t } = useI18n()
const route = useRoute()
const router = useRouter()

const tripId = computed(() => route.params['id'] as string)

// Provide a trigger so PeraPage (or any child) can expose its "open add sheet" handler
const openAddSheetFn = ref<(() => void) | null>(null)
provide('registerOpenAddExpense', (fn: () => void) => {
  openAddSheetFn.value = fn
})

function openAddExpense() {
  if (openAddSheetFn.value) {
    openAddSheetFn.value()
  } else {
    // Fallback: navigate to pera tab where the sheet lives
    void router.push(`/trip/${tripId.value}/pera`)
  }
}

// ── Unread chat badge ───────────────────────────────────────────────────────
// Peek at chat for the current trip from the layout so the tab badge is live
// even when the user is on Trip / Pera / Mapa. ChatPage shares the same
// composable instance and will refresh when the user actually enters the tab.
// TripTabs owns the aria-label interpolation now; here we just source the ref.
const { unreadCount, listMessages, subscribe, unsubscribe } = useChat()

onMounted(async () => {
  if (!tripId.value) return
  await listMessages(tripId.value)
  await subscribe(tripId.value)
})

watch(tripId, async (newId, oldId) => {
  if (newId === oldId) return
  unsubscribe()
  if (!newId) return
  await listMessages(newId)
  await subscribe(newId)
})

onBeforeUnmount(() => {
  unsubscribe()
  mq?.removeEventListener('change', syncRail)
})

// ── 8c: Desktop nav rail ──────────────────────────────────────────────────
const RAIL_KEY = 'gala:navRailCollapsed'
const DESKTOP_MQ = '(min-width: 1024px)'

const showRail = ref(false)
const railCollapsed = ref(
  typeof localStorage !== 'undefined' && localStorage.getItem(RAIL_KEY) === '1'
)
let mq: MediaQueryList | null = null

function syncRail(e?: MediaQueryListEvent | MediaQueryList) {
  showRail.value = !!e?.matches
}
function toggleRail() {
  railCollapsed.value = !railCollapsed.value
  if (typeof localStorage !== 'undefined') {
    localStorage.setItem(RAIL_KEY, railCollapsed.value ? '1' : '0')
  }
}

const railLeading = computed<NavRailItem[]>(() => [
  {
    key: 'trip',
    to: `/trip/${tripId.value}/byahe`,
    icon: 'luggage',
    label: t('nav.trip')
  },
  {
    key: 'pera',
    to: `/trip/${tripId.value}/pera`,
    icon: 'payments',
    label: t('nav.pera')
  }
])
const railTrailing = computed<NavRailItem[]>(() => [
  {
    key: 'chat',
    to: `/trip/${tripId.value}/chat`,
    icon: 'forum',
    label: t('nav.chat'),
    badge: unreadCount.value
  },
  {
    key: 'mapa',
    to: `/trip/${tripId.value}/mapa`,
    icon: 'map',
    label: t('nav.mapa')
  }
])

onMounted(() => {
  if (typeof window !== 'undefined' && window.matchMedia) {
    mq = window.matchMedia(DESKTOP_MQ)
    syncRail(mq)
    mq.addEventListener('change', syncRail)
  }
})
</script>

<style scoped lang="scss">
// ── 8c: Desktop nav rail scaffolding ────────────────────────────────────
@media (min-width: 1024px) {
  .trip-shell :deep(.q-page-container) {
    padding-left: var(--gala-nav-rail-w);
    transition: padding-left 0.18s ease;
  }
  .trip-shell--rail-collapsed :deep(.q-page-container) {
    padding-left: var(--gala-nav-rail-collapsed-w);
  }
  .trip-bottom-bar {
    display: none !important;
  }
}
@media (prefers-reduced-motion: reduce) {
  .trip-shell :deep(.q-page-container) {
    transition: none;
  }
}

// Unread badge styling now lives inside TripTabs.vue (scoped there).
</style>
