<!--
  5au — Barkada layer as a list. Status chips pair icon + word (never
  colour alone). Roll call "Kumpleto na ba?" summary row at the top,
  Nudge button per member, "Not sharing" shown neutrally — no scary red.
-->
<template>
  <q-dialog v-model="open" position="bottom">
    <div class="bls-sheet" role="dialog" :aria-label="t('mapa.barkada.title')">
      <div class="bls-handle" aria-hidden="true" />
      <header class="bls-header">
        <h2 class="bls-title">{{ t('mapa.barkada.title') }}</h2>
      </header>

      <!-- Roll call summary -->
      <div class="bls-roll" role="status">
        <span class="bls-roll__label">{{ t('mapa.barkada.rollCall') }}</span>
        <span class="bls-roll__count">
          {{
            t('mapa.barkada.complete', {
              n: arrivedCount,
              total: members.length
            })
          }}
        </span>
      </div>

      <p v-if="!members.length" class="bls-empty">
        {{ t('mapa.barkada.empty') }}
      </p>

      <ul v-else class="bls-list" role="list">
        <li v-for="m in members" :key="m.profileId" class="bls-row">
          <div class="bls-avatar" aria-hidden="true">{{
            (m.displayName[0] ?? '?').toUpperCase()
          }}</div>
          <div class="bls-row__main">
            <p class="bls-row__name">{{ m.displayName }}</p>
            <div class="bls-row__meta">
              <span
                v-if="m.status === 'arrived'"
                class="bls-chip bls-chip--arrived"
              >
                <span class="ms ms--sm" aria-hidden="true">check_circle</span>
                {{ t('mapa.barkada.status.arrived') }}
              </span>
              <span
                v-else-if="m.status === 'enroute'"
                class="bls-chip bls-chip--enroute"
              >
                <span class="ms ms--sm" aria-hidden="true"
                  >directions_walk</span
                >
                {{ t('mapa.barkada.status.enroute') }}
              </span>
              <span
                v-else-if="m.status === 'noSignal'"
                class="bls-chip bls-chip--noSignal"
              >
                <span class="ms ms--sm" aria-hidden="true"
                  >signal_cellular_off</span
                >
                {{ t('mapa.barkada.status.noSignal') }}
              </span>
              <span v-else class="bls-chip bls-chip--notSharing">
                <span class="ms ms--sm" aria-hidden="true">location_off</span>
                {{ t('mapa.barkada.status.notSharing') }}
              </span>

              <span
                v-if="m.batteryPct != null && m.batteryPct <= 20"
                class="bls-chip bls-chip--battery"
              >
                <span class="ms ms--sm" aria-hidden="true">battery_alert</span>
                {{ t('mapa.barkada.status.lowBattery', { pct: m.batteryPct }) }}
              </span>
            </div>
          </div>
          <button
            v-if="m.status !== 'arrived'"
            type="button"
            class="bls-nudge"
            :aria-label="t('mapa.barkada.nudgeAria', { name: m.displayName })"
            @click="emit('nudge', m)"
          >
            <span class="ms ms--sm" aria-hidden="true">waving_hand</span>
            {{ t('mapa.barkada.nudge') }}
          </button>
        </li>
      </ul>

      <button
        type="button"
        class="gala-btn gala-btn--ghost bls-close"
        @click="open = false"
      >
        {{ t('common.close') }}
      </button>
    </div>
  </q-dialog>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'

export type MemberStatus = 'arrived' | 'enroute' | 'noSignal' | 'notSharing'

export interface BarkadaMember {
  profileId: string
  displayName: string
  status: MemberStatus
  batteryPct: number | null
  lat: number | null
  lng: number | null
}

const props = defineProps<{
  modelValue: boolean
  members: BarkadaMember[]
}>()
const emit = defineEmits<{
  'update:modelValue': [value: boolean]
  nudge: [member: BarkadaMember]
}>()

const { t } = useI18n()

const open = computed({
  get: () => props.modelValue,
  set: v => emit('update:modelValue', v)
})

const arrivedCount = computed(
  () => props.members.filter(m => m.status === 'arrived').length
)
</script>

<style scoped lang="scss">
.bls-sheet {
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

.bls-handle {
  width: 36px;
  height: 4px;
  border-radius: 2px;
  background: var(--gala-card-border);
  align-self: center;
}

.bls-header {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
}

.bls-title {
  font-family: var(--gala-font-title);
  font-size: 1.125rem;
  font-weight: 700;
  color: var(--gala-tinta);
  margin: 0;
}

.bls-roll {
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: #fff;
  border: 1px solid var(--gala-card-border);
  border-radius: 12px;
  padding: 10px 14px;

  &__label {
    font-size: 0.8125rem;
    font-weight: 700;
    color: var(--gala-tinta);
  }

  &__count {
    font-family: var(--gala-font-money);
    font-size: 0.9375rem;
    font-weight: 700;
    color: #1f6b43;
  }
}

.bls-empty {
  font-size: 0.8125rem;
  color: var(--gala-muted);
  text-align: center;
  padding: 20px 0;
  margin: 0;
}

.bls-list {
  list-style: none;
  padding: 0;
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.bls-row {
  display: flex;
  align-items: center;
  gap: 10px;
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

  &__meta {
    display: flex;
    flex-wrap: wrap;
    gap: 4px;
  }
}

.bls-avatar {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: var(--gala-jeep);
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: var(--gala-font-ui);
  font-weight: 800;
  font-size: 0.875rem;
  flex-shrink: 0;
}

.bls-chip {
  display: inline-flex;
  align-items: center;
  gap: 2px;
  font-family: var(--gala-font-ui);
  font-size: 0.75rem;
  font-weight: 600;
  color: var(--gala-tinta);
  background: var(--gala-papel);
  border: 1px solid var(--gala-card-border);
  border-radius: 99px;
  padding: 4px 8px;

  &--arrived {
    color: #1f6b43;
    border-color: #2e8b57;
  }
  &--enroute {
    color: #2a6fbf;
    border-color: #2a6fbf;
  }
  &--noSignal {
    color: var(--gala-muted);
  }
  &--notSharing {
    color: var(--gala-muted);
    border-style: dashed;
  }
  &--battery {
    color: #c8402f;
    border-color: #c8402f;
  }
}

.bls-nudge {
  min-width: 44px;
  min-height: 44px;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 0 12px;
  background: var(--gala-araw);
  color: var(--gala-tinta);
  border: 1px solid var(--gala-tinta);
  border-radius: 10px;
  font-family: var(--gala-font-ui);
  font-size: 0.8125rem;
  font-weight: 700;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;

  &:focus-visible {
    outline: 2px solid var(--gala-dagat);
    outline-offset: 2px;
  }
}

.bls-close {
  margin-top: 6px;
}
</style>
