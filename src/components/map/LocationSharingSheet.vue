<!--
  5ap — Sharing is on: time left, change time, change audience,
  Pause 30 min, Stop sharing. Also hosts the "honest note" copy
  reminding the user that updates only flow while Gala is open.
-->
<template>
  <q-dialog v-model="open" position="bottom">
    <div class="ls-sheet" role="dialog" :aria-label="t('mapa.share.title')">
      <div class="ls-handle" aria-hidden="true" />
      <header class="ls-header">
        <h2 class="ls-title">{{ t('mapa.share.title') }}</h2>
        <p class="ls-honest">{{ t('location.honestNote') }}</p>
      </header>

      <div class="ls-status">
        <span
          class="ls-status__dot"
          :class="{ 'ls-status__dot--paused': isPaused }"
          aria-hidden="true"
        />
        <span class="ls-status__text">
          {{
            isPaused
              ? t('mapa.share.pausedUntil', {
                  time: formatTime(myShare?.paused_until)
                })
              : t('mapa.share.sharingUntil', {
                  time: formatTime(myShare?.until)
                })
          }}
        </span>
      </div>

      <div class="ls-section">
        <span class="ls-label">{{ t('mapa.share.changeTime') }}</span>
        <div
          class="ls-hours"
          role="group"
          :aria-label="t('mapa.share.changeTime')"
        >
          <button
            v-for="h in HOUR_OPTIONS"
            :key="h"
            type="button"
            class="ls-hour"
            @click="emit('extend', h)"
          >
            {{ t('mapa.share.plusHours', { n: h }) }}
          </button>
        </div>
      </div>

      <div class="ls-section">
        <span class="ls-label">{{ t('mapa.share.audience') }}</span>
        <div
          class="ls-audience"
          role="group"
          :aria-label="t('mapa.share.audience')"
        >
          <button
            type="button"
            class="ls-aud-btn"
            :class="{ 'ls-aud-btn--on': myShare?.audience === 'all' }"
            :aria-pressed="myShare?.audience === 'all'"
            @click="emit('setAudience', 'all')"
          >
            <span class="ms ms--sm" aria-hidden="true">groups</span>
            {{ t('mapa.share.audAll') }}
          </button>
          <button
            type="button"
            class="ls-aud-btn"
            :class="{ 'ls-aud-btn--on': myShare?.audience === 'buddy' }"
            :aria-pressed="myShare?.audience === 'buddy'"
            @click="emit('setAudience', 'buddy')"
          >
            <span class="ms ms--sm" aria-hidden="true">favorite</span>
            {{ t('mapa.share.audBuddy') }}
          </button>
        </div>
      </div>

      <div class="ls-actions">
        <button
          v-if="!isPaused"
          type="button"
          class="gala-btn gala-btn--outline"
          @click="emit('pause', 30)"
        >
          <span class="ms ms--sm" aria-hidden="true">pause_circle</span>
          {{ t('mapa.share.pause30') }}
        </button>
        <button
          v-else
          type="button"
          class="gala-btn gala-btn--outline"
          @click="emit('resume')"
        >
          <span class="ms ms--sm" aria-hidden="true">play_circle</span>
          {{ t('mapa.share.resume') }}
        </button>
        <button
          type="button"
          class="gala-btn gala-btn--danger"
          @click="emit('stop')"
        >
          <span class="ms ms--sm" aria-hidden="true">location_off</span>
          {{ t('mapa.share.stop') }}
        </button>
        <button
          type="button"
          class="gala-btn gala-btn--ghost"
          @click="open = false"
        >
          {{ t('common.close') }}
        </button>
      </div>
    </div>
  </q-dialog>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import type {
  LocationShare,
  ShareAudience
} from '@/composables/useLocationShare'

const props = defineProps<{
  modelValue: boolean
  myShare: LocationShare | null
}>()
const emit = defineEmits<{
  'update:modelValue': [value: boolean]
  extend: [hours: number]
  pause: [minutes: number]
  resume: []
  stop: []
  setAudience: [audience: ShareAudience]
}>()

const { t } = useI18n()

const HOUR_OPTIONS = [1, 2, 4, 8] as const

const open = computed({
  get: () => props.modelValue,
  set: v => emit('update:modelValue', v)
})

const isPaused = computed(() => {
  const p = props.myShare?.paused_until
  if (!p) return false
  return new Date(p).getTime() > Date.now()
})

function formatTime(iso: string | null | undefined): string {
  if (!iso) return '—'
  const d = new Date(iso)
  return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
}
</script>

<style scoped lang="scss">
.ls-sheet {
  width: 100%;
  max-height: 85vh;
  background: var(--gala-papel);
  border-radius: 22px 22px 0 0;
  padding: 10px 20px calc(16px + env(safe-area-inset-bottom, 0px));
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.ls-handle {
  width: 36px;
  height: 4px;
  border-radius: 2px;
  background: var(--gala-card-border);
  align-self: center;
}

.ls-header {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.ls-title {
  font-family: var(--gala-font-title);
  font-size: 1.125rem;
  font-weight: 700;
  color: var(--gala-tinta);
  margin: 0;
}

.ls-honest {
  font-size: 0.75rem;
  color: var(--gala-muted);
  margin: 0;
}

.ls-status {
  display: flex;
  align-items: center;
  gap: 8px;
  background: #fff;
  border: 1px solid var(--gala-card-border);
  border-radius: 12px;
  padding: 10px 14px;

  &__dot {
    width: 10px;
    height: 10px;
    border-radius: 50%;
    background: #2e8b57;
    flex-shrink: 0;

    &--paused {
      background: var(--gala-araw);
    }
  }

  &__text {
    font-size: 0.8125rem;
    color: var(--gala-tinta);
  }
}

.ls-section {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.ls-label {
  font-size: 0.75rem;
  font-weight: 700;
  color: var(--gala-muted);
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.ls-hours {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
}

.ls-hour {
  min-width: 44px;
  min-height: 44px;
  padding: 0 12px;
  background: #fff;
  border: 1px solid var(--gala-card-border);
  border-radius: 99px;
  font-family: var(--gala-font-ui);
  font-size: 0.8125rem;
  font-weight: 700;
  color: var(--gala-tinta);
  cursor: pointer;

  &:focus-visible {
    outline: 2px solid var(--gala-dagat);
    outline-offset: 2px;
  }
}

.ls-audience {
  display: flex;
  gap: 6px;
}

.ls-aud-btn {
  flex: 1;
  min-height: 44px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  background: #fff;
  border: 1px solid var(--gala-card-border);
  border-radius: 10px;
  color: var(--gala-tinta);
  font-family: var(--gala-font-ui);
  font-size: 0.8125rem;
  font-weight: 700;
  cursor: pointer;

  &--on {
    background: var(--gala-araw);
    border-color: var(--gala-tinta);
  }
  &:focus-visible {
    outline: 2px solid var(--gala-dagat);
    outline-offset: 2px;
  }
}

.ls-actions {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding-top: 4px;
}
</style>
