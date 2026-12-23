<template>
  <q-page class="home-page">
    <!-- Header -->
    <header class="home-header">
      <h1 class="home-header__title"
        >Gala<span class="home-header__exclaim">!</span></h1
      >
    </header>

    <!-- 6d: On this day — nostalgia card linking to past trip recaps -->
    <section
      v-if="onThisDayCards.length > 0"
      class="on-this-day"
      :aria-label="t('home.onThisDay.aria')"
    >
      <router-link
        v-for="card in onThisDayCards"
        :key="card.trip_id"
        :to="`/trip/${card.trip_id}/recap`"
        class="otd-card"
      >
        <span class="ms otd-card__icon" aria-hidden="true">photo_library</span>
        <div class="otd-card__text">
          <span class="otd-card__eyebrow">{{ anniversaryLabel(card) }}</span>
          <span class="otd-card__name">{{ card.trip_name }}</span>
          <span v-if="card.destination" class="otd-card__sub">{{
            card.destination
          }}</span>
        </div>
        <span class="ms otd-card__chev" aria-hidden="true">chevron_right</span>
      </router-link>
    </section>

    <!-- Loading skeletons -->
    <div v-if="loading" class="home-list">
      <div v-for="i in 3" :key="i" class="home-skeleton" />
    </div>

    <!-- Error state -->
    <div v-else-if="error" class="home-state">
      <span class="ms ms--lg" aria-hidden="true">error_outline</span>
      <p class="home-state__text">{{ error }}</p>
      <button
        class="gala-btn gala-btn--outline home-state__btn"
        @click="listTrips"
      >
        {{ t('common.tryAgain') }}
      </button>
    </div>

    <!-- Empty state -->
    <div v-else-if="trips.length === 0" class="home-state">
      <span class="ms ms--lg" aria-hidden="true">luggage</span>
      <p class="home-state__label">{{ t('home.noTrips') }}</p>
      <p class="home-state__hint">{{ t('home.noTripsHint') }}</p>
      <button
        class="gala-btn gala-btn--primary home-state__btn"
        @click="openCreate"
      >
        {{ t('home.createTrip') }}
      </button>
    </div>

    <!-- Trip list -->
    <ul v-else class="home-list" role="list">
      <li v-for="trip in trips" :key="trip.id">
        <TripCard :trip="trip" />
      </li>
    </ul>
  </q-page>
</template>

<script setup lang="ts">
import { inject, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useAuthStore } from '@/stores/auth'
import { useTrips } from '@/composables/useTrips'
import {
  useCrossTripMemory,
  type OnThisDayCard
} from '@/composables/useCrossTripMemory'
import TripCard from '@/components/TripCard.vue'

const { t } = useI18n()
const authStore = useAuthStore()
const { trips, loading, error, listTrips } = useTrips()
const openCreate = inject<() => void>('openCreateTrip', () => {})

// ── 6d: "On this day" nostalgia card ─────────────────────────────────────
// Fires once per user load. The composable walks the user's past trips and
// returns any whose itinerary intersects today's calendar day (mm-dd match,
// earlier year). Empty array = nothing to show, card hidden.
const { onThisDay } = useCrossTripMemory()
const onThisDayCards = ref<OnThisDayCard[]>([])

function anniversaryLabel(card: OnThisDayCard): string {
  // Parse "1 year ago today" / "N years ago today" and re-emit from i18n so
  // the message localises. The composable's label is English-only.
  const m = /(\d+)\s+year/.exec(card.anniversary_label)
  const years = m ? Number(m[1]) : 1
  return years === 1
    ? t('home.onThisDay.oneYear')
    : t('home.onThisDay.nYears', { n: years })
}

// Watch for user so we re-fetch if the anon sign-in completes after mount
watch(
  () => authStore.user,
  async user => {
    if (!user) return
    void listTrips()
    onThisDayCards.value = await onThisDay(user.id)
  },
  { immediate: true }
)
</script>

<style scoped lang="scss">
.home-page {
  display: flex;
  flex-direction: column;
  min-height: 100%;
}

.home-header {
  padding: 20px 20px 8px;
}

.home-header__title {
  font-family: var(--gala-font-title);
  font-size: 2rem;
  font-weight: 800;
  letter-spacing: -0.03em;
  color: var(--gala-tinta);
  margin: 0;
  line-height: 1;
}

.home-header__exclaim {
  color: var(--gala-jeep);
}

.home-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 12px 16px 24px;
  list-style: none;
  margin: 0;
}

// Phase 8c: at tablet widths the list caps for readability; at desktop it
// becomes a 2- or 3-across card grid instead of the vertical scroll so the
// extra space actually pulls its weight.
@media (min-width: 600px) {
  .home-list {
    max-width: 640px;
    margin-inline: auto;
  }
}
@media (min-width: 1024px) {
  .home-list {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 16px;
    max-width: 1080px;
    padding: 16px 32px 32px;
  }
}
@media (min-width: 1280px) {
  .home-list {
    grid-template-columns: repeat(3, 1fr);
  }
}

.home-skeleton {
  height: 90px;
  border-radius: 16px;
  background: linear-gradient(
    90deg,
    var(--gala-card-border) 25%,
    var(--gala-papel) 50%,
    var(--gala-card-border) 75%
  );
  background-size: 200% 100%;
  animation: shimmer 1.4s infinite;
}

@keyframes shimmer {
  0% {
    background-position: 200% 0;
  }
  100% {
    background-position: -200% 0;
  }
}

@media (prefers-reduced-motion: reduce) {
  .home-skeleton {
    animation: none;
    background: var(--gala-card-border);
  }
}

.home-state {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 10px;
  padding: 40px 32px;
  color: var(--gala-muted);
  text-align: center;

  .ms {
    font-size: 48px !important;
  }
}

.home-state__label {
  font-family: var(--gala-font-title);
  font-size: 1.125rem;
  font-weight: 700;
  color: var(--gala-tinta);
  margin: 0;
}

.home-state__hint {
  font-size: 0.9375rem;
  color: var(--gala-muted);
  margin: 0;
  line-height: 1.5;
}

.home-state__btn {
  margin-top: 8px;
  max-width: 220px;
}

// ── 6d: On-this-day nostalgia card ─────────────────────────────────────────
.on-this-day {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 4px 16px 12px;
}

.otd-card {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 14px;
  background: linear-gradient(
    135deg,
    rgba(242, 178, 27, 0.14) 0%,
    rgba(200, 64, 47, 0.08) 100%
  );
  border: 1px solid rgba(200, 64, 47, 0.2);
  border-radius: 14px;
  color: var(--gala-tinta);
  text-decoration: none;
  min-height: 72px;

  &:focus-visible {
    outline: 2px solid var(--gala-dagat);
    outline-offset: 2px;
  }

  &__icon {
    color: var(--gala-jeep);
    font-size: 28px !important;
    flex-shrink: 0;
  }

  &__text {
    flex: 1;
    display: flex;
    flex-direction: column;
    min-width: 0;
  }
  &__eyebrow {
    font-size: 0.6875rem;
    font-weight: 700;
    color: var(--gala-jeep);
    text-transform: uppercase;
    letter-spacing: 0.05em;
  }
  &__name {
    font-family: var(--gala-font-title);
    font-size: 1rem;
    font-weight: 700;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  &__sub {
    font-size: 0.8125rem;
    color: var(--gala-muted);
  }
  &__chev {
    color: var(--gala-muted);
    flex-shrink: 0;
  }
}
</style>
