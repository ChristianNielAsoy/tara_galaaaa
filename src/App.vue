<template>
  <ErrorBoundary>
    <router-view />
  </ErrorBoundary>

  <!-- Offline / sync chip — pinned above all layouts. Shows while the
       queue has pending writes, is actively flushing, OR when we're
       offline and reading from cache. One component, three variants. -->
  <transition name="offline-chip">
    <div
      v-if="showChip"
      class="offline-chip"
      :class="{ 'offline-chip--cached': cachedOnly }"
      role="status"
      :aria-live="offline.flushing ? 'polite' : 'off'"
    >
      <span class="ms ms--sm offline-chip__icon" aria-hidden="true">
        {{ offline.isOnline ? 'sync' : (cachedOnly ? 'cloud_download' : 'cloud_off') }}
      </span>
      <span class="offline-chip__text">
        {{ chipLabel }}
      </span>
    </div>
  </transition>
</template>

<script setup lang="ts">
import { computed, onMounted, onBeforeUnmount } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRouter } from 'vue-router'
import { useOfflineStore } from '@/stores/offline'
import ErrorBoundary from '@/components/ErrorBoundary.vue'

const { t } = useI18n()
const offline = useOfflineStore()
const router = useRouter()

// 7d: "cached" variant fires when the app is offline but has nothing to
// flush — the user is reading SW-cached trip data, not writing. Hide on
// first boot (no useful cache yet) by requiring a trip-page route.
const cachedOnly = computed(
  () =>
    !offline.isOnline &&
    !offline.hasPending &&
    router.currentRoute.value.path.startsWith('/trip/'),
)

const showChip = computed(
  () => offline.hasPending || offline.flushing || cachedOnly.value,
)

const chipLabel = computed(() => {
  if (offline.isOnline) return t('offline.syncing', { n: offline.queueLength })
  if (cachedOnly.value) return t('offline.cached')
  return t('offline.offlineN', { n: offline.queueLength })
})

// Service worker push → navigate. The push-sw.js handler forwards a
// `push-navigate` message with the deep-link URL when a notification is
// clicked and a Gala tab is already open.
function onSwMessage(event: MessageEvent) {
  const data = event.data as { type?: string; url?: string } | null
  if (data?.type === 'push-navigate' && data.url) {
    const url = data.url.startsWith('/') ? data.url : new URL(data.url, window.location.origin).pathname
    void router.push(url)
  }
}

onMounted(() => {
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.addEventListener('message', onSwMessage)
  }
})

onBeforeUnmount(() => {
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.removeEventListener('message', onSwMessage)
  }
})
</script>

<style scoped lang="scss">
.offline-chip {
  position: fixed;
  top: calc(12px + env(safe-area-inset-top, 0px));
  left: 50%;
  transform: translateX(-50%);
  z-index: 3000;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 8px 14px;
  background: var(--gala-tinta);
  color: var(--gala-papel);
  font-family: var(--gala-font-ui);
  font-size: 0.8125rem;
  font-weight: 600;
  border-radius: 99px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
  max-width: calc(100% - 32px);
  pointer-events: none;

  &--cached {
    background: var(--gala-dagat);
  }

  &__icon {
    color: var(--gala-araw);
    animation: offline-spin 1.8s linear infinite;
  }

  // Cached-read variant should look passive (no spin, no accent) so it
  // doesn't shout "sync in progress" when nothing is actually syncing.
  &--cached .offline-chip__icon {
    color: var(--gala-papel);
    animation: none;
  }

  &__text {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
}

@keyframes offline-spin {
  to { transform: rotate(360deg); }
}

// prefers-reduced-motion: no spin, static icon.
@media (prefers-reduced-motion: reduce) {
  .offline-chip__icon { animation: none; }
}

.offline-chip-enter-active,
.offline-chip-leave-active { transition: opacity 0.2s ease, transform 0.2s ease; }
.offline-chip-enter-from,
.offline-chip-leave-to { opacity: 0; transform: translateX(-50%) translateY(-8px); }

@media (prefers-reduced-motion: reduce) {
  .offline-chip-enter-active,
  .offline-chip-leave-active { transition: opacity 0.2s ease; }
  .offline-chip-enter-from,
  .offline-chip-leave-to { transform: translateX(-50%); }
}
</style>
