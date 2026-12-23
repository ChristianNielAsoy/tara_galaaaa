<template>
  <q-dialog v-model="visible">
    <q-card class="clone-sheet" role="dialog" :aria-label="t('clone.title')">
      <div class="clone-sheet__handle" aria-hidden="true" />
      <h2 class="clone-sheet__title">{{ t('clone.title') }}</h2>
      <p class="clone-sheet__sub">{{
        t('clone.subtitle', { name: sourceName })
      }}</p>

      <div class="clone-field">
        <label class="clone-label" for="clone-name">{{
          t('clone.nameLabel')
        }}</label>
        <input
          id="clone-name"
          v-model="name"
          type="text"
          class="gala-input"
          :placeholder="t('clone.namePlaceholder')"
          maxlength="60"
          :disabled="cloning"
        />
      </div>

      <div class="clone-field">
        <label class="clone-label" for="clone-starts">{{
          t('clone.startsOnLabel')
        }}</label>
        <input
          id="clone-starts"
          v-model="startsOn"
          type="date"
          class="gala-input"
          :min="today"
          :disabled="cloning"
        />
      </div>

      <p v-if="errorMessage" class="clone-err" role="alert">{{
        errorMessage
      }}</p>

      <div class="clone-sheet__actions">
        <button
          type="button"
          class="gala-btn gala-btn--outline"
          :disabled="cloning"
          @click="visible = false"
        >
          {{ t('common.cancel') }}
        </button>
        <button
          type="button"
          class="gala-btn gala-btn--primary"
          :disabled="cloning || !name.trim() || !startsOn"
          @click="submit"
        >
          {{ cloning ? t('clone.cloning') : t('clone.cta') }}
        </button>
      </div>
    </q-card>
  </q-dialog>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRouter } from 'vue-router'
import { useTripCloning } from '@/composables/useTripCloning'

const props = defineProps<{
  modelValue: boolean
  sourceTripId: string
  sourceName: string
}>()

const emit = defineEmits<{ 'update:modelValue': [boolean] }>()

const { t } = useI18n()
const router = useRouter()
const { cloning, cloneTrip } = useTripCloning()

const visible = computed({
  get: () => props.modelValue,
  set: v => emit('update:modelValue', v)
})

const name = ref('')
const startsOn = ref('')
const errorMessage = ref('')

const today = new Date().toISOString().slice(0, 10)

// Reset the form each time the sheet opens so a prior close doesn't leak
// stale state (e.g. after a successful clone navigates away and the user
// taps "clone" on a different trip).
watch(visible, open => {
  if (open) {
    name.value = t('clone.defaultName', { name: props.sourceName })
    startsOn.value = ''
    errorMessage.value = ''
  }
})

async function submit() {
  errorMessage.value = ''
  const result = await cloneTrip(props.sourceTripId, name.value, startsOn.value)
  if (result.ok) {
    visible.value = false
    await router.push(`/trip/${result.tripId}/byahe`)
    return
  }

  // Map typed errors → localised copy.
  switch (result.reason) {
    case 'invalid_name':
      errorMessage.value = t('clone.errName')
      break
    case 'starts_on_in_past':
      errorMessage.value = t('clone.errStartsPast')
      break
    case 'source_trip_not_found':
      errorMessage.value = t('clone.errNotFound')
      break
    case 'not_a_member':
      errorMessage.value = t('clone.errNotMember')
      break
    case 'not_signed_in':
      errorMessage.value = t('auth.signIn.error')
      break
    default:
      errorMessage.value = result.message || t('clone.errGeneric')
  }
}
</script>

<style scoped lang="scss">
.clone-sheet {
  border-radius: 22px !important;
  padding: 10px 20px calc(24px + env(safe-area-inset-bottom, 0px));
  background: var(--gala-papel);
  display: flex;
  flex-direction: column;
  gap: 12px;
  max-height: 85vh;
  overflow-y: auto;

  &__handle {
    width: 36px;
    height: 4px;
    border-radius: 2px;
    background: var(--gala-card-border);
    align-self: center;
    margin-bottom: 2px;
  }

  &__title {
    font-family: var(--gala-font-title);
    font-size: 1.25rem;
    font-weight: 800;
    color: var(--gala-tinta);
    margin: 0;
  }

  &__sub {
    font-size: 0.875rem;
    color: var(--gala-muted);
    margin: 0 0 4px;
  }

  &__actions {
    display: flex;
    gap: 10px;
    padding-top: 6px;

    .gala-btn {
      flex: 1;
      min-height: 48px;
    }
  }
}

.clone-field {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.clone-label {
  font-size: 0.8125rem;
  font-weight: 600;
  color: var(--gala-tinta);
}

.clone-err {
  font-size: 0.8125rem;
  color: var(--gala-danger-text);
  background: rgba(200, 64, 47, 0.08);
  border-radius: 8px;
  padding: 8px 12px;
  margin: 0;
}
</style>
