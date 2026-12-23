<template>
  <section class="plan-section" :aria-label="t('rides.title')">
    <div class="rides-header">
      <h2 class="plan-heading">{{ t('rides.title') }}</h2>
      <button
        type="button"
        class="rides-add-btn"
        :aria-label="t('rides.add')"
        @click="openAdd"
      >
        <span class="ms ms--sm" aria-hidden="true">add</span>
        {{ t('rides.add') }}
      </button>
    </div>

    <p v-if="loading && rides.length === 0" class="plan-empty">{{
      t('rides.loading')
    }}</p>
    <p v-else-if="error" class="plan-error" role="alert">{{ error }}</p>
    <p v-else-if="rides.length === 0" class="plan-empty">{{
      t('rides.empty')
    }}</p>

    <ul v-else role="list" class="rides-list">
      <li v-for="ride in rides" :key="ride.id" class="ride-card">
        <div class="ride-card__head">
          <div class="ride-card__text">
            <span class="ride-card__label">
              <span class="ms ms--sm ride-card__icon" aria-hidden="true"
                >directions_car</span
              >
              {{ ride.label }}
            </span>
            <span v-if="ride.departure_time" class="ride-card__time">
              {{ t('rides.leaves', { time: formatTime(ride.departure_time) }) }}
            </span>
          </div>
          <span
            v-if="ride.capacity != null"
            class="ride-card__cap"
            :class="{
              'ride-card__cap--full': ride.assignments.length >= ride.capacity
            }"
          >
            {{
              t('rides.passengers', {
                n: ride.assignments.length,
                cap: ride.capacity
              })
            }}
          </span>
          <span v-else class="ride-card__cap">
            {{ t('rides.nPassengers', { n: ride.assignments.length }) }}
          </span>
          <button
            type="button"
            class="ride-card__remove"
            :aria-label="t('rides.remove', { label: ride.label })"
            @click="confirmDelete(ride.id)"
          >
            <span class="ms ms--sm" aria-hidden="true">delete</span>
          </button>
        </div>

        <!-- Driver badge -->
        <div v-if="ride.driver_profile_id" class="ride-driver">
          <span class="ms ms--sm" aria-hidden="true">badge</span>
          {{ t('rides.driver', { name: driverName(ride) }) }}
        </div>

        <p v-if="ride.notes" class="ride-card__notes">{{ ride.notes }}</p>

        <!-- Passengers -->
        <ul
          v-if="ride.assignments.length > 0"
          role="list"
          class="ride-card__assigns"
        >
          <li
            v-for="a in ride.assignments"
            :key="a.profile_id"
            class="ride-assign"
          >
            <MemberAvatar :name="a.display_name" size="sm" />
            <span class="ride-assign__name">{{
              memberDisplay(a.profile_id, a.display_name)
            }}</span>
            <button
              type="button"
              class="ride-assign__remove"
              :aria-label="t('rides.unassign', { name: a.display_name })"
              @click="doUnassign(ride.id, a.profile_id)"
            >
              <span class="ms ms--sm" aria-hidden="true">close</span>
            </button>
          </li>
        </ul>

        <!-- Add-passenger chips -->
        <div v-if="availableFor(ride).length > 0" class="ride-card__pick">
          <span class="ride-card__pick-label">{{ t('rides.assign') }}</span>
          <div
            class="ride-card__pick-chips"
            role="group"
            :aria-label="t('rides.pickAria')"
          >
            <button
              v-for="m in availableFor(ride)"
              :key="m.profile_id"
              type="button"
              class="ride-chip"
              @click="doAssign(ride.id, m.profile_id)"
            >
              {{ memberDisplay(m.profile_id, m.display_name) }}
            </button>
          </div>
        </div>
      </li>
    </ul>

    <!-- Unassigned pool -->
    <div
      v-if="unassigned.length > 0 && rides.length > 0"
      class="ride-unassigned"
    >
      <span class="ride-unassigned__label">
        {{ t('rides.unassignedN', { n: unassigned.length }) }}
      </span>
      <ul role="list" class="ride-unassigned__list">
        <li v-for="id in unassigned" :key="id" class="ride-unassigned__chip">
          {{ memberDisplay(id, nameFor(id)) }}
        </li>
      </ul>
    </div>

    <!-- Add Ride dialog -->
    <q-dialog v-model="showAdd">
      <div class="plan-sheet" role="dialog" :aria-label="t('rides.add')">
        <div class="plan-sheet__handle" aria-hidden="true" />
        <h2 class="plan-sheet__heading">{{ t('rides.add') }}</h2>

        <label class="plan-label" for="ride-label">{{
          t('rides.labelField')
        }}</label>
        <input
          id="ride-label"
          v-model="form.label"
          type="text"
          class="plan-input"
          :placeholder="t('rides.labelPlaceholder')"
          maxlength="80"
        />

        <label class="plan-label" for="ride-driver">{{
          t('rides.driverField')
        }}</label>
        <select id="ride-driver" v-model="form.driverId" class="plan-select">
          <option value="">{{ t('rides.driverNone') }}</option>
          <option
            v-for="m in members"
            :key="m.profile_id"
            :value="m.profile_id"
          >
            {{ memberDisplay(m.profile_id, m.display_name) }}
          </option>
        </select>

        <label class="plan-label" for="ride-cap">{{
          t('rides.capacity')
        }}</label>
        <input
          id="ride-cap"
          v-model.number="form.capacity"
          type="number"
          class="plan-input"
          min="0"
          step="1"
          inputmode="numeric"
          :placeholder="t('rides.capacityPlaceholder')"
        />

        <label class="plan-label" for="ride-time">{{
          t('rides.departure')
        }}</label>
        <input
          id="ride-time"
          v-model="form.departureTime"
          type="time"
          class="plan-input"
        />

        <label class="plan-label" for="ride-notes">{{
          t('rides.notes')
        }}</label>
        <input
          id="ride-notes"
          v-model="form.notes"
          type="text"
          class="plan-input"
          :placeholder="t('rides.notesPlaceholder')"
          maxlength="120"
        />

        <p v-if="saveError" class="plan-error" role="alert">{{ saveError }}</p>

        <div class="plan-sheet__actions">
          <button
            type="button"
            class="gala-btn gala-btn--primary"
            :disabled="!form.label.trim() || saving"
            @click="doAdd"
          >
            {{ saving ? '…' : t('rides.add') }}
          </button>
          <button
            type="button"
            class="gala-btn gala-btn--ghost"
            @click="showAdd = false"
          >
            {{ t('common.close') }}
          </button>
        </div>
      </div>
    </q-dialog>
  </section>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRides, type TripRide } from '@/composables/useRides'
import MemberAvatar from '@/components/MemberAvatar.vue'
import type { Member } from '@/composables/useMembers'

const props = defineProps<{
  tripId: string
  members: Member[]
  currentUserId: string
}>()

const { t } = useI18n()
const {
  rides,
  loading,
  error,
  listRides,
  addRide,
  deleteRide,
  assignPassenger,
  unassignPassenger,
  unassignedMembers
} = useRides()

const showAdd = ref(false)
const saving = ref(false)
const saveError = ref('')

const form = reactive({
  label: '',
  driverId: '' as string,
  capacity: 0,
  departureTime: '',
  notes: ''
})

function nameFor(id: string): string {
  return props.members.find(m => m.profile_id === id)?.display_name ?? '?'
}

function memberDisplay(id: string, fallback: string): string {
  const name = fallback || nameFor(id)
  return id === props.currentUserId ? `${name} (${t('expense.you')})` : name
}

function driverName(ride: TripRide): string {
  const name =
    ride.driver_name ||
    (ride.driver_profile_id ? nameFor(ride.driver_profile_id) : '')
  return name || t('rides.driverNone')
}

function formatTime(t2: string): string {
  // Stored as HH:MM:SS or HH:MM. Trim to HH:MM for display.
  return t2.slice(0, 5)
}

function availableFor(ride: TripRide): Member[] {
  const in1 = new Set(ride.assignments.map(a => a.profile_id))
  return props.members.filter(m => !in1.has(m.profile_id))
}

const unassigned = computed(() =>
  unassignedMembers(props.members.map(m => m.profile_id))
)

function openAdd() {
  form.label = ''
  form.driverId = ''
  form.capacity = 0
  form.departureTime = ''
  form.notes = ''
  saveError.value = ''
  showAdd.value = true
}

async function doAdd() {
  if (!form.label.trim()) return
  saving.value = true
  saveError.value = ''
  const ride = await addRide(props.tripId, form.label, {
    driverProfileId: form.driverId || null,
    capacity: form.capacity > 0 ? form.capacity : null,
    departureTime: form.departureTime || null,
    notes: form.notes.trim() || null,
    sortOrder: rides.value.length
  })
  saving.value = false
  if (!ride) {
    saveError.value = t('rides.saveError')
    return
  }
  showAdd.value = false
}

async function confirmDelete(id: string) {
  const ride = rides.value.find(r => r.id === id)
  if (!ride) return
  if (!window.confirm(t('rides.removeConfirm', { label: ride.label }))) return
  await deleteRide(id)
}

async function doAssign(rideId: string, profileId: string) {
  await assignPassenger(rideId, profileId)
}

async function doUnassign(rideId: string, profileId: string) {
  await unassignPassenger(rideId, profileId)
}

onMounted(() => {
  void listRides(props.tripId)
})
</script>

<style scoped lang="scss">
.rides-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 8px;
}

.rides-add-btn {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  min-height: 44px;
  padding: 0 12px;
  border-radius: 99px;
  border: 1.5px solid var(--gala-tinta);
  background: var(--gala-tinta);
  color: #fff;
  font-family: var(--gala-font-ui);
  font-size: 0.75rem;
  font-weight: 700;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;

  &:focus-visible {
    outline: 2px solid var(--gala-dagat);
    outline-offset: 2px;
  }
}

.rides-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.ride-card {
  background: #fff;
  border: 1px solid var(--gala-card-border);
  border-radius: 12px;
  padding: 12px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.ride-card__head {
  display: flex;
  align-items: flex-start;
  gap: 8px;
}
.ride-card__text {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}
.ride-card__label {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 0.9375rem;
  font-weight: 600;
  color: var(--gala-tinta);
}
.ride-card__icon {
  color: var(--gala-dagat);
}
.ride-card__time {
  font-size: 0.75rem;
  color: var(--gala-muted);
}
.ride-card__cap {
  font-size: 0.75rem;
  font-weight: 600;
  padding: 2px 8px;
  border-radius: 99px;
  background: var(--gala-canvas);
  color: var(--gala-muted);
  white-space: nowrap;

  &--full {
    background: rgba(200, 64, 47, 0.12);
    color: var(--gala-danger-text);
  }
}
.ride-card__remove {
  width: 44px;
  height: 44px;
  border: none;
  background: none;
  cursor: pointer;
  color: var(--gala-muted);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;

  &:hover {
    color: var(--gala-danger-text);
    background: var(--gala-papel);
  }
  &:focus-visible {
    outline: 2px solid var(--gala-dagat);
    outline-offset: 2px;
  }
}

.ride-driver {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  align-self: flex-start;
  font-size: 0.75rem;
  color: var(--gala-tinta);
  background: rgba(242, 178, 27, 0.18);
  padding: 2px 10px;
  border-radius: 99px;
  font-weight: 600;

  .ms {
    color: var(--gala-tinta);
  }
}

.ride-card__notes {
  font-size: 0.8125rem;
  color: var(--gala-muted);
  margin: 0;
}

.ride-card__assigns {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.ride-assign {
  display: flex;
  align-items: center;
  gap: 8px;
  min-height: 44px;
}
.ride-assign__name {
  flex: 1;
  font-size: 0.875rem;
  color: var(--gala-tinta);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.ride-assign__remove {
  width: 44px;
  height: 44px;
  border: none;
  background: none;
  cursor: pointer;
  color: var(--gala-muted);
  border-radius: 50%;

  &:hover {
    color: var(--gala-danger-text);
    background: var(--gala-papel);
  }
  &:focus-visible {
    outline: 2px solid var(--gala-dagat);
    outline-offset: 2px;
  }
}

.ride-card__pick {
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.ride-card__pick-label {
  font-size: 0.75rem;
  font-weight: 600;
  color: var(--gala-muted);
  text-transform: uppercase;
  letter-spacing: 0.04em;
}
.ride-card__pick-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}
.ride-chip {
  min-height: 44px;
  padding: 0 12px;
  border-radius: 99px;
  border: 1.5px solid var(--gala-card-border);
  background: #fff;
  color: var(--gala-muted);
  font-family: var(--gala-font-ui);
  font-size: 0.8125rem;
  font-weight: 600;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;

  &:hover {
    border-color: var(--gala-tinta);
    color: var(--gala-tinta);
  }
  &:focus-visible {
    outline: 2px solid var(--gala-dagat);
    outline-offset: 2px;
  }
}

.ride-unassigned {
  margin-top: 12px;
  padding: 8px 12px;
  background: var(--gala-canvas);
  border-radius: 10px;
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.ride-unassigned__label {
  font-size: 0.75rem;
  font-weight: 600;
  color: var(--gala-muted);
}
.ride-unassigned__list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
}
.ride-unassigned__chip {
  font-size: 0.75rem;
  padding: 4px 8px;
  border-radius: 99px;
  background: #fff;
  color: var(--gala-tinta);
  border: 1px dashed var(--gala-card-border);
}
</style>
