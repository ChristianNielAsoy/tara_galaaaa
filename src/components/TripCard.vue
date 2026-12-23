<template>
  <router-link :to="`/trip/${trip.id}/byahe`" class="trip-card">
    <div class="trip-card__body">
      <p class="trip-card__name">{{ trip.name }}</p>
      <p v-if="trip.destination" class="trip-card__destination">
        <span class="ms ms--sm" aria-hidden="true">location_on</span>
        {{ trip.destination }}
      </p>
      <p class="trip-card__stage">
        <span
          class="trip-card__stage-dot"
          :class="`trip-card__stage-dot--${trip.stage}`"
        />
        {{ t(`trip.stage.${trip.stage}`) }}
      </p>
    </div>
    <div class="trip-card__right">
      <div
        class="trip-card__avatars"
        :aria-label="`${trip.trip_members.length} members`"
      >
        <MemberAvatar
          v-for="m in visibleMembers"
          :key="m.profile_id"
          :name="m.profiles?.display_name ?? '?'"
          size="sm"
          class="trip-card__avatar"
        />
        <span
          v-if="overflowCount > 0"
          class="trip-card__overflow"
          aria-hidden="true"
        >
          +{{ overflowCount }}
        </span>
      </div>
      <span class="ms trip-card__chevron" aria-hidden="true"
        >chevron_right</span
      >
    </div>
  </router-link>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import MemberAvatar from '@/components/MemberAvatar.vue'
import type { Trip } from '@/composables/useTrips'

const props = defineProps<{ trip: Trip }>()
const { t } = useI18n()

const MAX_AVATARS = 3
const visibleMembers = computed(() =>
  props.trip.trip_members.slice(0, MAX_AVATARS)
)
const overflowCount = computed(() =>
  Math.max(0, props.trip.trip_members.length - MAX_AVATARS)
)
</script>

<style scoped lang="scss">
.trip-card {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 20px;
  background: #fff;
  border: 1.5px solid var(--gala-card-border);
  border-radius: 16px;
  text-decoration: none;
  gap: 12px;
  transition: background 0.12s;
  -webkit-tap-highlight-color: transparent;

  &:active {
    background: var(--gala-card-border);
  }
}

.trip-card__body {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.trip-card__name {
  font-family: var(--gala-font-title);
  font-size: 1.0625rem;
  font-weight: 700;
  color: var(--gala-tinta);
  margin: 0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.trip-card__destination {
  font-size: 0.8125rem;
  color: var(--gala-muted);
  margin: 0;
  display: flex;
  align-items: center;
  gap: 2px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;

  .ms {
    font-size: 14px !important;
  }
}

.trip-card__stage {
  font-size: 0.75rem;
  color: var(--gala-muted);
  margin: 2px 0 0;
  display: flex;
  align-items: center;
  gap: 5px;
}

.trip-card__stage-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  flex-shrink: 0;
  background: var(--gala-card-border);

  &--decide {
    background: var(--gala-muted);
  }
  &--plan {
    background: var(--gala-dagat);
  }
  &--collect {
    background: var(--gala-araw);
  }
  &--go {
    background: var(--gala-dahon);
  }
  &--settle {
    background: var(--gala-jeep);
  }
  &--recap {
    background: var(--gala-dahon-text);
  }
}

.trip-card__right {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
}

.trip-card__avatars {
  display: flex;
  align-items: center;
}

.trip-card__avatar {
  margin-left: -8px;
  &:first-child {
    margin-left: 0;
  }
}

.trip-card__overflow {
  margin-left: -6px;
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background: var(--gala-card-border);
  color: var(--gala-muted);
  font-size: 0.6875rem;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 2px solid var(--gala-papel);
}

.trip-card__chevron {
  color: var(--gala-icon-grey);
  font-size: 20px !important;
}
</style>
