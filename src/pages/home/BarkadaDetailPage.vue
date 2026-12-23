<template>
  <q-page class="bkd-page">
    <!-- Header -->
    <header class="bkd-header">
      <router-link
        to="/barkada"
        class="bkd-back"
        :aria-label="t('common.close')"
      >
        <span class="ms ms--sm" aria-hidden="true">arrow_back</span>
      </router-link>
      <h1 class="bkd-header__title">{{ barkada?.name ?? '…' }}</h1>
    </header>

    <!-- Loading -->
    <div v-if="loading" class="bkd-state">
      <div v-for="i in 3" :key="i" class="bkd-skeleton" />
    </div>

    <!-- Error / not found -->
    <div v-else-if="!barkada" class="bkd-state bkd-state--center" role="alert">
      <span class="ms ms--lg" aria-hidden="true">error_outline</span>
      <p>{{ t('barkada.notFound') }}</p>
      <router-link to="/barkada" class="gala-btn gala-btn--outline">
        {{ t('common.close') }}
      </router-link>
    </div>

    <template v-else>
      <!-- 6d: Yearly rollup — summary of this barkada's activity this year -->
      <section
        v-if="rollup && rollup.trip_count > 0"
        class="bkd-rollup"
        :aria-label="t('barkada.rollup.aria')"
      >
        <span class="bkd-rollup__eyebrow">
          {{
            t('barkada.rollup.title', { name: barkada.name, year: rollup.year })
          }}
        </span>
        <div class="bkd-rollup__grid">
          <div class="bkd-rollup__stat">
            <span class="bkd-rollup__num">{{ rollup.trip_count }}</span>
            <span class="bkd-rollup__label">{{
              t('barkada.rollup.trips', { n: rollup.trip_count })
            }}</span>
          </div>
          <div class="bkd-rollup__stat">
            <span class="bkd-rollup__num">{{ rollup.days_away }}</span>
            <span class="bkd-rollup__label">{{
              t('barkada.rollup.daysAway')
            }}</span>
          </div>
          <div class="bkd-rollup__stat">
            <span class="bkd-rollup__num bkd-rollup__num--money">{{
              formatPHP(rollup.total_centavos)
            }}</span>
            <span class="bkd-rollup__label">{{
              t('barkada.rollup.totalSpent')
            }}</span>
          </div>
        </div>
        <router-link
          v-if="rollup.biggest_trip"
          :to="`/trip/${rollup.biggest_trip.id}/recap`"
          class="bkd-rollup__biggest"
        >
          <span class="ms ms--sm" aria-hidden="true">star</span>
          {{
            t('barkada.rollup.biggest', {
              name: rollup.biggest_trip.name,
              amount: formatPHP(rollup.biggest_trip.total_centavos)
            })
          }}
        </router-link>
      </section>

      <!-- 6d: Awards — barkada-wide bests across past trips -->
      <section
        v-if="
          awards &&
          pastTripIds.length > 0 &&
          (awards.biggest_planner || awards.umaabsent || awards.alalay)
        "
        class="bkd-awards"
        :aria-label="t('barkada.awards.title')"
      >
        <h2 class="bkd-section-heading">{{ t('barkada.awards.title') }}</h2>
        <ul role="list" class="bkd-award-list">
          <li v-if="awards.biggest_planner" class="bkd-award">
            <span class="ms bkd-award__icon" aria-hidden="true"
              >event_note</span
            >
            <div class="bkd-award__text">
              <span class="bkd-award__title">{{
                t('barkada.awards.planner')
              }}</span>
              <span class="bkd-award__detail">
                {{ awards.biggest_planner.display_name }} ·
                {{
                  t('barkada.awards.slotsN', {
                    n: awards.biggest_planner.slot_count
                  })
                }}
              </span>
            </div>
          </li>
          <li v-if="awards.umaabsent" class="bkd-award">
            <span
              class="ms bkd-award__icon bkd-award__icon--warn"
              aria-hidden="true"
              >schedule</span
            >
            <div class="bkd-award__text">
              <span class="bkd-award__title">{{
                t('barkada.awards.umaabsent')
              }}</span>
              <span class="bkd-award__detail">
                {{ awards.umaabsent.display_name }} ·
                {{
                  t('barkada.awards.checkinRate', {
                    pct: Math.round(awards.umaabsent.checkin_rate * 100)
                  })
                }}
              </span>
            </div>
          </li>
          <li v-if="awards.alalay" class="bkd-award">
            <span
              class="ms bkd-award__icon bkd-award__icon--ok"
              aria-hidden="true"
              >volunteer_activism</span
            >
            <div class="bkd-award__text">
              <span class="bkd-award__title">{{
                t('barkada.awards.alalay')
              }}</span>
              <span class="bkd-award__detail">
                {{ awards.alalay.display_name }} ·
                {{
                  t('barkada.awards.abonosN', { n: awards.alalay.abono_count })
                }}
              </span>
            </div>
          </li>
        </ul>
      </section>

      <!-- Members section -->
      <section
        class="bkd-section"
        :aria-label="t('barkada.members', { n: barkada.member_count })"
      >
        <div class="bkd-section-head">
          <h2 class="bkd-section-heading">{{ t('barkada.membersTitle') }}</h2>
          <span class="bkd-count">{{ barkada.member_count }}</span>
        </div>

        <ul class="bkd-member-list" role="list">
          <li
            v-for="m in barkada.members"
            :key="m.profile_id"
            class="bkd-member-row"
          >
            <MemberAvatar :name="m.display_name" size="sm" aria-hidden="true" />
            <span class="bkd-member-name">
              {{
                m.profile_id === currentUserId
                  ? `${m.display_name} (${t('expense.you')})`
                  : m.display_name
              }}
            </span>
            <button
              v-if="m.profile_id === currentUserId"
              type="button"
              class="bkd-leave-btn"
              :disabled="removing === m.profile_id"
              @click="doLeave"
            >
              {{
                removing === m.profile_id
                  ? t('pera.addExpense.saving')
                  : t('barkada.leave')
              }}
            </button>
            <!-- Creator-only kick (RLS: barkada_members_delete allows creator to remove others) -->
            <button
              v-else-if="isCreator"
              type="button"
              class="bkd-kick-btn"
              :disabled="removing === m.profile_id"
              :aria-label="t('barkada.kickAria', { name: m.display_name })"
              @click="doKick(m.profile_id, m.display_name)"
            >
              <span class="ms ms--sm" aria-hidden="true">person_remove</span>
            </button>
          </li>
        </ul>
        <p v-if="removeError" class="bkd-error" role="alert">{{
          removeError
        }}</p>

        <!-- Undo bar (10s) after a kick, per CLAUDE.md UX rule -->
        <transition name="bkd-undo">
          <div v-if="undoKick" class="bkd-undo" role="status">
            <span>{{ t('barkada.kickedN', { name: undoKick.name }) }}</span>
            <button type="button" class="bkd-undo__btn" @click="doUndoKick">
              {{ t('pera.undo') }}
            </button>
          </div>
        </transition>
      </section>

      <!-- Past trips section -->
      <section class="bkd-section" :aria-label="t('barkada.pastTrips')">
        <h2 class="bkd-section-heading">{{ t('barkada.pastTrips') }}</h2>

        <p v-if="pastTrips.length === 0" class="bkd-empty-row">
          {{ t('barkada.noPastTrips') }}
        </p>

        <ul v-else class="bkd-trip-list" role="list">
          <li v-for="trip in pastTrips" :key="trip.id" class="bkd-trip-row">
            <router-link :to="`/trip/${trip.id}/byahe`" class="bkd-trip-link">
              <div class="bkd-trip-body">
                <p class="bkd-trip-name">{{ trip.name }}</p>
                <p class="bkd-trip-meta">
                  {{ trip.destination ?? t('barkada.noDestination') }} ·
                  {{ t(`trip.stage.${trip.stage}`) }}
                </p>
              </div>
              <span class="ms ms--sm bkd-trip-chev" aria-hidden="true"
                >chevron_right</span
              >
            </router-link>
          </li>
        </ul>
      </section>
    </template>
  </q-page>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { useBarkadas } from '@/composables/useBarkadas'
import {
  useCrossTripMemory,
  type YearlyRollup,
  type TripAwards
} from '@/composables/useCrossTripMemory'
import { useAuthStore } from '@/stores/auth'
import MemberAvatar from '@/components/MemberAvatar.vue'
import { formatPHP } from '@/composables/useCurrency'

const { t } = useI18n()
const route = useRoute()
const router = useRouter()
const authStore = useAuthStore()

const barkadaId = route.params['id'] as string
const currentUserId = computed(() => authStore.user?.id ?? '')

const {
  barkadas,
  pastTrips,
  listBarkadas,
  removeMember,
  addMember,
  listPastTrips
} = useBarkadas()

const loading = ref(true)
const removing = ref<string | null>(null)
const removeError = ref('')

interface UndoKick {
  profileId: string
  name: string
}
const undoKick = ref<UndoKick | null>(null)
let undoKickTimer: ReturnType<typeof setTimeout> | null = null

const barkada = computed(
  () => barkadas.value.find(b => b.id === barkadaId) ?? null
)
const isCreator = computed(
  () => barkada.value?.created_by === currentUserId.value
)

// ── 6d: Cross-trip memory ────────────────────────────────────────────────
// Yearly rollup computed over expenses + itinerary; awards reduced from
// slot/checkin/abono counts across the barkada's past trips.
const { yearlyRollup, tripAwards } = useCrossTripMemory()
const rollup = ref<YearlyRollup | null>(null)
const awards = ref<TripAwards | null>(null)
const pastTripIds = computed(() => pastTrips.value.map(t2 => t2.id))

onMounted(async () => {
  await Promise.all([listBarkadas(), listPastTrips(barkadaId)])
  loading.value = false
  // Fire memory queries after the page is interactive so the first paint
  // doesn't wait on them.
  void (async () => {
    rollup.value = await yearlyRollup(barkadaId, new Date().getFullYear())
    if (pastTripIds.value.length > 0) {
      awards.value = await tripAwards(pastTripIds.value)
    }
  })()
})

async function doLeave() {
  if (!authStore.user) return
  if (!window.confirm(t('barkada.leaveConfirm'))) return
  removing.value = authStore.user.id
  removeError.value = ''
  const ok = await removeMember(barkadaId, authStore.user.id)
  removing.value = null
  if (!ok) {
    removeError.value = t('barkada.leaveError')
    return
  }
  await router.push('/barkada')
}

// ── Creator kick (10s undo, soft via re-add) ─────────────────────────────
async function doKick(profileId: string, name: string) {
  if (!window.confirm(t('barkada.kickConfirm', { name }))) return
  removing.value = profileId
  removeError.value = ''
  const ok = await removeMember(barkadaId, profileId)
  removing.value = null
  if (!ok) {
    removeError.value = t('barkada.kickError')
    return
  }

  // 10s undo bar: if user taps undo, re-add via addMember.
  if (undoKickTimer) clearTimeout(undoKickTimer)
  undoKick.value = { profileId, name }
  undoKickTimer = setTimeout(() => {
    undoKick.value = null
  }, 10_000)
}

async function doUndoKick() {
  if (!undoKick.value) return
  const { profileId } = undoKick.value
  if (undoKickTimer) clearTimeout(undoKickTimer)
  undoKick.value = null
  const ok = await addMember(barkadaId, profileId)
  if (!ok) removeError.value = t('barkada.undoError')
}
</script>

<style scoped lang="scss">
.bkd-page {
  padding: 16px 16px calc(80px + env(safe-area-inset-bottom, 0px));
  background: var(--gala-papel);
  min-height: 100%;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

// ── Header ─────────────────────────────────────────────────────────────
.bkd-header {
  display: flex;
  align-items: center;
  gap: 8px;
}

.bkd-back {
  width: 44px;
  height: 44px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: none;
  border: none;
  color: var(--gala-tinta);
  text-decoration: none;
  border-radius: 50%;
  flex-shrink: 0;
  -webkit-tap-highlight-color: transparent;

  &:focus-visible {
    outline: 2px solid var(--gala-dagat);
    outline-offset: 2px;
  }
}

.bkd-header__title {
  flex: 1;
  font-family: var(--gala-font-title);
  font-size: 1.5rem;
  font-weight: 800;
  letter-spacing: -0.03em;
  color: var(--gala-tinta);
  margin: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

// ── Sections ─────────────────────────────────────────────────────────
.bkd-section {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.bkd-section-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
}

.bkd-section-heading {
  font-family: var(--gala-font-ui);
  font-size: 0.75rem;
  font-weight: 700;
  color: var(--gala-muted);
  text-transform: uppercase;
  letter-spacing: 0.05em;
  margin: 0;
}

.bkd-count {
  font-family: var(--gala-font-money);
  font-size: 0.8125rem;
  color: var(--gala-muted);
}

// ── Members ───────────────────────────────────────────────────────────
.bkd-member-list,
.bkd-trip-list {
  list-style: none;
  margin: 0;
  padding: 0;
  background: #fff;
  border: 1px solid var(--gala-card-border);
  border-radius: 14px;
  overflow: hidden;
}

.bkd-member-row {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 14px;
  min-height: 52px;
  border-bottom: 1px solid var(--gala-card-border);

  &:last-child {
    border-bottom: none;
  }
}

.bkd-member-name {
  flex: 1;
  font-family: var(--gala-font-ui);
  font-size: 0.9375rem;
  color: var(--gala-tinta);
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.bkd-leave-btn {
  font-family: var(--gala-font-ui);
  font-size: 0.75rem;
  font-weight: 700;
  color: var(--gala-danger-text);
  background: none;
  border: 1px solid rgba(200, 64, 47, 0.3);
  border-radius: 99px;
  padding: 0 14px;
  min-height: 44px;
  cursor: pointer;
  flex-shrink: 0;
  -webkit-tap-highlight-color: transparent;

  &:disabled {
    opacity: 0.4;
    cursor: not-allowed;
  }
  &:focus-visible {
    outline: 2px solid var(--gala-dagat);
    outline-offset: 2px;
  }
}

.bkd-kick-btn {
  width: 44px;
  height: 44px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: none;
  border: none;
  color: var(--gala-danger-text);
  opacity: 0.7;
  cursor: pointer;
  flex-shrink: 0;
  border-radius: 50%;
  -webkit-tap-highlight-color: transparent;

  &:disabled {
    opacity: 0.3;
    cursor: not-allowed;
  }
  &:focus-visible {
    outline: 2px solid var(--gala-dagat);
    outline-offset: 2px;
  }
}

// ── Undo bar ─────────────────────────────────────────────────────────────
.bkd-undo {
  margin-top: 8px;
  padding: 10px 14px;
  background: var(--gala-tinta);
  color: var(--gala-papel);
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  font-family: var(--gala-font-ui);
  font-size: 0.8125rem;
  font-weight: 600;

  &__btn {
    font-family: var(--gala-font-ui);
    font-size: 0.8125rem;
    font-weight: 700;
    color: var(--gala-araw);
    background: none;
    border: none;
    cursor: pointer;
    min-height: 32px;
    padding: 0 8px;
    -webkit-tap-highlight-color: transparent;

    &:focus-visible {
      outline: 2px solid var(--gala-araw);
      outline-offset: 2px;
      border-radius: 4px;
    }
  }
}

.bkd-undo-enter-active,
.bkd-undo-leave-active {
  transition:
    opacity 0.2s ease,
    transform 0.2s ease;
}
.bkd-undo-enter-from,
.bkd-undo-leave-to {
  opacity: 0;
  transform: translateY(-4px);
}

@media (prefers-reduced-motion: reduce) {
  .bkd-undo-enter-active,
  .bkd-undo-leave-active {
    transition: opacity 0.2s ease;
  }
  .bkd-undo-enter-from,
  .bkd-undo-leave-to {
    transform: none;
  }
}

.bkd-error {
  font-size: 0.8125rem;
  color: var(--gala-danger-text);
  background: rgba(200, 64, 47, 0.08);
  border-radius: 8px;
  padding: 8px 12px;
  margin: 0;
}

// ── Past trips ─────────────────────────────────────────────────────
.bkd-empty-row {
  font-size: 0.875rem;
  color: var(--gala-muted);
  margin: 0;
  padding: 10px 14px;
  background: #fff;
  border: 1px solid var(--gala-card-border);
  border-radius: 14px;
}

.bkd-trip-row {
  border-bottom: 1px solid var(--gala-card-border);
  &:last-child {
    border-bottom: none;
  }
}

.bkd-trip-link {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 14px;
  min-height: 60px;
  text-decoration: none;
  color: inherit;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;

  &:focus-visible {
    outline: 2px solid var(--gala-dagat);
    outline-offset: -2px;
  }
}

.bkd-trip-body {
  flex: 1;
  min-width: 0;
}

.bkd-trip-name {
  font-family: var(--gala-font-ui);
  font-size: 0.9375rem;
  font-weight: 700;
  color: var(--gala-tinta);
  margin: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.bkd-trip-meta {
  font-size: 0.75rem;
  color: var(--gala-muted);
  margin: 2px 0 0;
}

.bkd-trip-chev {
  color: var(--gala-muted);
  flex-shrink: 0;
}

// ── Skeletons / states ─────────────────────────────────────────────
.bkd-state {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.bkd-state--center {
  align-items: center;
  justify-content: center;
  text-align: center;
  color: var(--gala-muted);
  padding: 32px 16px;

  .ms {
    font-size: 48px !important;
    opacity: 0.5;
  }
  p {
    font-size: 0.875rem;
    margin: 0;
  }
}

.bkd-skeleton {
  height: 60px;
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
  0% {
    background-position: 200% 0;
  }
  100% {
    background-position: -200% 0;
  }
}
@media (prefers-reduced-motion: reduce) {
  .bkd-skeleton {
    animation: none;
    background: var(--gala-card-border);
  }
}

// ── 6d: Yearly rollup card ─────────────────────────────────────────────────
.bkd-rollup {
  background: linear-gradient(
    135deg,
    var(--gala-araw) 0%,
    var(--gala-jeep) 100%
  );
  border-radius: 14px;
  padding: 16px;
  margin: 0 20px 16px;
  color: #fff;

  &__eyebrow {
    display: block;
    font-family: var(--gala-font-ui);
    font-size: 0.75rem;
    font-weight: 700;
    letter-spacing: 0.04em;
    opacity: 0.9;
    margin-bottom: 10px;
  }

  &__grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 10px;
  }

  &__stat {
    display: flex;
    flex-direction: column;
    gap: 2px;
    min-width: 0;
  }

  &__num {
    font-family: var(--gala-font-money);
    font-size: 1.5rem;
    font-weight: 700;
    line-height: 1.1;

    &--money {
      font-size: 1.125rem;
    }
  }

  &__label {
    font-size: 0.6875rem;
    opacity: 0.85;
    text-transform: uppercase;
    letter-spacing: 0.04em;
  }

  &__biggest {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    margin-top: 12px;
    padding: 8px 12px;
    background: rgba(255, 255, 255, 0.18);
    border-radius: 99px;
    font-size: 0.8125rem;
    font-weight: 600;
    color: #fff;
    text-decoration: none;
    min-height: 44px;

    &:focus-visible {
      outline: 2px solid #fff;
      outline-offset: 2px;
    }
  }
}

// ── 6d: Awards list ────────────────────────────────────────────────────────
.bkd-awards {
  padding: 0 20px;
  margin-bottom: 16px;
}

.bkd-award-list {
  list-style: none;
  margin: 10px 0 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.bkd-award {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 12px;
  background: #fff;
  border: 1px solid var(--gala-card-border);
  border-radius: 10px;
  min-height: 56px;

  &__icon {
    color: var(--gala-dagat);
    font-size: 22px !important;
    flex-shrink: 0;

    &--warn {
      color: var(--gala-jeep);
    }
    &--ok {
      color: var(--gala-dahon-text);
    }
  }

  &__text {
    flex: 1;
    display: flex;
    flex-direction: column;
    min-width: 0;
  }
  &__title {
    font-size: 0.75rem;
    font-weight: 700;
    color: var(--gala-muted);
    text-transform: uppercase;
    letter-spacing: 0.04em;
  }
  &__detail {
    font-size: 0.9375rem;
    font-weight: 600;
    color: var(--gala-tinta);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
}
</style>
