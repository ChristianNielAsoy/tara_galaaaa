<!--
  5aq — "Add what you know" form. Fills in a place_notes row with the
  barkada's own knowledge: per-day hours, price, rating, photo, note.
  Opens from ExploreListSheet (or any place pin's "Add info" action).

  No inventions: every field is optional. Empty sections just mean
  "still not added yet" to future viewers.
-->
<template>
  <q-dialog v-model="open" position="bottom">
    <div class="apn-sheet" role="dialog" :aria-label="t('mapa.addNote.title')">
      <div class="apn-handle" aria-hidden="true" />
      <header class="apn-header">
        <h2 class="apn-title">{{ t('mapa.addNote.title') }}</h2>
        <p v-if="place" class="apn-place">{{ place.name }}</p>
      </header>

      <!-- Hours — per day open/close pairs -->
      <section class="apn-section">
        <h3 class="apn-section__title">{{ t('mapa.addNote.hours') }}</h3>
        <p class="apn-section__hint">{{ t('mapa.addNote.hoursHint') }}</p>
        <div v-for="day in DAYS" :key="day" class="apn-row">
          <label class="apn-day" :for="`apn-open-${day}`">{{
            t(`mapa.addNote.day.${day}`)
          }}</label>
          <input
            :id="`apn-open-${day}`"
            v-model="hours[day].open"
            type="time"
            class="apn-time"
            :aria-label="
              t('mapa.addNote.openAt', { day: t(`mapa.addNote.day.${day}`) })
            "
          />
          <span class="apn-dash" aria-hidden="true">—</span>
          <input
            :id="`apn-close-${day}`"
            v-model="hours[day].close"
            type="time"
            class="apn-time"
            :aria-label="
              t('mapa.addNote.closeAt', { day: t(`mapa.addNote.day.${day}`) })
            "
          />
        </div>
      </section>

      <!-- Price -->
      <section class="apn-section">
        <label class="apn-label" for="apn-price">{{
          t('mapa.addNote.price')
        }}</label>
        <input
          id="apn-price"
          v-model.number="priceInput"
          type="number"
          min="0"
          inputmode="decimal"
          class="apn-input"
          :placeholder="t('mapa.addNote.pricePlaceholder')"
        />
      </section>

      <!-- Rating -->
      <section class="apn-section">
        <span id="apn-rating-label" class="apn-label">{{
          t('mapa.addNote.rating')
        }}</span>
        <div
          class="apn-rating"
          role="radiogroup"
          aria-labelledby="apn-rating-label"
        >
          <button
            v-for="star in 5"
            :key="star"
            type="button"
            class="apn-star"
            :class="{ 'apn-star--on': rating >= star }"
            role="radio"
            :aria-checked="rating === star"
            :aria-label="t('mapa.addNote.stars', { n: star })"
            @click="rating = rating === star ? 0 : star"
          >
            <span class="ms" aria-hidden="true">{{
              rating >= star ? 'star' : 'star_border'
            }}</span>
          </button>
        </div>
      </section>

      <!-- Photo (file input; actual upload deferred to save handler) -->
      <section class="apn-section">
        <label class="apn-label" for="apn-photo">{{
          t('mapa.addNote.photo')
        }}</label>
        <input
          id="apn-photo"
          ref="photoInput"
          type="file"
          accept="image/*"
          class="apn-file"
          @change="onPhotoChange"
        />
        <p v-if="photoName" class="apn-note">{{ photoName }}</p>
      </section>

      <!-- Note -->
      <section class="apn-section">
        <label class="apn-label" for="apn-note">{{
          t('mapa.addNote.note')
        }}</label>
        <textarea
          id="apn-note"
          v-model="noteText"
          class="apn-input apn-textarea"
          rows="3"
          :placeholder="t('mapa.addNote.notePlaceholder')"
        />
      </section>

      <p v-if="errorMsg" class="apn-error" role="alert">{{ errorMsg }}</p>

      <div class="apn-actions">
        <button
          type="button"
          class="gala-btn gala-btn--primary"
          :disabled="saving"
          @click="save"
        >
          {{ saving ? t('pera.addExpense.saving') : t('mapa.addNote.save') }}
        </button>
        <button
          type="button"
          class="gala-btn gala-btn--ghost"
          :disabled="saving"
          @click="open = false"
        >
          {{ t('common.cancel') }}
        </button>
      </div>
    </div>
  </q-dialog>
</template>

<script setup lang="ts">
import { ref, reactive, computed, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import type { DayKey, PlaceHours } from '@/engine/maps'

interface PlaceLike {
  id?: string | null
  osm_ref?: string | null
  name: string
  lat: number | null
  lng: number | null
  category?: string | null
}

const props = defineProps<{
  modelValue: boolean
  place: PlaceLike | null
}>()
const emit = defineEmits<{
  'update:modelValue': [value: boolean]
  saved: [
    payload: {
      hours: PlaceHours | null
      priceCentavos: number | null
      rating: number | null
      note: string | null
      photoFile: File | null
    }
  ]
}>()

const { t } = useI18n()

const DAYS: readonly DayKey[] = [
  'mon',
  'tue',
  'wed',
  'thu',
  'fri',
  'sat',
  'sun'
] as const

const open = computed({
  get: () => props.modelValue,
  set: v => emit('update:modelValue', v)
})

const hours = reactive(
  Object.fromEntries(DAYS.map(d => [d, { open: '', close: '' }])) as Record<
    DayKey,
    { open: string; close: string }
  >
)
const priceInput = ref<number | null>(null)
const rating = ref(0)
const noteText = ref('')
const photoInput = ref<HTMLInputElement | null>(null)
const photoFile = ref<File | null>(null)
const photoName = ref('')

const saving = ref(false)
const errorMsg = ref('')

// Reset when sheet opens so stale state from the last place doesn't leak.
watch(open, isOpen => {
  if (isOpen) {
    for (const d of DAYS) {
      hours[d] = { open: '', close: '' }
    }
    priceInput.value = null
    rating.value = 0
    noteText.value = ''
    photoFile.value = null
    photoName.value = ''
    if (photoInput.value) photoInput.value.value = ''
    errorMsg.value = ''
  }
})

function onPhotoChange(ev: Event) {
  const files = (ev.target as HTMLInputElement).files
  const f = files?.[0] ?? null
  photoFile.value = f
  photoName.value = f?.name ?? ''
}

function compileHours(): PlaceHours | null {
  const out: PlaceHours = {}
  let anyFilled = false
  for (const d of DAYS) {
    const { open: o, close: c } = hours[d]
    if (!o && !c) continue
    if (!o || !c) {
      errorMsg.value = t('mapa.addNote.hoursIncomplete')
      throw new Error('incomplete')
    }
    out[d] = [[o, c]]
    anyFilled = true
  }
  return anyFilled ? out : null
}

async function save() {
  errorMsg.value = ''
  let compiled: PlaceHours | null
  try {
    compiled = compileHours()
  } catch {
    return
  }

  saving.value = true
  const priceCentavos =
    typeof priceInput.value === 'number' && priceInput.value >= 0
      ? Math.round(priceInput.value * 100)
      : null

  emit('saved', {
    hours: compiled,
    priceCentavos,
    rating: rating.value || null,
    note: noteText.value.trim() || null,
    photoFile: photoFile.value
  })
  saving.value = false
  open.value = false
}
</script>

<style scoped lang="scss">
.apn-sheet {
  width: 100%;
  max-height: 85vh;
  overflow-y: auto;
  background: var(--gala-papel);
  border-radius: 22px 22px 0 0;
  padding: 10px 20px calc(24px + env(safe-area-inset-bottom, 0px));
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.apn-handle {
  width: 36px;
  height: 4px;
  border-radius: 2px;
  background: var(--gala-card-border);
  align-self: center;
}

.apn-header {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.apn-title {
  font-family: var(--gala-font-title);
  font-size: 1.125rem;
  font-weight: 700;
  color: var(--gala-tinta);
  margin: 0;
}

.apn-place {
  font-size: 0.8125rem;
  color: var(--gala-muted);
  margin: 0;
}

.apn-section {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.apn-section__title {
  font-family: var(--gala-font-ui);
  font-size: 0.9375rem;
  font-weight: 700;
  color: var(--gala-tinta);
  margin: 0;
}

.apn-section__hint {
  font-size: 0.75rem;
  color: var(--gala-muted);
  margin: 0;
}

.apn-label {
  font-size: 0.75rem;
  font-weight: 700;
  color: var(--gala-muted);
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.apn-row {
  display: grid;
  grid-template-columns: 56px 1fr 16px 1fr;
  align-items: center;
  gap: 6px;
  min-height: 44px;
}

.apn-day {
  font-size: 0.8125rem;
  font-weight: 700;
  color: var(--gala-tinta);
}

.apn-time,
.apn-input {
  min-height: 44px;
  border: 1px solid var(--gala-card-border);
  border-radius: 10px;
  padding: 0 10px;
  font-family: var(--gala-font-ui);
  font-size: 0.9375rem;
  color: var(--gala-tinta);
  background: #fff;
  box-sizing: border-box;
  width: 100%;

  &:focus {
    outline: 2px solid var(--gala-dagat);
    outline-offset: -2px;
  }
}

.apn-textarea {
  min-height: 72px;
  padding: 10px;
  resize: vertical;
  font-family: var(--gala-font-ui);
}

.apn-dash {
  color: var(--gala-muted);
  text-align: center;
}

.apn-rating {
  display: flex;
  gap: 4px;
}

.apn-star {
  width: 44px;
  height: 44px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: none;
  border: none;
  color: var(--gala-muted);
  cursor: pointer;

  &--on {
    color: var(--gala-araw);
  }
  &:focus-visible {
    outline: 2px solid var(--gala-dagat);
    outline-offset: 2px;
    border-radius: 6px;
  }

  .ms {
    font-size: 28px;
  }
}

.apn-file {
  font-family: var(--gala-font-ui);
  font-size: 0.8125rem;
  min-height: 44px;
}

.apn-note {
  font-size: 0.8125rem;
  color: var(--gala-muted);
  margin: 0;
}

.apn-error {
  font-size: 0.8125rem;
  color: var(--gala-danger-text);
  background: rgba(200, 64, 47, 0.08);
  border-radius: 8px;
  padding: 8px 12px;
  margin: 0;
}

.apn-actions {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding-top: 4px;
}
</style>
