<template>
  <q-page class="home-page">
    <!-- Top row: Gala! wordmark + user avatar -->
    <header class="home-top">
      <h1 class="home-top__wordmark"
        >Gala<span class="home-top__bang">!</span></h1
      >
      <router-link
        v-if="authStore.user"
        to="/ako"
        class="home-top__avatar"
        :aria-label="t('nav.ako')"
      >
        <MemberAvatar
          :name="authStore.profile?.display_name ?? 'You'"
          size="sm"
        />
      </router-link>
    </header>

    <!-- 6d: "On this day" nostalgia card -->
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
    <div v-if="loading" class="home-skeletons">
      <div v-for="i in 3" :key="i" class="home-skeleton" />
    </div>

    <!-- Error state -->
    <div v-else-if="error" class="home-pad home-pad--spaced">
      <GEmptyState icon="error_outline" :title="t('common.error')" :body="error">
        <GButton variant="outline" @click="refreshAll">
          {{ t('common.tryAgain') }}
        </GButton>
      </GEmptyState>
    </div>

    <!-- Empty state (no trips) -->
    <div v-else-if="trips.length === 0" class="home-pad home-pad--spaced">
      <GEmptyState
        icon="luggage"
        :title="t('home.noTrips')"
        :body="t('home.noTripsHint')"
      >
        <GButton variant="dark" icon-left="add" @click="openCreate">
          {{ t('home.createTrip') }}
        </GButton>
      </GEmptyState>
    </div>

    <!-- Trips + Barkadas -->
    <template v-else>
      <GSectionLabel :label="t('home.sectionTrips')" />

      <!-- Featured trip: first trip that still needs action
           (not recap / archived). The design uses this to pull the eye. -->
      <div v-if="featuredTrip" class="home-pad">
        <FeaturedTripCard
          :to="`/trip/${featuredTrip.id}/byahe`"
          :title="(featuredTrip.destination || featuredTrip.name).toUpperCase()"
          :meta="featuredTripMeta"
          :stage-label="t(`trip.stage.${featuredTrip.stage}`)"
        />
      </div>

      <!-- Remaining trips in a plain list card. -->
      <div v-if="otherTrips.length > 0" class="home-pad home-pad--spaced">
        <GListCard>
          <GRow
            v-for="trip in otherTrips"
            :key="trip.id"
            :to="`/trip/${trip.id}/byahe`"
            :title="trip.name"
            :subtitle="tripSubtitle(trip)"
            chevron
          >
            <template #avatar>
              <span
                class="home-trip__badge"
                :class="`home-trip__badge--${trip.stage}`"
                aria-hidden="true"
              >
                {{ (trip.name[0] ?? '?').toUpperCase() }}
              </span>
            </template>
          </GRow>
        </GListCard>
      </div>

      <!-- Barkadas (if the user belongs to any) -->
      <template v-if="barkadas.length > 0">
        <GSectionLabel :label="t('home.sectionBarkadas')" />
        <div class="home-pad">
          <GListCard>
            <GRow
              v-for="brk in barkadas"
              :key="brk.id"
              :to="`/barkada/${brk.id}`"
              :title="brk.name"
              :subtitle="t('home.barkadaMembersN', { n: brk.members.length })"
              chevron
            >
              <template #avatar>
                <span class="home-brk__badge" aria-hidden="true">
                  {{ (brk.name[0] ?? '?').toUpperCase() }}
                </span>
              </template>
            </GRow>
          </GListCard>
        </div>
      </template>

      <div class="home-footer" aria-hidden="true" />
    </template>
  </q-page>
</template>

<script setup lang="ts">
import { computed, inject, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useAuthStore } from '@/stores/auth'
import { useTrips, type Trip } from '@/composables/useTrips'
import {
  useCrossTripMemory,
  type OnThisDayCard
} from '@/composables/useCrossTripMemory'
import { useBarkadas } from '@/composables/useBarkadas'
import MemberAvatar from '@/components/MemberAvatar.vue'
import GSectionLabel from '@/components/g/GSectionLabel.vue'
import GListCard from '@/components/g/GListCard.vue'
import GRow from '@/components/g/GRow.vue'
import GEmptyState from '@/components/g/GEmptyState.vue'
import GButton from '@/components/g/GButton.vue'
import FeaturedTripCard from '@/components/home/FeaturedTripCard.vue'

const { t } = useI18n()
const authStore = useAuthStore()
const { trips, loading, error, listTrips } = useTrips()
const { barkadas, listBarkadas } = useBarkadas()
const openCreate = inject<() => void>('openCreateTrip', () => {})

// 6d: "On this day" nostalgia card. Same behaviour as before.
const { onThisDay } = useCrossTripMemory()
const onThisDayCards = ref<OnThisDayCard[]>([])

function anniversaryLabel(card: OnThisDayCard): string {
  const m = /(\d+)\s+year/.exec(card.anniversary_label)
  const years = m ? Number(m[1]) : 1
  return years === 1
    ? t('home.onThisDay.oneYear')
    : t('home.onThisDay.nYears', { n: years })
}

// Featured trip: first still-active trip (not recap or archived). Visually
// pulled out of the list the way design/screens/1a.png does.
const featuredTrip = computed<Trip | null>(() => {
  return trips.value.find(tr => !['recap', 'archived'].includes(tr.stage)) ?? null
})
const otherTrips = computed<Trip[]>(() =>
  featuredTrip.value
    ? trips.value.filter(t2 => t2.id !== featuredTrip.value!.id)
    : trips.value
)

const featuredTripMeta = computed<string>(() => {
  const f = featuredTrip.value
  if (!f) return ''
  const bits: string[] = []
  // Date range and "N days to go" need itinerary data we don't fetch here —
  // skip them. Member count is in trip_members, use it as the primary cue.
  const count = f.trip_members.length
  if (count > 0) bits.push(t('home.membersN', { n: count }))
  return bits.join(' · ')
})

function tripSubtitle(trip: Trip): string {
  const parts: string[] = []
  if (trip.destination) parts.push(trip.destination)
  parts.push(t(`trip.stage.${trip.stage}`))
  return parts.join(' · ')
}

async function refreshAll() {
  await Promise.all([listTrips(), listBarkadas()])
}

watch(
  () => authStore.user,
  async user => {
    if (!user) return
    void refreshAll()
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
  background: var(--gala-papel);
  color: var(--gala-tinta);
}

// ── Top row ───────────────────────────────────────────────────────────────
.home-top {
  padding: 14px 20px 0;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.home-top__wordmark {
  margin: 0;
  font-family: var(--gala-font-title);
  font-size: 1.75rem; // 28px per design 1a
  font-weight: 800;
  letter-spacing: -0.03em;
  line-height: 1;
  color: var(--gala-tinta);
}

.home-top__bang { color: var(--gala-jeep); }

.home-top__avatar {
  display: inline-flex;
  width: 44px;
  height: 44px;
  align-items: center;
  justify-content: center;
  border-radius: 50%;

  &:focus-visible {
    outline: 2px solid var(--gala-dagat);
    outline-offset: 2px;
  }
}

// ── Padded rows ───────────────────────────────────────────────────────────
.home-pad { margin: 0 20px; }
.home-pad--spaced { margin-top: 10px; }

// ── Trip row avatar badge (uses stage colour from the token palette) ─────
.home-trip__badge {
  width: 32px;
  height: 32px;
  border-radius: 10px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: var(--gala-papel);
  font-family: var(--gala-font-ui);
  font-weight: 700;
  font-size: 0.9375rem;
  background: var(--gala-muted);

  &--decide  { background: var(--gala-muted); }
  &--plan    { background: var(--gala-dagat); }
  &--collect { background: var(--gala-araw); color: var(--gala-tinta); }
  &--go      { background: var(--gala-dahon); }
  &--settle  { background: var(--gala-jeep); }
  &--recap   { background: var(--gala-dahon-text); }
}

.home-brk__badge {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: var(--gala-canvas);
  color: var(--gala-tinta);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-family: var(--gala-font-ui);
  font-weight: 700;
  font-size: 0.9375rem;
}

// ── Skeleton list while loading ───────────────────────────────────────────
.home-skeletons {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 12px 20px;
  margin: 0;
}
.home-skeleton {
  height: 90px;
  border-radius: 14px;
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
  0% { background-position: 200% 0; }
  100% { background-position: -200% 0; }
}
@media (prefers-reduced-motion: reduce) {
  .home-skeleton { animation: none; background: var(--gala-card-border); }
}

.home-footer { height: 80px; }

// ── 6d: On-this-day nostalgia card (kept from previous version) ──────────
.on-this-day {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 4px 20px 8px;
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
  &__sub { font-size: 0.8125rem; color: var(--gala-muted); }
  &__chev {
    color: var(--gala-muted);
    flex-shrink: 0;
  }
}

// ── Desktop (unchanged responsive floor from Phase 8c) ────────────────────
@media (min-width: 1024px) {
  .home-pad { max-width: 720px; margin: 0 auto; }
}
</style>
