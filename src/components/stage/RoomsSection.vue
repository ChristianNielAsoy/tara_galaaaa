<template>
  <section class="plan-section" :aria-label="t('rooms.title')">
    <div class="rooms-header">
      <h2 class="plan-heading">{{ t('rooms.title') }}</h2>
      <button
        type="button"
        class="rooms-add-btn"
        :aria-label="t('rooms.add')"
        @click="openAddRoom"
      >
        <span class="ms ms--sm" aria-hidden="true">add</span>
        {{ t('rooms.add') }}
      </button>
    </div>

    <p v-if="loading && rooms.length === 0" class="plan-empty">{{
      t('rooms.loading')
    }}</p>
    <p v-else-if="error" class="plan-error" role="alert">{{ error }}</p>
    <div v-else-if="rooms.length === 0" class="rooms-empty-pad">
      <GEmptyState
        icon="bed"
        :title="t('empty.rooms.title')"
        :body="t('empty.rooms.body')"
      >
        <GButton variant="dark" icon-left="add" @click="openAddRoom">
          {{ t('empty.rooms.button') }}
        </GButton>
      </GEmptyState>
    </div>

    <ul v-else role="list" class="rooms-list">
      <li v-for="room in rooms" :key="room.id" class="room-card">
        <div class="room-card__head">
          <span class="room-card__label">{{ room.label }}</span>
          <span
            v-if="room.capacity != null"
            class="room-card__cap"
            :class="{
              'room-card__cap--full': room.assignments.length >= room.capacity
            }"
          >
            {{
              t('rooms.occupancy', {
                n: room.assignments.length,
                cap: room.capacity
              })
            }}
          </span>
          <span v-else class="room-card__cap">
            {{ t('rooms.nMembers', { n: room.assignments.length }) }}
          </span>
          <button
            type="button"
            class="room-card__remove"
            :aria-label="t('rooms.remove', { label: room.label })"
            @click="confirmDelete(room.id)"
          >
            <span class="ms ms--sm" aria-hidden="true">delete</span>
          </button>
        </div>

        <p v-if="room.notes" class="room-card__notes">{{ room.notes }}</p>

        <!-- Assigned members -->
        <ul
          v-if="room.assignments.length > 0"
          role="list"
          class="room-card__assigns"
        >
          <li
            v-for="a in room.assignments"
            :key="a.profile_id"
            class="room-assign"
          >
            <MemberAvatar :name="a.display_name" size="sm" />
            <span class="room-assign__name">{{
              memberDisplay(a.profile_id, a.display_name)
            }}</span>
            <button
              type="button"
              class="room-assign__remove"
              :aria-label="t('rooms.unassign', { name: a.display_name })"
              @click="doUnassign(room.id, a.profile_id)"
            >
              <span class="ms ms--sm" aria-hidden="true">close</span>
            </button>
          </li>
        </ul>

        <!-- Add-member chip row -->
        <div v-if="availableFor(room).length > 0" class="room-card__pick">
          <span class="room-card__pick-label">{{ t('rooms.assign') }}</span>
          <div
            class="room-card__pick-chips"
            role="group"
            :aria-label="t('rooms.pickAria')"
          >
            <button
              v-for="m in availableFor(room)"
              :key="m.profile_id"
              type="button"
              class="room-chip"
              @click="doAssign(room.id, m.profile_id)"
            >
              {{ memberDisplay(m.profile_id, m.display_name) }}
            </button>
          </div>
        </div>
      </li>
    </ul>

    <!-- Unassigned pool -->
    <div
      v-if="unassigned.length > 0 && rooms.length > 0"
      class="room-unassigned"
    >
      <span class="room-unassigned__label">
        {{ t('rooms.unassignedN', { n: unassigned.length }) }}
      </span>
      <ul role="list" class="room-unassigned__list">
        <li v-for="id in unassigned" :key="id" class="room-unassigned__chip">
          {{ memberDisplay(id, nameFor(id)) }}
        </li>
      </ul>
    </div>

    <!-- Add Room dialog -->
    <q-dialog v-model="showAdd">
      <div class="plan-sheet" role="dialog" :aria-label="t('rooms.add')">
        <div class="plan-sheet__handle" aria-hidden="true" />
        <h2 class="plan-sheet__heading">{{ t('rooms.add') }}</h2>

        <label class="plan-label" for="room-label">{{
          t('rooms.labelField')
        }}</label>
        <input
          id="room-label"
          v-model="form.label"
          type="text"
          class="plan-input"
          :placeholder="t('rooms.labelPlaceholder')"
          maxlength="80"
        />

        <label class="plan-label" for="room-cap">{{
          t('rooms.capacity')
        }}</label>
        <input
          id="room-cap"
          v-model.number="form.capacity"
          type="number"
          class="plan-input"
          min="0"
          step="1"
          inputmode="numeric"
          :placeholder="t('rooms.capacityPlaceholder')"
        />

        <label class="plan-label" for="room-notes">{{
          t('rooms.notes')
        }}</label>
        <input
          id="room-notes"
          v-model="form.notes"
          type="text"
          class="plan-input"
          :placeholder="t('rooms.notesPlaceholder')"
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
            {{ saving ? '…' : t('rooms.add') }}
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
import { useRooms, type TripRoom } from '@/composables/useRooms'
import MemberAvatar from '@/components/MemberAvatar.vue'
import type { Member } from '@/composables/useMembers'
import GEmptyState from '@/components/g/GEmptyState.vue'
import GButton from '@/components/g/GButton.vue'

const props = defineProps<{
  tripId: string
  members: Member[]
  currentUserId: string
}>()

const { t } = useI18n()
const {
  rooms,
  loading,
  error,
  listRooms,
  addRoom,
  deleteRoom,
  assignMember,
  unassignMember,
  unassignedMembers
} = useRooms()

const showAdd = ref(false)
const saving = ref(false)
const saveError = ref('')

const form = reactive({
  label: '',
  capacity: 0,
  notes: ''
})

function nameFor(id: string): string {
  return props.members.find(m => m.profile_id === id)?.display_name ?? '?'
}

function memberDisplay(id: string, fallback: string): string {
  const name = fallback || nameFor(id)
  return id === props.currentUserId ? `${name} (${t('expense.you')})` : name
}

// Members not yet in this room, but might be in another
function availableFor(room: TripRoom): Member[] {
  const inRoom = new Set(room.assignments.map(a => a.profile_id))
  return props.members.filter(m => !inRoom.has(m.profile_id))
}

const unassigned = computed(() =>
  unassignedMembers(props.members.map(m => m.profile_id))
)

function openAddRoom() {
  form.label = ''
  form.capacity = 0
  form.notes = ''
  saveError.value = ''
  showAdd.value = true
}

async function doAdd() {
  if (!form.label.trim()) return
  saving.value = true
  saveError.value = ''
  const room = await addRoom(
    props.tripId,
    form.label,
    form.capacity > 0 ? form.capacity : null,
    form.notes.trim() || null,
    rooms.value.length
  )
  saving.value = false
  if (!room) {
    saveError.value = t('rooms.saveError')
    return
  }
  showAdd.value = false
}

async function confirmDelete(id: string) {
  const room = rooms.value.find(r => r.id === id)
  if (!room) return
  if (!window.confirm(t('rooms.removeConfirm', { label: room.label }))) return
  await deleteRoom(id)
}

async function doAssign(roomId: string, profileId: string) {
  await assignMember(roomId, profileId)
}

async function doUnassign(roomId: string, profileId: string) {
  await unassignMember(roomId, profileId)
}

onMounted(() => {
  void listRooms(props.tripId)
})
</script>

<style scoped lang="scss">
.rooms-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 8px;
}

.rooms-add-btn {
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

// phase 2.6 — GEmptyState host. Loading still uses .plan-empty.
.rooms-empty-pad {
  padding: 8px 0 16px;
}

.rooms-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.room-card {
  background: #fff;
  border: 1px solid var(--gala-card-border);
  border-radius: 12px;
  padding: 12px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.room-card__head {
  display: flex;
  align-items: center;
  gap: 8px;
}
.room-card__label {
  flex: 1;
  font-size: 0.9375rem;
  font-weight: 600;
  color: var(--gala-tinta);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.room-card__cap {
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
.room-card__remove {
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
.room-card__notes {
  font-size: 0.8125rem;
  color: var(--gala-muted);
  margin: 0;
}

.room-card__assigns {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.room-assign {
  display: flex;
  align-items: center;
  gap: 8px;
  min-height: 44px;
}
.room-assign__name {
  flex: 1;
  font-size: 0.875rem;
  color: var(--gala-tinta);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.room-assign__remove {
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

.room-card__pick {
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.room-card__pick-label {
  font-size: 0.75rem;
  font-weight: 600;
  color: var(--gala-muted);
  text-transform: uppercase;
  letter-spacing: 0.04em;
}
.room-card__pick-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}
.room-chip {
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

.room-unassigned {
  margin-top: 12px;
  padding: 8px 12px;
  background: var(--gala-canvas);
  border-radius: 10px;
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.room-unassigned__label {
  font-size: 0.75rem;
  font-weight: 600;
  color: var(--gala-muted);
}
.room-unassigned__list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
}
.room-unassigned__chip {
  font-size: 0.75rem;
  padding: 4px 8px;
  border-radius: 99px;
  background: #fff;
  color: var(--gala-tinta);
  border: 1px dashed var(--gala-card-border);
}
</style>
