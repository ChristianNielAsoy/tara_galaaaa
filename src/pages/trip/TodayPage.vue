<template>
  <q-page class="today-page">
    <!-- Shared header (back · bell · ⋯). Per spec, the "Day N of M" line
         + eyebrow sit below the header row, not inside it. -->
    <TripHeader
      :name="trip?.name ?? t('common.formerMember')"
      back-to="/"
      @open-notifications="goToInbox"
      @open-menu="goToTripMenu"
    />

    <div class="today-eyebrow-row">
      <span class="today-header__eyebrow"
        >{{ t('today.title') }} · {{ formatToday() }}</span
      >
      <h1 class="today-header__name" tabindex="-1">{{ trip?.name ?? '…' }}</h1>
    </div>

    <!-- Your ride (5e) — shown when the current user is a passenger -->
    <router-link
      v-if="myRide"
      :to="`/trip/${tripId}/byahe`"
      class="today-ride"
      :aria-label="t('today.ride.aria')"
    >
      <span class="ms today-ride__icon" aria-hidden="true">directions_car</span>
      <div class="today-ride__text">
        <span class="today-ride__label">{{ t('today.ride.title') }}</span>
        <span class="today-ride__detail">
          {{ myRide.label
          }}<template v-if="myRide.departure_time"
            >,
            {{
              t('today.ride.leaves', {
                time: formatRideTime(myRide.departure_time)
              })
            }}</template
          >
        </span>
      </div>
      <span class="ms today-ride__chev" aria-hidden="true">chevron_right</span>
    </router-link>

    <!-- Loading -->
    <div v-if="loading" class="today-state">
      <div v-for="i in 3" :key="i" class="today-skeleton" />
    </div>

    <!-- Error -->
    <div
      v-else-if="loadError"
      class="today-state today-state--center"
      role="alert"
    >
      <span class="ms ms--lg" aria-hidden="true">error_outline</span>
      <p>{{ loadError }}</p>
      <button type="button" class="gala-btn gala-btn--outline" @click="loadAll">
        {{ t('common.tryAgain') }}
      </button>
    </div>

    <!-- Empty — no plan yet -->
    <div
      v-else-if="allSlots.length === 0"
      class="today-state today-state--center"
    >
      <span class="ms ms--lg" aria-hidden="true">event_busy</span>
      <p class="today-state__title">{{ t('today.empty.title') }}</p>
      <p class="today-state__hint">{{ t('today.empty.hint') }}</p>
      <router-link
        :to="`/trip/${tripId}/byahe`"
        class="gala-btn gala-btn--primary"
      >
        {{ t('today.empty.cta') }}
      </router-link>
    </div>

    <!-- Content -->
    <template v-else>
      <!-- One alert at a time (CLAUDE.md 5ad) -->
      <section
        v-if="topAlertRow"
        class="today-alert"
        :class="`today-alert--${topAlertRow.kind}`"
        role="alert"
      >
        <span class="ms ms--sm" aria-hidden="true">{{
          alertIcon(topAlertRow.kind)
        }}</span>
        <div class="today-alert__body">
          <p class="today-alert__text">{{ topAlertRow.body }}</p>
          <p v-if="alertSubtext(topAlertRow)" class="today-alert__sub">{{
            alertSubtext(topAlertRow)
          }}</p>
        </div>
        <button
          type="button"
          class="today-alert__dismiss"
          :aria-label="t('today.alert.dismiss')"
          @click="doDismissAlert(topAlertRow.id)"
        >
          <span class="ms ms--sm" aria-hidden="true">close</span>
        </button>
      </section>

      <!-- "Your part" card -->
      <section class="today-you">
        <span class="today-you__eyebrow">{{ t('today.yourPart') }}</span>

        <!-- If actively checked-in to a slot -->
        <template v-if="currentSlot">
          <p class="today-you__title">{{
            currentSlot.title ?? t('today.unnamedPlace')
          }}</p>
          <p v-if="currentSlotPeers.length > 0" class="today-you__sub">
            {{ t('today.withN', { n: currentSlotPeers.length }) }}
          </p>
          <button
            type="button"
            class="gala-btn gala-btn--primary today-you__cta"
            :disabled="checkingOut"
            @click="doCheckOut(currentSlot.id)"
          >
            <span class="ms ms--sm" aria-hidden="true">logout</span>
            {{ checkingOut ? t('today.checkingOut') : t('today.checkOut') }}
          </button>
        </template>

        <!-- Otherwise: suggest the next slot -->
        <template v-else-if="nextSlot">
          <p class="today-you__title"
            >{{ t('today.nextSlot') }}:
            {{ nextSlot.title ?? t('today.unnamedPlace') }}</p
          >
          <p class="today-you__sub">
            {{ nextSlotSubtitle }}
          </p>
          <button
            type="button"
            class="gala-btn gala-btn--primary today-you__cta"
            :disabled="checkingIn"
            @click="doCheckIn(nextSlot.id)"
          >
            <span class="ms ms--sm" aria-hidden="true">login</span>
            {{ checkingIn ? t('today.checkingIn') : t('today.checkIn') }}
          </button>
        </template>

        <!-- Fallback: nothing planned today, show settlement call-to-action -->
        <template v-else>
          <p class="today-you__title">{{ t('today.restDay.title') }}</p>
          <p class="today-you__sub">{{ t('today.restDay.hint') }}</p>
        </template>
      </section>

      <!-- Later today -->
      <section v-if="laterTodaySlots.length > 0" class="today-section">
        <h2 class="today-section__heading">{{ t('today.laterToday') }}</h2>
        <ul class="today-slot-list" role="list">
          <li
            v-for="slot in laterTodaySlots"
            :key="slot.id"
            class="today-slot-row"
          >
            <span class="today-slot-time">{{ slot.arrival_time ?? '—' }}</span>
            <div class="today-slot-body">
              <p class="today-slot-title">{{
                slot.title ?? t('today.unnamedPlace')
              }}</p>
              <p v-if="slot.notes" class="today-slot-notes">{{ slot.notes }}</p>
            </div>
          </li>
        </ul>
      </section>

      <!-- Permission-denied hint (location) -->
      <p v-if="permissionDenied" class="today-permission" role="status">
        <span class="ms ms--sm" aria-hidden="true">location_off</span>
        {{ t('today.permissionDenied') }}
      </p>
    </template>
  </q-page>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { useTrips } from '@/composables/useTrips'
import { usePlan } from '@/composables/usePlan'
import { useAlerts, type Alert, type AlertKind } from '@/composables/useAlerts'
import { useCheckins } from '@/composables/useCheckins'
import { useExpenses } from '@/composables/useExpenses'
import { useSettlements } from '@/composables/useSettlements'
import { useRides } from '@/composables/useRides'
import { useAuthStore } from '@/stores/auth'
import TripHeader from '@/components/TripHeader.vue'

const { t } = useI18n()
const route = useRoute()
const router = useRouter()
const tripId = route.params['id'] as string

// Spec: the bell routes to the global Inbox; the ⋯ routes back to the
// trip home so the user can open the shared trip-menu sheet there.
function goToInbox() {
  void router.push('/inbox')
}
function goToTripMenu() {
  void router.push(`/trip/${tripId}/byahe`)
}

const { getTrip } = useTrips()
const { days, tasks, listDays, listTasks } = usePlan()
const {
  listForTrip: listAlerts,
  dismiss: dismissAlert,
  allAlerts
} = useAlerts()
const {
  checkins,
  listForTrip: listCheckins,
  checkIn,
  checkOut,
  currentSlotId,
  peersInSlot
} = useCheckins()
const { expenses, listExpenses } = useExpenses()
const { settlements, loadSettlements } = useSettlements()
const { rides, listRides } = useRides()
const authStore = useAuthStore()

// The user's ride for the day — first ride they're a passenger on.
const myRide = computed(() => {
  const uid = authStore.user?.id
  if (!uid) return null
  return (
    rides.value.find(
      r =>
        r.assignments.some(a => a.profile_id === uid) ||
        r.driver_profile_id === uid
    ) ?? null
  )
})

function formatRideTime(t2: string): string {
  return t2.slice(0, 5)
}

const trip = ref<Awaited<ReturnType<typeof getTrip>>>(null)
const loading = ref(false)
const loadError = ref('')
const checkingIn = ref(false)
const checkingOut = ref(false)
const permissionDenied = ref(false)

const todayIso = new Date().toISOString().split('T')[0]!

// Flatten slots across all days with the day joined so useAlerts can reason
// about actual arrival datetimes and the UI can filter today's slots.
interface SlotWithDay {
  id: string
  day_id: string
  title: string | null
  arrival_time: string | null
  departure_time: string | null
  notes: string | null
  place_id: string | null
  sort: number
  day: { date: string }
}

const allSlots = computed<SlotWithDay[]>(() => {
  const out: SlotWithDay[] = []
  for (const day of days.value) {
    for (const slot of day.slots) {
      out.push({ ...slot, day: { date: day.date } })
    }
  }
  return out
})

const todaySlots = computed<SlotWithDay[]>(() =>
  allSlots.value.filter(s => s.day.date === todayIso)
)

const currentSlot = computed<SlotWithDay | null>(() => {
  if (!currentSlotId.value) return null
  return allSlots.value.find(s => s.id === currentSlotId.value) ?? null
})

const nowMinutes = () => {
  const now = new Date()
  return now.getHours() * 60 + now.getMinutes()
}

function slotStartMinutes(s: SlotWithDay): number {
  if (!s.arrival_time) return 0
  const [h, m] = s.arrival_time.split(':').map(Number)
  return (h ?? 0) * 60 + (m ?? 0)
}

const nextSlot = computed<SlotWithDay | null>(() => {
  const nowMin = nowMinutes()
  const upcoming = todaySlots.value
    .filter(s => s.arrival_time && slotStartMinutes(s) >= nowMin)
    .sort((a, b) => slotStartMinutes(a) - slotStartMinutes(b))
  return upcoming[0] ?? null
})

const laterTodaySlots = computed<SlotWithDay[]>(() => {
  const nowMin = nowMinutes()
  return todaySlots.value
    .filter(s => s.arrival_time && slotStartMinutes(s) > nowMin + 1)
    .sort((a, b) => slotStartMinutes(a) - slotStartMinutes(b))
})

const currentSlotPeers = computed(() => {
  if (!currentSlot.value) return []
  return peersInSlot(currentSlot.value.id)
})

const nextSlotSubtitle = computed(() => {
  if (!nextSlot.value) return ''
  const startMin = slotStartMinutes(nextSlot.value)
  const diff = startMin - nowMinutes()
  if (diff <= 0) return t('today.nowLabel')
  if (diff < 60) return t('today.inMinutes', { n: diff })
  const hrs = Math.floor(diff / 60)
  const mins = diff % 60
  return t('today.inHoursMinutes', { h: hrs, m: mins })
})

// Top alert = highest-priority persisted/derived alert.
const topAlertRow = computed<Alert | null>(() => {
  const alerts = allAlerts({
    slots: allSlots.value,
    tasks: tasks.value,
    settlements: settlements.value
  })
  return alerts[0] ?? null
})

function alertIcon(kind: AlertKind): string {
  switch (kind) {
    case 'slot_starting':
      return 'schedule'
    case 'task_overdue':
      return 'warning'
    case 'you_owe':
      return 'payments'
    case 'pay_details_changed':
      return 'account_balance'
    case 'organizer_note':
      return 'campaign'
    case 'late_expense':
      return 'receipt_long'
    case 'trip_locked':
      return 'lock'
    default:
      return 'info'
  }
}

function alertSubtext(a: Alert): string {
  if (a.source === 'persisted') return formatRelative(a.createdAt)
  return ''
}

function formatRelative(iso: string): string {
  try {
    const diffMs = Date.now() - new Date(iso).getTime()
    const mins = Math.floor(diffMs / 60_000)
    if (mins < 1) return t('bakit.relativeTime.justNow')
    if (mins < 60) return t('bakit.relativeTime.minutesAgo', { n: mins })
    const hrs = Math.floor(mins / 60)
    if (hrs < 24) return t('bakit.relativeTime.hoursAgo', { n: hrs })
    return t('bakit.relativeTime.daysAgo', { n: Math.floor(hrs / 24) })
  } catch {
    return ''
  }
}

function formatToday(): string {
  try {
    return new Date().toLocaleDateString(undefined, {
      weekday: 'long',
      month: 'short',
      day: 'numeric'
    })
  } catch {
    return todayIso
  }
}

// ── Lifecycle ────────────────────────────────────────────────────────────

onMounted(loadAll)

async function loadAll() {
  loading.value = true
  loadError.value = ''
  try {
    const [t2] = await Promise.all([
      getTrip(tripId),
      listDays(tripId),
      listTasks(tripId),
      listAlerts(tripId),
      listCheckins(tripId),
      listExpenses(tripId),
      listRides(tripId)
    ])
    if (!t2) {
      loadError.value = t('today.loadError')
      loading.value = false
      return
    }
    trip.value = t2
    await loadSettlements(tripId, expenses.value)
    loading.value = false
  } catch {
    loading.value = false
    loadError.value = t('today.loadError')
  }
}

// ── Actions ──────────────────────────────────────────────────────────────

async function doCheckIn(slotId: string) {
  checkingIn.value = true
  const ok = await checkIn(slotId)
  checkingIn.value = false
  if (!ok) loadError.value = t('today.checkinError')
}

async function doCheckOut(slotId: string) {
  checkingOut.value = true
  const ok = await checkOut(slotId)
  checkingOut.value = false
  if (!ok) loadError.value = t('today.checkoutError')
}

async function doDismissAlert(id: string) {
  await dismissAlert(id)
}

// Silence unused warning — `checkins` is used indirectly via peersInSlot /
// currentSlotId. Keeping it bound makes reactivity obvious to the reader.
void checkins
</script>

<style scoped lang="scss">
.today-page {
  display: flex;
  flex-direction: column;
  gap: 14px;
  padding: 16px 16px calc(80px + env(safe-area-inset-bottom, 0px));
  min-height: 100%;
  background: var(--gala-papel);
}

// ── Header ─────────────────────────────────────────────────────────────
// TripHeader owns the back-button / bell / ⋯ row. The eyebrow + trip name
// now sit in their own row below the header so the "Day N of M · Sat Apr 3"
// line is never covered by an action button (CLAUDE.md audit rule).
.today-eyebrow-row {
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: 4px 20px 8px;
  min-width: 0;
}

.today-header__eyebrow {
  font-family: var(--gala-font-ui);
  font-size: 0.75rem;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--gala-muted);
}

.today-header__name {
  font-family: var(--gala-font-title);
  font-size: 1.75rem;
  font-weight: 800;
  letter-spacing: -0.03em;
  color: var(--gala-tinta);
  margin: 0;
  line-height: 1.1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

// ── States ───────────────────────────────────────────────────────────
.today-state {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.today-state--center {
  align-items: center;
  justify-content: center;
  text-align: center;
  color: var(--gala-muted);
  padding: 32px 16px;
  flex: 1;

  .ms {
    font-size: 48px !important;
    opacity: 0.5;
  }
  p {
    margin: 0;
    font-size: 0.875rem;
  }
}

.today-state__title {
  font-weight: 700;
  color: var(--gala-tinta);
}
.today-state__hint {
  color: var(--gala-muted);
  margin-bottom: 8px !important;
}

.today-skeleton {
  height: 72px;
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
  .today-skeleton {
    animation: none;
    background: var(--gala-card-border);
  }
}

// ── Top alert ──────────────────────────────────────────────────────
.today-alert {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  padding: 12px 14px;
  border-radius: 14px;
  background: var(--gala-tinta);
  color: var(--gala-papel);
  border: 1.5px solid var(--gala-tinta);

  .ms {
    color: var(--gala-araw);
    flex-shrink: 0;
    margin-top: 2px;
  }

  &__body {
    flex: 1;
    min-width: 0;
  }
  &__text {
    font-family: var(--gala-font-ui);
    font-size: 0.9375rem;
    font-weight: 700;
    margin: 0;
    color: var(--gala-papel);
  }
  &__sub {
    font-size: 0.75rem;
    color: var(--gala-muted);
    margin: 2px 0 0;
  }

  &--you_owe,
  &--trip_locked {
    background: var(--gala-jeep);
    border-color: var(--gala-jeep);
  }
  &--slot_starting {
    background: var(--gala-araw);
    border-color: var(--gala-tinta);
    &,
    .today-alert__text {
      color: var(--gala-tinta);
    }
    .today-alert__sub {
      color: var(--gala-tinta);
      opacity: 0.7;
    }
    .ms {
      color: var(--gala-tinta);
    }
  }

  &__dismiss {
    width: 44px;
    height: 44px;
    display: flex;
    align-items: center;
    justify-content: center;
    background: none;
    border: none;
    color: currentColor;
    cursor: pointer;
    flex-shrink: 0;
    opacity: 0.8;
    border-radius: 50%;
    -webkit-tap-highlight-color: transparent;

    &:focus-visible {
      outline: 2px solid var(--gala-araw);
      outline-offset: 2px;
    }
  }
}

// ── "Your part" card ──────────────────────────────────────────────
.today-you {
  background: #fff;
  border: 1.5px solid var(--gala-tinta);
  border-radius: 16px;
  box-shadow: 3px 3px 0 var(--gala-araw);
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 6px;

  &__eyebrow {
    font-family: var(--gala-font-ui);
    font-size: 0.75rem;
    font-weight: 700;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    color: var(--gala-muted);
  }

  &__title {
    font-family: var(--gala-font-title);
    font-size: 1.25rem;
    font-weight: 800;
    letter-spacing: -0.02em;
    color: var(--gala-tinta);
    margin: 0;
  }

  &__sub {
    font-size: 0.8125rem;
    color: var(--gala-muted);
    margin: 0;
  }

  &__cta {
    align-self: flex-start;
    margin-top: 6px;
    min-height: 44px;
    padding: 0 18px;
    font-size: 0.9375rem;
    display: inline-flex;
    align-items: center;
    gap: 6px;
  }
}

// ── Later today section ──────────────────────────────────────────
.today-section {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.today-section__heading {
  font-family: var(--gala-font-ui);
  font-size: 0.75rem;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--gala-muted);
  margin: 0;
}

.today-slot-list {
  list-style: none;
  margin: 0;
  padding: 0;
  background: #fff;
  border: 1px solid var(--gala-card-border);
  border-radius: 14px;
  overflow: hidden;
}

.today-slot-row {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  padding: 12px 14px;
  min-height: 56px;
  border-bottom: 1px solid var(--gala-card-border);

  &:last-child {
    border-bottom: none;
  }
}

.today-slot-time {
  font-family: var(--gala-font-money);
  font-size: 0.8125rem;
  color: var(--gala-muted);
  min-width: 48px;
  flex-shrink: 0;
  padding-top: 2px;
}

.today-slot-body {
  flex: 1;
  min-width: 0;
}

.today-slot-title {
  font-family: var(--gala-font-ui);
  font-size: 0.9375rem;
  font-weight: 700;
  color: var(--gala-tinta);
  margin: 0;
}

.today-slot-notes {
  font-size: 0.8125rem;
  color: var(--gala-muted);
  margin: 2px 0 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

// ── Permission note ────────────────────────────────────────────
.today-permission {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 0.75rem;
  color: var(--gala-muted);
  background: rgba(107, 100, 88, 0.08);
  border-radius: 8px;
  padding: 8px 12px;
  margin: 0;

  .ms {
    color: inherit;
  }
}

// ── Today "Your ride" card ──────────────────────────────────────────────────
.today-ride {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 12px;
  margin-bottom: 12px;
  border-radius: 12px;
  background: rgba(42, 111, 191, 0.08);
  border: 1px solid rgba(42, 111, 191, 0.25);
  color: var(--gala-tinta);
  text-decoration: none;
  min-height: 56px;

  &:hover {
    background: rgba(42, 111, 191, 0.12);
  }
  &:focus-visible {
    outline: 2px solid var(--gala-dagat);
    outline-offset: 2px;
  }

  &__icon {
    color: var(--gala-dagat);
    font-size: 24px !important;
    flex-shrink: 0;
  }
  &__text {
    flex: 1;
    display: flex;
    flex-direction: column;
    min-width: 0;
  }
  &__label {
    font-size: 0.6875rem;
    font-weight: 700;
    color: var(--gala-dagat);
    text-transform: uppercase;
    letter-spacing: 0.06em;
  }
  &__detail {
    font-size: 0.9375rem;
    font-weight: 600;
    color: var(--gala-tinta);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  &__chev {
    color: var(--gala-muted);
  }
}
</style>
