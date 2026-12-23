<!--
  5ao — Offline download manager. Lists `offline_areas` for this trip and
  lets the user download / delete the PMTiles bytes into the browser
  Cache API. Shows total cached MB in the header (5g SOS row reads the
  same value via a prop).

  Implementation note: this version downloads the full PMTiles file at the
  configured URL into Cache API. A future optimization will issue byte-range
  requests for only the tiles covering the trip bbox — the PMTiles format
  supports it via its directory structure. For now this is "it works, it's
  one file, you can wipe it". Wi-Fi only check uses `navigator.connection.effectiveType`.
-->
<template>
  <q-dialog v-model="open" position="bottom">
    <div class="oa-sheet" role="dialog" :aria-label="t('mapa.offline.title')">
      <div class="oa-handle" aria-hidden="true" />
      <header class="oa-header">
        <h2 class="oa-title">{{ t('mapa.offline.title') }}</h2>
        <p class="oa-total">
          {{ t('mapa.offline.totalCached', { mb: formatMb(totalBytes) }) }}
        </p>
      </header>

      <label class="oa-wifi">
        <input v-model="wifiOnly" type="checkbox" class="oa-wifi__input" />
        <span>{{ t('mapa.offline.wifiOnly') }}</span>
      </label>

      <ul class="oa-list" role="list">
        <li v-for="area in areas" :key="area.id" class="oa-row">
          <div class="oa-row__main">
            <h3 class="oa-row__name">{{ area.name }}</h3>
            <p class="oa-row__size">
              {{
                area.cached
                  ? t('mapa.offline.cached', { mb: formatMb(area.bytes ?? 0) })
                  : t('mapa.offline.notDownloaded')
              }}
            </p>
            <div
              v-if="area.downloading"
              class="oa-progress"
              role="progressbar"
              :aria-valuenow="area.progressPct"
              :aria-valuemin="0"
              :aria-valuemax="100"
            >
              <div
                class="oa-progress__bar"
                :style="{ width: `${area.progressPct}%` }"
              />
            </div>
          </div>
          <div class="oa-row__actions">
            <button
              v-if="!area.cached && !area.downloading"
              type="button"
              class="oa-btn"
              :disabled="wifiOnly && !isWifi"
              :aria-label="t('mapa.offline.downloadFor', { name: area.name })"
              @click="emit('download', area)"
            >
              <span class="ms" aria-hidden="true">download</span>
            </button>
            <button
              v-if="area.downloading"
              type="button"
              class="oa-btn"
              :aria-label="t('mapa.offline.cancelFor', { name: area.name })"
              @click="emit('cancel', area)"
            >
              <span class="ms" aria-hidden="true">pause</span>
            </button>
            <button
              v-if="area.cached"
              type="button"
              class="oa-btn oa-btn--danger"
              :aria-label="t('mapa.offline.deleteFor', { name: area.name })"
              @click="emit('delete', area)"
            >
              <span class="ms" aria-hidden="true">delete</span>
            </button>
          </div>
        </li>
      </ul>

      <p v-if="!areas.length" class="oa-empty">
        {{ t('mapa.offline.empty') }}
      </p>

      <button
        type="button"
        class="gala-btn gala-btn--ghost oa-close"
        @click="open = false"
      >
        {{ t('common.close') }}
      </button>
    </div>
  </q-dialog>
</template>

<script setup lang="ts">
import { computed, ref, onMounted } from 'vue'
import { useI18n } from 'vue-i18n'
import type { OfflineAreaState } from '@/composables/useOfflineMaps'

const props = defineProps<{
  modelValue: boolean
  areas: OfflineAreaState[]
  totalBytes: number
}>()
const emit = defineEmits<{
  'update:modelValue': [value: boolean]
  download: [area: OfflineAreaState]
  cancel: [area: OfflineAreaState]
  delete: [area: OfflineAreaState]
}>()

const { t } = useI18n()

const open = computed({
  get: () => props.modelValue,
  set: v => emit('update:modelValue', v)
})

const wifiOnly = ref(true)
const isWifi = ref(true)

interface NetworkInformationLike {
  effectiveType: string
}
interface NavigatorWithConnection extends Navigator {
  connection?: NetworkInformationLike
}

onMounted(() => {
  const nav = navigator as NavigatorWithConnection
  if (nav.connection) {
    const t = nav.connection.effectiveType
    isWifi.value = t === '4g' || t === 'wifi' || !t
  }
})

function formatMb(bytes: number): string {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}
</script>

<style scoped lang="scss">
.oa-sheet {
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

.oa-handle {
  width: 36px;
  height: 4px;
  border-radius: 2px;
  background: var(--gala-card-border);
  align-self: center;
}

.oa-header {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: 8px;
}

.oa-title {
  font-family: var(--gala-font-title);
  font-size: 1.125rem;
  font-weight: 700;
  color: var(--gala-tinta);
  margin: 0;
}

.oa-total {
  font-family: var(--gala-font-money);
  font-size: 0.875rem;
  color: var(--gala-muted);
  margin: 0;
}

.oa-wifi {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 0.8125rem;
  color: var(--gala-tinta);
  cursor: pointer;
  min-height: 44px;

  &__input {
    width: 20px;
    height: 20px;
  }
}

.oa-list {
  list-style: none;
  padding: 0;
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.oa-row {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px;
  background: #fff;
  border: 1px solid var(--gala-card-border);
  border-radius: 12px;

  &__main {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 4px;
  }

  &__name {
    font-family: var(--gala-font-ui);
    font-size: 0.9375rem;
    font-weight: 700;
    color: var(--gala-tinta);
    margin: 0;
  }

  &__size {
    font-size: 0.75rem;
    color: var(--gala-muted);
    margin: 0;
  }

  &__actions {
    display: flex;
    gap: 4px;
  }
}

.oa-progress {
  width: 100%;
  height: 4px;
  background: var(--gala-card-border);
  border-radius: 2px;
  overflow: hidden;

  &__bar {
    height: 100%;
    background: var(--gala-dagat);
    transition: width 0.2s;
  }
}

.oa-btn {
  width: 44px;
  height: 44px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--gala-papel);
  border: 1px solid var(--gala-card-border);
  border-radius: 10px;
  color: var(--gala-tinta);
  cursor: pointer;

  &:disabled {
    opacity: 0.4;
    cursor: not-allowed;
  }
  &--danger {
    color: #c8402f;
    border-color: #c8402f;
  }
  &:focus-visible {
    outline: 2px solid var(--gala-dagat);
    outline-offset: 2px;
  }

  .ms {
    font-size: 20px;
  }
}

.oa-empty {
  font-size: 0.8125rem;
  color: var(--gala-muted);
  text-align: center;
  padding: 10px 0;
  margin: 0;
}

.oa-close {
  margin-top: 6px;
}
</style>
