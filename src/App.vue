<template>
  <router-view />

  <!-- Offline queue indicator — pinned above all layouts. Shows while the
       queue has pending writes or is actively flushing. Hidden otherwise. -->
  <transition name="offline-chip">
    <div
      v-if="showChip"
      class="offline-chip"
      role="status"
      :aria-live="offline.flushing ? 'polite' : 'off'"
    >
      <span class="ms ms--sm offline-chip__icon" aria-hidden="true">
        {{ offline.isOnline ? 'sync' : 'cloud_off' }}
      </span>
      <span class="offline-chip__text">
        {{ offline.isOnline
          ? t('offline.syncing', { n: offline.queueLength })
          : t('offline.offlineN', { n: offline.queueLength }) }}
      </span>
    </div>
  </transition>
</template>

<script setup lang="ts">
import { computed, onMounted, onBeforeUnmount } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRouter } from 'vue-router'
import { useOfflineStore } from '@/stores/offline'

const { t } = useI18n()
const offline = useOfflineStore()
const router = useRouter()

const showChip = computed(() => offline.hasPending || offline.flushing)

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

  &__icon {
    color: var(--gala-araw);
    animation: offline-spin 1.8s linear infinite;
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
