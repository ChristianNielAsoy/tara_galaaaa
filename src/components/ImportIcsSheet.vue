<template>
  <q-dialog v-model="visible">
    <q-card class="ics-sheet" role="dialog" :aria-label="t('importIcs.title')">
      <div class="ics-sheet__handle" aria-hidden="true" />
      <h2 class="ics-sheet__title">{{ t('importIcs.title') }}</h2>
      <p class="ics-sheet__sub">{{ t('importIcs.subtitle') }}</p>

      <!-- Upload or paste -->
      <div class="ics-input-row">
        <label class="gala-btn gala-btn--outline ics-upload">
          <span class="ms ms--sm" aria-hidden="true">upload_file</span>
          {{ t('importIcs.upload') }}
          <input
            type="file"
            accept=".ics,text/calendar"
            class="ics-upload__input"
            @change="handleFile"
          />
        </label>
      </div>

      <div class="ics-field">
        <label class="ics-label" for="ics-paste">{{
          t('importIcs.pasteLabel')
        }}</label>
        <textarea
          id="ics-paste"
          v-model="source"
          class="gala-input ics-textarea"
          rows="6"
          :placeholder="t('importIcs.pastePlaceholder')"
          :disabled="parsing || importing"
        />
      </div>

      <button
        type="button"
        class="gala-btn gala-btn--outline"
        :disabled="!source.trim() || parsing"
        @click="runParse"
      >
        {{ parsing ? t('importIcs.parsing') : t('importIcs.parse') }}
      </button>

      <!-- Parsed events (editable list) -->
      <section v-if="events.length > 0" class="ics-events">
        <h3 class="ics-events__title">
          {{ t('importIcs.foundN', { n: events.length }) }}
        </h3>
        <ul class="ics-list" role="list">
          <li v-for="(ev, i) in events" :key="i" class="ics-row">
            <label class="ics-row__pick">
              <input
                v-model="picked[i]"
                type="checkbox"
                class="ics-check"
                :disabled="importing"
              />
            </label>
            <div class="ics-row__body">
              <input
                v-model="events[i].summary"
                type="text"
                class="gala-input ics-row__name"
                :aria-label="t('importIcs.summary')"
                :disabled="importing"
              />
              <div class="ics-row__meta">
                <span class="ms ms--sm" aria-hidden="true">event</span>
                <span>{{ formatIsoDate(ev.startIso, ev.dateOnly) }}</span>
                <template v-if="ev.location">
                  <span class="ms ms--sm" aria-hidden="true">place</span>
                  <span>{{ ev.location }}</span>
                </template>
              </div>
            </div>
          </li>
        </ul>
      </section>

      <p v-for="err in parseErrors" :key="err" class="ics-warn" role="status">{{
        err
      }}</p>
      <p v-if="importError" class="ics-err" role="alert">{{ importError }}</p>

      <div class="ics-sheet__actions">
        <button
          type="button"
          class="gala-btn gala-btn--outline"
          :disabled="importing"
          @click="visible = false"
        >
          {{ t('common.cancel') }}
        </button>
        <button
          type="button"
          class="gala-btn gala-btn--primary"
          :disabled="importing || pickedCount === 0"
          @click="commitImport"
        >
          {{
            importing
              ? t('importIcs.importing')
              : t('importIcs.importN', { n: pickedCount })
          }}
        </button>
      </div>
    </q-card>
  </q-dialog>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { parseIcs, type ParsedIcsEvent } from '@/composables/parseIcs'

const props = defineProps<{
  modelValue: boolean
  tripId: string
}>()

const emit = defineEmits<{
  'update:modelValue': [boolean]
  imported: [ParsedIcsEvent[]]
}>()

const { t, locale } = useI18n()

const visible = computed({
  get: () => props.modelValue,
  set: v => emit('update:modelValue', v)
})

const source = ref('')
const parsing = ref(false)
const importing = ref(false)
const events = ref<ParsedIcsEvent[]>([])
const picked = ref<boolean[]>([])
const parseErrors = ref<string[]>([])
const importError = ref('')

const pickedCount = computed(() => picked.value.filter(Boolean).length)

watch(visible, open => {
  if (open) {
    source.value = ''
    events.value = []
    picked.value = []
    parseErrors.value = []
    importError.value = ''
  }
})

async function handleFile(e: Event) {
  const input = e.target as HTMLInputElement
  const file = input.files?.[0]
  if (!file) return
  source.value = await file.text()
  await runParse()
}

async function runParse() {
  parsing.value = true
  const { events: parsed, errors } = parseIcs(source.value)
  events.value = parsed
  picked.value = parsed.map(() => true)
  parseErrors.value = errors
  parsing.value = false
}

async function commitImport() {
  importError.value = ''
  importing.value = true
  const chosen = events.value.filter((_, i) => picked.value[i])
  try {
    emit('imported', chosen)
    visible.value = false
  } catch (e) {
    importError.value = (e as Error).message || t('importIcs.errGeneric')
  } finally {
    importing.value = false
  }
}

function formatIsoDate(iso: string, dateOnly: boolean): string {
  try {
    const d = new Date(dateOnly ? iso + 'T00:00:00' : iso)
    if (dateOnly) {
      return d.toLocaleDateString(locale.value, {
        weekday: 'short',
        month: 'short',
        day: 'numeric'
      })
    }
    return d.toLocaleString(locale.value, {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit'
    })
  } catch {
    return iso
  }
}
</script>

<style scoped lang="scss">
.ics-sheet {
  border-radius: 22px !important;
  padding: 10px 20px calc(24px + env(safe-area-inset-bottom, 0px));
  background: var(--gala-papel);
  display: flex;
  flex-direction: column;
  gap: 10px;
  max-height: 90vh;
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
    margin: 0;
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

.ics-input-row {
  display: flex;
  gap: 8px;
}

.ics-upload {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  cursor: pointer;
  min-height: 44px;
  flex: 1;

  &__input {
    position: absolute;
    width: 1px;
    height: 1px;
    opacity: 0;
    pointer-events: none;
  }
}

.ics-field {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.ics-label {
  font-size: 0.8125rem;
  font-weight: 600;
  color: var(--gala-tinta);
}

.ics-textarea {
  font-family: var(--gala-font-money);
  font-size: 0.75rem;
  min-height: 96px;
  resize: vertical;
}

.ics-events {
  display: flex;
  flex-direction: column;
  gap: 6px;

  &__title {
    font-family: var(--gala-font-title);
    font-size: 0.9375rem;
    font-weight: 700;
    color: var(--gala-tinta);
    margin: 4px 0 0;
  }
}

.ics-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.ics-row {
  display: flex;
  gap: 10px;
  padding: 8px 10px;
  background: #fff;
  border: 1px solid var(--gala-card-border);
  border-radius: 10px;

  &__pick {
    display: flex;
    align-items: flex-start;
    padding-top: 10px;
    min-width: 32px;
  }

  &__body {
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 4px;
    min-width: 0;
  }

  &__name {
    font-weight: 600;
    font-size: 0.9375rem;
  }

  &__meta {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 4px 8px;
    font-size: 0.75rem;
    color: var(--gala-muted);

    .ms {
      font-size: 14px !important;
    }
  }
}

.ics-check {
  width: 20px;
  height: 20px;
  accent-color: var(--gala-jeep);
}

.ics-warn {
  font-size: 0.75rem;
  color: var(--gala-muted);
  background: rgba(242, 178, 27, 0.14);
  border-radius: 6px;
  padding: 6px 10px;
  margin: 0;
}

.ics-err {
  font-size: 0.8125rem;
  color: var(--gala-danger-text);
  background: rgba(200, 64, 47, 0.08);
  border-radius: 8px;
  padding: 8px 12px;
  margin: 0;
}
</style>
