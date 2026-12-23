<template>
  <q-layout view="lHh lpr lFf">
    <q-page-container>
      <router-view />
    </q-page-container>

    <q-footer :style="{ padding: 0, border: 'none' }">
      <nav class="gala-tab-bar" :aria-label="t('nav.trip')">
        <router-link :to="`/trip/${tripId}/byahe`" class="gala-tab" :aria-label="t('nav.trip')">
          <span class="ms" aria-hidden="true">luggage</span>
          <span class="gala-tab-label">{{ t('nav.trip') }}</span>
        </router-link>

        <router-link :to="`/trip/${tripId}/pera`" class="gala-tab" :aria-label="t('nav.pera')">
          <span class="ms" aria-hidden="true">payments</span>
          <span class="gala-tab-label">{{ t('nav.pera') }}</span>
        </router-link>

        <button
          class="gala-tab-add gala-tab-add--trip"
          type="button"
          :aria-label="t('nav.add')"
          @click="openAddExpense"
        >
          <span class="ms ms--lg" aria-hidden="true">add</span>
        </button>

        <router-link :to="`/trip/${tripId}/chat`" class="gala-tab gala-tab--with-badge" :aria-label="chatAriaLabel">
          <span class="ms" aria-hidden="true">forum</span>
          <span v-if="unreadCount > 0" class="gala-tab-badge" aria-hidden="true">
            {{ unreadCount > 99 ? '99+' : unreadCount }}
          </span>
          <span class="gala-tab-label">{{ t('nav.chat') }}</span>
        </router-link>

        <router-link :to="`/trip/${tripId}/mapa`" class="gala-tab" :aria-label="t('nav.mapa')">
          <span class="ms" aria-hidden="true">map</span>
          <span class="gala-tab-label">{{ t('nav.mapa') }}</span>
        </router-link>
      </nav>
    </q-footer>
  </q-layout>
</template>

<script setup lang="ts">
import { computed, provide, ref, onMounted, onBeforeUnmount, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { useChat } from '@/composables/useChat'

const { t } = useI18n()
const route = useRoute()
const router = useRouter()

const tripId = computed(() => route.params['id'] as string)

// Provide a trigger so PeraPage (or any child) can expose its "open add sheet" handler
const openAddSheetFn = ref<(() => void) | null>(null)
provide('registerOpenAddExpense', (fn: () => void) => { openAddSheetFn.value = fn })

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
const { unreadCount, listMessages, subscribe, unsubscribe } = useChat()

const chatAriaLabel = computed(() =>
  unreadCount.value > 0
    ? t('chat.unreadAria', { base: t('nav.chat'), n: unreadCount.value })
    : t('nav.chat'),
)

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

onBeforeUnmount(() => { unsubscribe() })
</script>

<style scoped lang="scss">
// Unread badge on the Chat tab. .gala-tab provides the vertical stack already;
// the badge pins to the top-right of the icon.
.gala-tab--with-badge {
  position: relative;
}

.gala-tab-badge {
  position: absolute;
  top: 2px;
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
</style>
