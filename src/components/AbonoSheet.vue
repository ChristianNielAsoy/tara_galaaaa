<template>
  <q-dialog :model-value="modelValue" position="bottom" @update:model-value="emit('update:modelValue', $event)">
    <q-card class="abono-sheet">
      <div class="abono-sheet__handle" aria-hidden="true" />
      <h2 class="abono-sheet__title">{{ t('abono.title') }}</h2>
      <p class="abono-sheet__hint">{{ t('abono.hint') }}</p>

      <!-- From -->
      <div class="add-field">
        <label class="add-label" for="abono-from">{{ t('abono.from') }}</label>
        <select
          id="abono-from"
          v-model="form.fromId"
          class="gala-input gala-select"
          :disabled="saving"
        >
          <option v-for="m in members" :key="m.profile_id" :value="m.profile_id">
            {{ m.profile_id === currentUserId
              ? `${m.display_name} (${t('expense.you')})`
              : m.display_name }}
          </option>
        </select>
      </div>

      <!-- To -->
      <div class="add-field">
        <label class="add-label" for="abono-to">{{ t('abono.to') }}</label>
        <select
          id="abono-to"
          v-model="form.toId"
          class="gala-input gala-select"
          :disabled="saving"
        >
          <option v-for="m in membersExceptFrom" :key="m.profile_id" :value="m.profile_id">
            {{ m.profile_id === currentUserId
              ? `${m.display_name} (${t('expense.you')})`
              : m.display_name }}
          </option>
        </select>
      </div>

      <!-- Amount -->
      <div class="add-field">
        <label class="add-label" for="abono-amount">{{ t('abono.amount') }}</label>
        <AmountInput
          v-model="form.amountCentavos"
          :aria-label="t('abono.amount')"
          :disabled="saving"
        />
      </div>

      <!-- Note (optional) -->
      <div class="add-field">
        <label class="add-label" for="abono-note">{{ t('abono.note') }}</label>
        <input
          id="abono-note"
          v-model="form.note"
          type="text"
          class="gala-input"
          :placeholder="t('abono.notePlaceholder')"
          :disabled="saving"
          maxlength="80"
        />
      </div>

      <p class="abono-caveat">{{ t('abono.caveat') }}</p>

      <p v-if="saveError" class="add-error" role="alert">{{ saveError }}</p>

      <div class="abono-sheet__actions">
        <button
          type="button"
          class="gala-btn gala-btn--outline"
          :disabled="saving"
          @click="emit('update:modelValue', false)"
        >
          {{ t('trip.create.cancel') }}
        </button>
        <button
          type="button"
          class="gala-btn gala-btn--primary"
          :disabled="saving || !canSave"
          @click="handleSave"
        >
          {{ saving ? t('abono.saving') : t('abono.cta') }}
        </button>
      </div>
    </q-card>
  </q-dialog>
</template>

<script setup lang="ts">
import { ref, reactive, computed, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { supabase } from '@/boot/supabase'
import AmountInput from '@/components/AmountInput.vue'
import type { Member } from '@/composables/useMembers'

const props = defineProps<{
  modelValue: boolean
  tripId: string
  members: Member[]
  currentUserId: string
}>()

const emit = defineEmits<{
  'update:modelValue': [v: boolean]
  saved: []
}>()

const { t } = useI18n()

const form = reactive({
  fromId: props.currentUserId,
  toId: '',
  amountCentavos: 0,
  note: '',
})

const saving = ref(false)
const saveError = ref('')

watch(
  () => props.modelValue,
  (open) => {
    if (!open) return
    saveError.value = ''
    form.fromId = props.currentUserId
    const first = props.members.find((m) => m.profile_id !== props.currentUserId)
    form.toId = first?.profile_id ?? ''
    form.amountCentavos = 0
    form.note = ''
  },
)

const membersExceptFrom = computed(() =>
  props.members.filter((m) => m.profile_id !== form.fromId),
)

watch(() => form.fromId, () => {
  if (form.toId === form.fromId) {
    form.toId = membersExceptFrom.value[0]?.profile_id ?? ''
  }
})

const canSave = computed(() =>
  form.fromId !== '' &&
  form.toId !== '' &&
  form.fromId !== form.toId &&
  form.amountCentavos > 0,
)

// TODO (abono): the schema doesn't yet distinguish abono settlements from
// computed ones. For now this just inserts a pending settlement row. A later
// Data pass should add a `kind` or `note` column + a `useSettlements.addAbono`
// method so PeraPage can label the row "Abono" and skip the recompute cancel.
async function handleSave() {
  if (!canSave.value) return
  saving.value = true
  saveError.value = ''

  const row = {
    trip_id: props.tripId,
    from_id: form.fromId,
    to_id: form.toId,
    amount_centavos: form.amountCentavos,
    status: 'pending' as const,
  }

  const { error } = await supabase.from('settlements').insert(row)
  saving.value = false
  if (error) { saveError.value = t('abono.saveError'); return }

  emit('update:modelValue', false)
  emit('saved')
}
</script>

<style scoped lang="scss">
.abono-sheet {
  border-radius: 24px 24px 0 0 !important;
  padding: 12px 20px 32px;
  background: var(--gala-papel);
  display: flex;
  flex-direction: column;
  gap: 16px;
  max-height: 92vh;
  overflow-y: auto;
}
.abono-sheet__handle {
  width: 36px;
  height: 4px;
  border-radius: 2px;
  background: var(--gala-card-border);
  align-self: center;
  margin-bottom: 4px;
}
.abono-sheet__title {
  font-family: var(--gala-font-title);
  font-size: 1.375rem;
  font-weight: 700;
  color: var(--gala-tinta);
  margin: 0;
}
.abono-sheet__hint {
  font-size: 0.875rem;
  color: var(--gala-muted);
  margin: 0;
}
.add-field { display: flex; flex-direction: column; gap: 6px; }
.add-label {
  font-size: 0.8125rem;
  font-weight: 600;
  color: var(--gala-tinta);
}
.abono-caveat {
  font-size: 0.75rem;
  color: var(--gala-muted);
  background: var(--gala-canvas);
  padding: 8px 10px;
  border-radius: 8px;
  margin: 0;
}
.add-error {
  font-size: 0.875rem;
  color: var(--gala-danger-text);
  margin: 0;
}
.abono-sheet__actions {
  display: flex;
  gap: 10px;
  margin-top: 4px;
  .gala-btn { flex: 1; }
}
.gala-select {
  appearance: none;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24'%3E%3Cpath fill='%236B6458' d='M7 10l5 5 5-5z'/%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: right 12px center;
  padding-right: 36px;
  cursor: pointer;
}
</style>
