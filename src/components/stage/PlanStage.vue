<template>
  <div class="plan-stage">
    <!-- ── AMBAGAN (trip fund) ─────────────────────────────────────────────── -->
    <section class="plan-section" :aria-label="t('plan.ambagan.title')">
      <h2 class="plan-heading">{{ t('plan.ambagan.title') }}</h2>

      <div v-if="ambLoading" class="plan-skeleton" />

      <template v-else-if="ambagan">
        <div class="ambagan-card">
          <div class="ambagan-card__row">
            <span class="ambagan-card__label">{{
              t('plan.ambagan.target')
            }}</span>
            <span class="ambagan-card__value">{{
              formatPHP(ambagan.target_centavos)
            }}</span>
          </div>
          <div v-if="ambagan.per_person_centavos" class="ambagan-card__row">
            <span class="ambagan-card__label">{{
              t('plan.ambagan.perPerson')
            }}</span>
            <span class="ambagan-card__value">{{
              formatPHP(ambagan.per_person_centavos)
            }}</span>
          </div>
          <div v-if="ambagan.deadline" class="ambagan-card__row">
            <span class="ambagan-card__label">{{
              t('plan.ambagan.deadline')
            }}</span>
            <span class="ambagan-card__value">{{
              formatDate(ambagan.deadline)
            }}</span>
          </div>

          <q-linear-progress
            :value="Math.min(collectedRatio, 1)"
            class="ambagan-progress"
            rounded
            :color="collectedRatio >= 1 ? 'green-7' : 'amber-7'"
            track-color="grey-3"
            size="8px"
          />

          <div class="ambagan-card__row ambagan-card__row--total">
            <span class="ambagan-card__label">{{
              t('plan.ambagan.totalCollected')
            }}</span>
            <span class="ambagan-card__value ambagan-card__value--green">{{
              formatPHP(totalCollected)
            }}</span>
          </div>

          <!-- Contributions list -->
          <ul v-if="contributions.length" class="contrib-list" role="list">
            <li v-for="c in contributions" :key="c.id" class="contrib-row">
              <MemberAvatar
                :name="memberName(c.profile_id)"
                size="sm"
                aria-hidden="true"
              />
              <span class="contrib-name">{{ memberName(c.profile_id) }}</span>
              <span class="contrib-amount">{{
                formatPHP(c.amount_centavos)
              }}</span>
              <span
                v-if="c.confirmed_at"
                class="contrib-confirmed"
                :aria-label="t('plan.ambagan.confirmed')"
              >
                <span class="ms ms--sm" aria-hidden="true">check_circle</span>
              </span>
              <button
                v-else-if="currentUserId !== c.profile_id"
                type="button"
                class="contrib-confirm-btn"
                @click="doConfirm(c.id)"
              >
                {{ t('plan.ambagan.confirm') }}
              </button>
            </li>
          </ul>

          <button
            type="button"
            class="plan-add-btn"
            @click="showAddContrib = true"
          >
            <span class="ms ms--sm" aria-hidden="true">add</span>
            {{ t('plan.ambagan.addContrib') }}
          </button>
        </div>
      </template>

      <template v-else>
        <p class="plan-empty">{{ t('plan.ambagan.noFund') }}</p>
        <button
          type="button"
          class="plan-add-btn"
          @click="showSetupAmbagan = true"
        >
          <span class="ms ms--sm" aria-hidden="true">savings</span>
          {{ t('plan.ambagan.setup') }}
        </button>
      </template>
    </section>

    <!-- ── TASKS ──────────────────────────────────────────────────────────── -->
    <section class="plan-section" :aria-label="t('plan.tasks.title')">
      <div class="plan-heading-row">
        <h2 class="plan-heading">{{ t('plan.tasks.title') }}</h2>
        <span class="plan-task-count" aria-live="polite">
          {{ doneTasks }}/{{ tasks.length }}
        </span>
      </div>

      <p v-if="tasksLoading" class="plan-loading" aria-busy="true">
        <span class="ms ms--sm" aria-hidden="true">hourglass_empty</span>
      </p>
      <div v-else-if="tasks.length === 0" class="plan-empty-pad">
        <GEmptyState
          icon="task_alt"
          :title="t('empty.gawain.title')"
          :body="t('empty.gawain.body')"
        >
          <GButton variant="dark" icon-left="add" @click="focusAddTask">
            {{ t('empty.gawain.button') }}
          </GButton>
        </GEmptyState>
      </div>

      <ul v-else class="task-list" role="list">
        <li v-for="task in tasks" :key="task.id" class="task-row">
          <button
            type="button"
            class="task-check"
            :class="{ 'task-check--done': task.is_done }"
            :aria-pressed="task.is_done"
            :aria-label="`${task.is_done ? t('plan.tasks.done') : ''} ${task.title}`"
            @click="doToggleTask(task)"
          >
            <span class="ms ms--sm" aria-hidden="true">
              {{ task.is_done ? 'check_circle' : 'radio_button_unchecked' }}
            </span>
          </button>
          <span
            class="task-title"
            :class="{ 'task-title--done': task.is_done }"
          >
            {{ task.title }}
          </span>
          <span v-if="task.assigned_to" class="task-assignee">
            {{ memberName(task.assigned_to) }}
          </span>
          <button
            type="button"
            class="task-delete-btn"
            :aria-label="t('plan.tasks.deleteTask', { title: task.title })"
            @click="doDeleteTask(task.id)"
          >
            <span class="ms ms--sm" aria-hidden="true">close</span>
          </button>
        </li>
      </ul>

      <!-- Add task inline -->
      <div class="task-add-row">
        <input
          ref="taskInputRef"
          v-model="newTaskTitle"
          type="text"
          class="task-add-input"
          :placeholder="t('plan.tasks.addPlaceholder')"
          :aria-label="t('plan.tasks.add')"
          @keydown.enter.prevent="doAddTask"
        />
        <button
          type="button"
          class="task-add-btn"
          :disabled="!newTaskTitle.trim()"
          :aria-label="t('plan.tasks.add')"
          @click="doAddTask"
        >
          <span class="ms ms--sm" aria-hidden="true">add</span>
        </button>
      </div>
    </section>

    <!-- ── ITINERARY ───────────────────────────────────────────────────────── -->
    <section class="plan-section" :aria-label="t('plan.itinerary.title')">
      <div class="plan-heading-row">
        <h2 class="plan-heading">{{ t('plan.itinerary.title') }}</h2>
        <button
          type="button"
          class="plan-inline-btn"
          @click="showAddDay = true"
        >
          <span class="ms ms--sm" aria-hidden="true">add</span>
          {{ t('plan.itinerary.addDay') }}
        </button>
      </div>

      <p v-if="daysLoading" class="plan-loading" aria-busy="true">
        <span class="ms ms--sm" aria-hidden="true">hourglass_empty</span>
      </p>
      <p v-else-if="days.length === 0" class="plan-empty">{{
        t('plan.itinerary.empty')
      }}</p>

      <div v-else class="day-list">
        <div v-for="day in days" :key="day.id" class="day-card">
          <div class="day-card__head">
            <span class="day-card__date">{{ formatDate(day.date) }}</span>
            <span v-if="day.label" class="day-card__label">{{
              day.label
            }}</span>
            <button
              type="button"
              class="day-delete-btn"
              :aria-label="
                t('plan.itinerary.deleteDay', { date: formatDate(day.date) })
              "
              @click="doDeleDay(day.id)"
            >
              <span class="ms ms--sm" aria-hidden="true">close</span>
            </button>
          </div>

          <ul v-if="day.slots.length" class="slot-list" role="list">
            <li v-for="slot in day.slots" :key="slot.id" class="slot-row">
              <span class="slot-time">{{ slot.arrival_time ?? '—' }}</span>
              <span class="slot-title">{{
                slot.title ?? t('plan.itinerary.place')
              }}</span>
              <button
                type="button"
                class="slot-delete-btn"
                :aria-label="
                  t('plan.itinerary.deleteSlot', { title: slot.title ?? '' })
                "
                @click="doDeleteSlot(slot.id)"
              >
                <span class="ms ms--sm" aria-hidden="true">close</span>
              </button>
            </li>
          </ul>
          <p v-else class="slot-empty">{{ t('plan.itinerary.noSlots') }}</p>

          <button
            type="button"
            class="plan-inline-btn plan-inline-btn--sm"
            @click="openAddSlot(day.id)"
          >
            <span class="ms ms--sm" aria-hidden="true">add</span>
            {{ t('plan.itinerary.addSlot') }}
          </button>
        </div>
      </div>
    </section>

    <!-- ── ROOMS (5d) ────────────────────────────────────────────────────── -->
    <RoomsSection
      :trip-id="tripId"
      :members="members"
      :current-user-id="currentUserId"
    />

    <!-- ── RIDES (5e) ────────────────────────────────────────────────────── -->
    <RidesSection
      :trip-id="tripId"
      :members="members"
      :current-user-id="currentUserId"
    />

    <!-- ── DIALOGS ─────────────────────────────────────────────────────────── -->

    <!-- Setup Ambagan -->
    <q-dialog v-model="showSetupAmbagan">
      <div
        class="plan-sheet"
        role="dialog"
        :aria-label="t('plan.ambagan.setup')"
      >
        <div class="plan-sheet__handle" aria-hidden="true" />
        <h2 class="plan-sheet__heading">{{ t('plan.ambagan.setup') }}</h2>

        <label class="plan-label" for="amb-label">{{
          t('plan.ambagan.title')
        }}</label>
        <input
          id="amb-label"
          v-model="ambForm.label"
          type="text"
          class="plan-input"
          :placeholder="t('plan.ambagan.labelPlaceholder')"
        />

        <label class="plan-label" for="amb-target"
          >{{ t('plan.ambagan.target') }} (₱)</label
        >
        <input
          id="amb-target"
          v-model.number="ambForm.targetPesos"
          type="number"
          class="plan-input"
          min="0"
          step="1"
          inputmode="numeric"
        />

        <label class="plan-label" for="amb-pp"
          >{{ t('plan.ambagan.perPerson') }} (₱, optional)</label
        >
        <input
          id="amb-pp"
          v-model.number="ambForm.perPersonPesos"
          type="number"
          class="plan-input"
          min="0"
          step="1"
          inputmode="numeric"
        />

        <label class="plan-label" for="amb-deadline">{{
          t('plan.ambagan.deadline')
        }}</label>
        <input
          id="amb-deadline"
          v-model="ambForm.deadline"
          type="date"
          class="plan-input"
        />

        <p v-if="ambError" class="plan-error" role="alert">{{ ambError }}</p>

        <div class="plan-sheet__actions">
          <button
            type="button"
            class="gala-btn gala-btn--primary"
            :disabled="
              !ambForm.label.trim() || !ambForm.targetPesos || ambSaving
            "
            @click="doCreateAmbagan"
          >
            {{ ambSaving ? '…' : t('plan.ambagan.setup') }}
          </button>
          <button
            type="button"
            class="gala-btn gala-btn--ghost"
            @click="showSetupAmbagan = false"
          >
            {{ t('common.close') }}
          </button>
        </div>
      </div>
    </q-dialog>

    <!-- Add contribution -->
    <q-dialog v-model="showAddContrib">
      <div
        class="plan-sheet"
        role="dialog"
        :aria-label="t('plan.ambagan.addContrib')"
      >
        <div class="plan-sheet__handle" aria-hidden="true" />
        <h2 class="plan-sheet__heading">{{ t('plan.ambagan.addContrib') }}</h2>

        <label class="plan-label" for="contrib-amount"
          >{{ t('plan.ambagan.target') }} (₱)</label
        >
        <input
          id="contrib-amount"
          v-model.number="contribForm.amountPesos"
          type="number"
          class="plan-input"
          min="0"
          step="1"
          inputmode="numeric"
        />

        <label class="plan-label" for="contrib-who">{{
          t('plan.ambagan.whoPaid')
        }}</label>
        <select
          id="contrib-who"
          v-model="contribForm.profileId"
          class="plan-select"
        >
          <option
            v-for="m in members"
            :key="m.profile_id"
            :value="m.profile_id"
          >
            {{
              m.profile_id === currentUserId
                ? `${m.display_name} (${t('expense.you')})`
                : m.display_name
            }}
          </option>
        </select>

        <p v-if="contribError" class="plan-error" role="alert">{{
          contribError
        }}</p>

        <div class="plan-sheet__actions">
          <button
            type="button"
            class="gala-btn gala-btn--primary"
            :disabled="
              !contribForm.amountPesos ||
              !contribForm.profileId ||
              contribSaving
            "
            @click="doAddContrib"
          >
            {{ contribSaving ? '…' : t('plan.ambagan.addContrib') }}
          </button>
          <button
            type="button"
            class="gala-btn gala-btn--ghost"
            @click="showAddContrib = false"
          >
            {{ t('common.close') }}
          </button>
        </div>
      </div>
    </q-dialog>

    <!-- Add day -->
    <q-dialog v-model="showAddDay">
      <div
        class="plan-sheet"
        role="dialog"
        :aria-label="t('plan.itinerary.addDay')"
      >
        <div class="plan-sheet__handle" aria-hidden="true" />
        <h2 class="plan-sheet__heading">{{ t('plan.itinerary.addDay') }}</h2>

        <label class="plan-label" for="day-date">{{
          t('plan.itinerary.date')
        }}</label>
        <input
          id="day-date"
          v-model="dayForm.date"
          type="date"
          class="plan-input"
        />

        <label class="plan-label" for="day-label">{{
          t('plan.itinerary.label')
        }}</label>
        <input
          id="day-label"
          v-model="dayForm.label"
          type="text"
          class="plan-input"
          :placeholder="t('plan.itinerary.labelPlaceholder')"
        />

        <div class="plan-sheet__actions">
          <button
            type="button"
            class="gala-btn gala-btn--primary"
            :disabled="!dayForm.date || daySaving"
            @click="doAddDay"
          >
            {{ daySaving ? '…' : t('plan.itinerary.addDay') }}
          </button>
          <button
            type="button"
            class="gala-btn gala-btn--ghost"
            @click="showAddDay = false"
          >
            {{ t('common.close') }}
          </button>
        </div>
      </div>
    </q-dialog>

    <!-- Add slot -->
    <q-dialog v-model="showAddSlot">
      <div
        class="plan-sheet"
        role="dialog"
        :aria-label="t('plan.itinerary.addSlot')"
      >
        <div class="plan-sheet__handle" aria-hidden="true" />
        <h2 class="plan-sheet__heading">{{ t('plan.itinerary.addSlot') }}</h2>

        <label class="plan-label" for="slot-title">{{
          t('plan.itinerary.place')
        }}</label>
        <input
          id="slot-title"
          v-model="slotForm.title"
          type="text"
          class="plan-input"
          :placeholder="t('plan.itinerary.placePlaceholder')"
        />

        <div class="plan-sheet__row">
          <div class="plan-sheet__col">
            <label class="plan-label" for="slot-arrival">{{
              t('plan.itinerary.arrival')
            }}</label>
            <input
              id="slot-arrival"
              v-model="slotForm.arrivalTime"
              type="time"
              class="plan-input"
            />
          </div>
          <div class="plan-sheet__col">
            <label class="plan-label" for="slot-departure">{{
              t('plan.itinerary.departure')
            }}</label>
            <input
              id="slot-departure"
              v-model="slotForm.departureTime"
              type="time"
              class="plan-input"
            />
          </div>
        </div>

        <label class="plan-label" for="slot-notes">{{
          t('plan.itinerary.notes')
        }}</label>
        <input
          id="slot-notes"
          v-model="slotForm.notes"
          type="text"
          class="plan-input"
          :placeholder="t('plan.itinerary.notesPlaceholder')"
        />

        <div class="plan-sheet__actions">
          <button
            type="button"
            class="gala-btn gala-btn--primary"
            :disabled="!slotForm.title.trim() || slotSaving"
            @click="doAddSlot"
          >
            {{ slotSaving ? '…' : t('plan.itinerary.addSlot') }}
          </button>
          <button
            type="button"
            class="gala-btn gala-btn--ghost"
            @click="showAddSlot = false"
          >
            {{ t('common.close') }}
          </button>
        </div>
      </div>
    </q-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, reactive } from 'vue'
import { useI18n } from 'vue-i18n'
import { usePlan } from '@/composables/usePlan'
import type { TripTask } from '@/composables/usePlan'
import type { Member } from '@/composables/useMembers'
import { formatPHP } from '@/composables/useCurrency'
import { useAuthStore } from '@/stores/auth'
import MemberAvatar from '@/components/MemberAvatar.vue'
import RoomsSection from '@/components/stage/RoomsSection.vue'
import RidesSection from '@/components/stage/RidesSection.vue'
import GEmptyState from '@/components/g/GEmptyState.vue'
import GButton from '@/components/g/GButton.vue'

const props = defineProps<{
  tripId: string
  members: Member[]
  currentUserId: string
}>()

const { t } = useI18n()
const authStore = useAuthStore()

const {
  days,
  tasks,
  ambagan,
  contributions,
  listDays,
  addDay,
  updateDay,
  deleteDay,
  addSlot,
  deleteSlot,
  listTasks,
  addTask,
  toggleTask,
  deleteTask,
  loadAmbagan,
  createAmbagan,
  addContribution,
  confirmContribution
} = usePlan()

// Loading states
const daysLoading = ref(false)
const tasksLoading = ref(false)
const ambLoading = ref(false)

// Task state
const newTaskTitle = ref('')
const taskInputRef = ref<HTMLInputElement | null>(null)
function focusAddTask() {
  taskInputRef.value?.focus()
  taskInputRef.value?.scrollIntoView({ behavior: 'smooth', block: 'center' })
}

// Sheet visibility
const showSetupAmbagan = ref(false)
const showAddContrib = ref(false)
const showAddDay = ref(false)
const showAddSlot = ref(false)
const addSlotDayId = ref('')

// Saving states
const ambSaving = ref(false)
const contribSaving = ref(false)
const daySaving = ref(false)
const slotSaving = ref(false)

// Error state
const ambError = ref('')
const contribError = ref('')

// Forms
const ambForm = reactive({
  label: '',
  targetPesos: 0,
  perPersonPesos: 0,
  deadline: ''
})
const contribForm = reactive({ amountPesos: 0, profileId: props.currentUserId })
const dayForm = reactive({ date: '', label: '' })
const slotForm = reactive({
  title: '',
  arrivalTime: '',
  departureTime: '',
  notes: ''
})

const doneTasks = computed(() => tasks.value.filter(t => t.is_done).length)
const totalCollected = computed(() =>
  contributions.value.reduce((sum, c) => sum + c.amount_centavos, 0)
)
const collectedRatio = computed(() =>
  ambagan.value ? totalCollected.value / ambagan.value.target_centavos : 0
)

function memberName(profileId: string | null): string {
  if (!profileId) return '?'
  if (profileId === props.currentUserId) return t('expense.you')
  return (
    props.members.find(m => m.profile_id === profileId)?.display_name ?? '?'
  )
}

function formatDate(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString(undefined, {
      weekday: 'short',
      month: 'short',
      day: 'numeric'
    })
  } catch {
    return iso
  }
}

onMounted(async () => {
  daysLoading.value = true
  tasksLoading.value = true
  ambLoading.value = true
  await Promise.all([
    listDays(props.tripId).finally(() => {
      daysLoading.value = false
    }),
    listTasks(props.tripId).finally(() => {
      tasksLoading.value = false
    }),
    loadAmbagan(props.tripId).finally(() => {
      ambLoading.value = false
    })
  ])
})

// ── Tasks ──────────────────────────────────────────────────────────────────────

async function doToggleTask(task: TripTask) {
  await toggleTask(task.id, !task.is_done)
}

async function doDeleteTask(id: string) {
  await deleteTask(id)
}

async function doAddTask() {
  const title = newTaskTitle.value.trim()
  if (!title) return
  const result = await addTask(props.tripId, title)
  if (result) newTaskTitle.value = ''
}

// ── Ambagan ───────────────────────────────────────────────────────────────────

async function doCreateAmbagan() {
  ambError.value = ''
  ambSaving.value = true
  const result = await createAmbagan(
    props.tripId,
    ambForm.label.trim(),
    ambForm.targetPesos * 100,
    ambForm.perPersonPesos ? ambForm.perPersonPesos * 100 : undefined,
    ambForm.deadline || undefined
  )
  ambSaving.value = false
  if (!result) {
    ambError.value = t('plan.ambagan.setupError')
    return
  }
  showSetupAmbagan.value = false
  Object.assign(ambForm, {
    label: '',
    targetPesos: 0,
    perPersonPesos: 0,
    deadline: ''
  })
}

async function doAddContrib() {
  if (!ambagan.value) return
  contribError.value = ''
  contribSaving.value = true
  const ok = await addContribution(
    ambagan.value.id,
    contribForm.profileId,
    contribForm.amountPesos * 100
  )
  contribSaving.value = false
  if (!ok) {
    contribError.value = t('plan.ambagan.contribError')
    return
  }
  showAddContrib.value = false
  contribForm.amountPesos = 0
}

async function doConfirm(id: string) {
  if (!authStore.user) return
  await confirmContribution(id, authStore.user.id)
}

// ── Itinerary ─────────────────────────────────────────────────────────────────

async function doAddDay() {
  if (!dayForm.date) return
  daySaving.value = true
  const result = await addDay(
    props.tripId,
    dayForm.date,
    dayForm.label || undefined
  )
  daySaving.value = false
  if (result) {
    showAddDay.value = false
    dayForm.date = ''
    dayForm.label = ''
  }
}

async function doDeleDay(id: string) {
  await deleteDay(id)
}

function openAddSlot(dayId: string) {
  addSlotDayId.value = dayId
  showAddSlot.value = true
  slotForm.title = ''
  slotForm.arrivalTime = ''
  slotForm.departureTime = ''
  slotForm.notes = ''
}

async function doAddSlot() {
  if (!slotForm.title.trim() || !addSlotDayId.value) return
  slotSaving.value = true
  const result = await addSlot(addSlotDayId.value, {
    title: slotForm.title.trim(),
    place_id: null,
    arrival_time: slotForm.arrivalTime || null,
    departure_time: slotForm.departureTime || null,
    notes: slotForm.notes || null
  })
  slotSaving.value = false
  if (result) showAddSlot.value = false
}

async function doDeleteSlot(id: string) {
  await deleteSlot(id)
}
</script>

<style scoped lang="scss">
.plan-stage {
  display: flex;
  flex-direction: column;
  gap: 0;
  padding-bottom: 24px;
}

.plan-section {
  padding: 16px 20px 0;
}

.plan-heading-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
}

.plan-heading {
  font-family: var(--gala-font-title);
  font-size: 1rem;
  font-weight: 700;
  color: var(--gala-tinta);
  margin: 0 0 12px;
}

.plan-heading-row .plan-heading {
  margin-bottom: 0;
}

.plan-task-count {
  font-family: var(--gala-font-money);
  font-size: 0.8125rem;
  color: var(--gala-muted);
}

.plan-loading,
// phase 2.6 — GEmptyState host for the Gawain empty state.
.plan-empty-pad {
  padding: 8px 0 16px;
}

.plan-empty {
  font-size: 0.875rem;
  color: var(--gala-muted);
  text-align: center;
  padding: 16px 0;
  margin: 0;
}

.plan-skeleton {
  height: 60px;
  border-radius: 12px;
  background: linear-gradient(
    90deg,
    var(--gala-card-border) 25%,
    var(--gala-papel) 50%,
    var(--gala-card-border) 75%
  );
  background-size: 200% 100%;
  animation: shimmer 1.4s infinite;
  margin-bottom: 10px;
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
  .plan-skeleton {
    animation: none;
    background: var(--gala-card-border);
  }
}

.plan-add-btn,
.plan-inline-btn {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-family: var(--gala-font-ui);
  font-size: 0.875rem;
  font-weight: 700;
  color: var(--gala-dagat);
  background: none;
  border: none;
  cursor: pointer;
  min-height: 44px;
  padding: 0 4px;
  -webkit-tap-highlight-color: transparent;
  &:focus-visible {
    outline: 2px solid var(--gala-dagat);
    outline-offset: 2px;
    border-radius: 4px;
  }
}

.plan-inline-btn--sm {
  font-size: 0.8125rem;
}

.plan-error {
  font-size: 0.8125rem;
  color: var(--gala-danger-text);
  background: rgba(200, 64, 47, 0.08);
  border-radius: 8px;
  padding: 8px 12px;
  margin: 0 0 4px;
}

// ── Ambagan ────────────────────────────────────────────────────────────────────

.ambagan-card {
  background: #fff;
  border: 1px solid var(--gala-card-border);
  border-radius: 14px;
  padding: 14px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-bottom: 10px;
}

.ambagan-card__row {
  display: flex;
  align-items: center;
  justify-content: space-between;

  &--total {
    padding-top: 4px;
    border-top: 1px solid var(--gala-card-border);
  }
}

.ambagan-card__label {
  font-size: 0.8125rem;
  color: var(--gala-muted);
}

.ambagan-card__value {
  font-family: var(--gala-font-money);
  font-size: 0.9375rem;
  font-weight: 600;
  color: var(--gala-tinta);

  &--green {
    color: var(--gala-dahon-text);
  }
}

.ambagan-progress {
  border-radius: 99px;
}

// Contributions
.contrib-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.contrib-row {
  display: flex;
  align-items: center;
  gap: 8px;
  min-height: 40px;
  padding: 4px 0;
  border-top: 1px solid var(--gala-card-border);

  &:first-child {
    border-top: none;
  }
}

.contrib-name {
  flex: 1;
  font-size: 0.875rem;
  color: var(--gala-tinta);
  min-width: 0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.contrib-amount {
  font-family: var(--gala-font-money);
  font-size: 0.875rem;
  color: var(--gala-tinta);
  flex-shrink: 0;
}

.contrib-confirmed {
  color: var(--gala-dahon-text);
  flex-shrink: 0;
}

.contrib-confirm-btn {
  font-family: var(--gala-font-ui);
  font-size: 0.75rem;
  font-weight: 700;
  color: var(--gala-dagat);
  background: none;
  border: 1px solid rgba(42, 111, 191, 0.3);
  border-radius: 99px;
  padding: 3px 10px;
  min-height: 32px;
  cursor: pointer;
  flex-shrink: 0;
  -webkit-tap-highlight-color: transparent;
  &:focus-visible {
    outline: 2px solid var(--gala-dagat);
    outline-offset: 2px;
  }
}

// ── Tasks ──────────────────────────────────────────────────────────────────────

.task-list {
  list-style: none;
  margin: 0 0 8px;
  padding: 0;
  background: #fff;
  border: 1px solid var(--gala-card-border);
  border-radius: 14px;
  overflow: hidden;
}

.task-row {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 4px 10px 4px 4px;
  min-height: 48px;
  border-bottom: 1px solid var(--gala-card-border);

  &:last-child {
    border-bottom: none;
  }
}

.task-check {
  width: 44px;
  height: 44px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: none;
  border: none;
  cursor: pointer;
  color: var(--gala-muted);
  flex-shrink: 0;
  -webkit-tap-highlight-color: transparent;

  &--done {
    color: var(--gala-dahon-text);
  }
  &:focus-visible {
    outline: 2px solid var(--gala-dagat);
    outline-offset: 2px;
    border-radius: 50%;
  }
}

.task-title {
  flex: 1;
  font-size: 0.9375rem;
  color: var(--gala-tinta);
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;

  &--done {
    text-decoration: line-through;
    color: var(--gala-muted);
  }
}

.task-assignee {
  font-size: 0.75rem;
  color: var(--gala-muted);
  flex-shrink: 0;
}

.task-delete-btn {
  width: 44px;
  height: 44px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: none;
  border: none;
  color: var(--gala-muted);
  cursor: pointer;
  flex-shrink: 0;
  opacity: 0.5;
  -webkit-tap-highlight-color: transparent;
  &:focus-visible {
    outline: 2px solid var(--gala-dagat);
    outline-offset: 2px;
    border-radius: 50%;
  }
}

.task-add-row {
  display: flex;
  gap: 8px;
  margin-top: 4px;
}

.task-add-input {
  flex: 1;
  height: 44px;
  border: 1px solid var(--gala-card-border);
  border-radius: 10px;
  padding: 0 12px;
  font-family: var(--gala-font-ui);
  font-size: 0.875rem;
  color: var(--gala-tinta);
  background: #fff;

  &:focus {
    outline: 2px solid var(--gala-dagat);
    outline-offset: -2px;
    border-color: transparent;
  }
}

.task-add-btn {
  width: 44px;
  height: 44px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--gala-dagat);
  color: #fff;
  border: none;
  border-radius: 10px;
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

// ── Itinerary ──────────────────────────────────────────────────────────────────

.day-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.day-card {
  background: #fff;
  border: 1px solid var(--gala-card-border);
  border-radius: 14px;
  padding: 12px 14px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.day-card__head {
  display: flex;
  align-items: center;
  gap: 8px;
}

.day-card__date {
  font-size: 0.875rem;
  font-weight: 700;
  color: var(--gala-tinta);
  flex: 1;
}

.day-card__label {
  font-size: 0.75rem;
  color: var(--gala-muted);
}

.day-delete-btn {
  width: 44px;
  height: 44px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: none;
  border: none;
  color: var(--gala-muted);
  opacity: 0.5;
  cursor: pointer;
  flex-shrink: 0;
  -webkit-tap-highlight-color: transparent;
  &:focus-visible {
    outline: 2px solid var(--gala-dagat);
    outline-offset: 2px;
    border-radius: 50%;
  }
}

.slot-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.slot-row {
  display: flex;
  align-items: center;
  gap: 8px;
  min-height: 40px;
  padding: 4px 0;
  border-top: 1px solid var(--gala-card-border);

  &:first-child {
    border-top: none;
  }
}

.slot-time {
  font-family: var(--gala-font-money);
  font-size: 0.75rem;
  color: var(--gala-muted);
  flex-shrink: 0;
  min-width: 36px;
}

.slot-title {
  flex: 1;
  font-size: 0.875rem;
  color: var(--gala-tinta);
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.slot-delete-btn {
  width: 44px;
  height: 44px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: none;
  border: none;
  color: var(--gala-muted);
  opacity: 0.5;
  cursor: pointer;
  flex-shrink: 0;
  -webkit-tap-highlight-color: transparent;
  &:focus-visible {
    outline: 2px solid var(--gala-dagat);
    outline-offset: 2px;
    border-radius: 50%;
  }
}

.slot-empty {
  font-size: 0.8125rem;
  color: var(--gala-muted);
  margin: 0;
  padding: 4px 0;
}

// ── Shared sheet styles ────────────────────────────────────────────────────────

.plan-sheet {
  width: 100%;
  border-radius: 22px !important;
  padding: 10px 20px calc(24px + env(safe-area-inset-bottom, 0px));
  background: var(--gala-papel);
  display: flex;
  flex-direction: column;
  gap: 10px;
  max-height: 85vh;
  overflow-y: auto;

  &__handle {
    width: 36px;
    height: 4px;
    border-radius: 2px;
    background: var(--gala-card-border);
    align-self: center;
    margin-bottom: 2px;
    flex-shrink: 0;
  }

  &__heading {
    font-family: var(--gala-font-title);
    font-size: 1.125rem;
    font-weight: 700;
    color: var(--gala-tinta);
    margin: 0;
  }

  &__actions {
    display: flex;
    flex-direction: column;
    gap: 8px;
    padding-top: 4px;
  }

  &__row {
    display: flex;
    gap: 10px;
  }

  &__col {
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 4px;
  }
}

.plan-label {
  font-size: 0.75rem;
  font-weight: 700;
  color: var(--gala-muted);
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.plan-input {
  width: 100%;
  height: 48px;
  border: 1px solid var(--gala-card-border);
  border-radius: 12px;
  padding: 0 14px;
  font-family: var(--gala-font-ui);
  font-size: 0.9375rem;
  color: var(--gala-tinta);
  background: #fff;
  box-sizing: border-box;

  &:focus {
    outline: 2px solid var(--gala-dagat);
    outline-offset: -2px;
    border-color: transparent;
  }
}

.plan-select {
  width: 100%;
  height: 48px;
  border: 1px solid var(--gala-card-border);
  border-radius: 12px;
  padding: 0 14px;
  font-family: var(--gala-font-ui);
  font-size: 0.9375rem;
  color: var(--gala-tinta);
  background: #fff;
  box-sizing: border-box;
  appearance: none;

  &:focus {
    outline: 2px solid var(--gala-dagat);
    outline-offset: -2px;
    border-color: transparent;
  }
}
</style>
