<template>
  <q-page class="home-page">
    <!-- Header -->
    <header class="home-header">
      <h1 class="home-header__title">Gala<span class="home-header__exclaim">!</span></h1>
    </header>

    <!-- Loading skeletons -->
    <div v-if="loading" class="home-list">
      <div v-for="i in 3" :key="i" class="home-skeleton" />
    </div>

    <!-- Error state -->
    <div v-else-if="error" class="home-state">
      <span class="ms ms--lg" aria-hidden="true">error_outline</span>
      <p class="home-state__text">{{ error }}</p>
      <button class="gala-btn gala-btn--outline home-state__btn" @click="listTrips">
        {{ t('common.tryAgain') }}
      </button>
    </div>

    <!-- Empty state -->
    <div v-else-if="trips.length === 0" class="home-state">
      <span class="ms ms--lg" aria-hidden="true">luggage</span>
      <p class="home-state__label">{{ t('home.noTrips') }}</p>
      <p class="home-state__hint">{{ t('home.noTripsHint') }}</p>
      <button class="gala-btn gala-btn--primary home-state__btn" @click="openCreate">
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
import { inject, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useAuthStore } from '@/stores/auth'
import { useTrips } from '@/composables/useTrips'
import TripCard from '@/components/TripCard.vue'

const { t } = useI18n()
const authStore = useAuthStore()
const { trips, loading, error, listTrips } = useTrips()
const openCreate = inject<() => void>('openCreateTrip', () => {})

// Watch for user so we re-fetch if the anon sign-in completes after mount
watch(
  () => authStore.user,
  (user) => { if (user) void listTrips() },
  { immediate: true },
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

.home-skeleton {
  height: 90px;
  border-radius: 16px;
  background: linear-gradient(90deg, var(--gala-card-border) 25%, var(--gala-papel) 50%, var(--gala-card-border) 75%);
  background-size: 200% 100%;
  animation: shimmer 1.4s infinite;
}

@keyframes shimmer {
  0%   { background-position: 200% 0; }
  100% { background-position: -200% 0; }
}

@media (prefers-reduced-motion: reduce) {
  .home-skeleton { animation: none; background: var(--gala-card-border); }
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

  .ms { font-size: 48px !important; }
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
</style>
