<template>
  <q-layout view="lHh lpr lFf">
    <q-page-container>
      <router-view />
    </q-page-container>

    <q-footer :style="{ padding: 0, border: 'none' }">
      <nav class="gala-tab-bar" :aria-label="t('nav.home')">
        <router-link to="/" class="gala-tab" exact :aria-label="t('nav.home')">
          <span class="ms" aria-hidden="true">home</span>
          <span class="gala-tab-label">{{ t('nav.home') }}</span>
        </router-link>

        <router-link to="/barkada" class="gala-tab" :aria-label="t('nav.barkada')">
          <span class="ms" aria-hidden="true">group</span>
          <span class="gala-tab-label">{{ t('nav.barkada') }}</span>
        </router-link>

        <button
          class="gala-tab-add"
          type="button"
          :aria-label="t('nav.add')"
          @click="openCreateTrip"
        >
          <span class="ms ms--lg" aria-hidden="true">add</span>
        </button>

        <router-link to="/inbox" class="gala-tab" :aria-label="t('nav.inbox')">
          <span class="ms" aria-hidden="true">inbox</span>
          <span class="gala-tab-label">{{ t('nav.inbox') }}</span>
        </router-link>

        <router-link to="/ako" class="gala-tab" :aria-label="t('nav.ako')">
          <span class="ms" aria-hidden="true">person</span>
          <span class="gala-tab-label">{{ t('nav.ako') }}</span>
        </router-link>
      </nav>
    </q-footer>

    <PwaInstallSheet />

    <GuestUpgradeSheet
      :model-value="showGuestUpgrade"
      @update:model-value="onGuestSheetToggle"
      @upgraded="onUpgraded"
    />

    <!-- Create trip bottom sheet -->
    <q-dialog v-model="showCreate" position="bottom" :maximized="false">
      <q-card class="create-sheet">
        <div class="create-sheet__handle" aria-hidden="true" />

        <h2 class="create-sheet__title">{{ t('trip.create.title') }}</h2>

        <!-- 6a: horizontal template picker above the empty form -->
        <div class="tpl-picker" :aria-label="t('trip.templates.pickerAria')">
          <div class="tpl-picker__row" role="radiogroup" :aria-label="t('trip.templates.pickerAria')">
            <!-- Skeletons while loading -->
            <template v-if="tplLoading">
              <div
                v-for="i in 3"
                :key="`tpl-skel-${i}`"
                class="tpl-card tpl-card--skeleton"
                aria-hidden="true"
              />
            </template>

            <!-- Start blank card (always first, acts as the fallback) -->
            <button
              v-if="!tplLoading"
              type="button"
              class="tpl-card tpl-card--blank"
              :class="{ 'tpl-card--active': selectedTemplateId === null }"
              role="radio"
              :aria-checked="selectedTemplateId === null"
              :disabled="creating"
              @click="selectTemplate(null)"
            >
              <span class="ms tpl-card__icon" aria-hidden="true">add_box</span>
              <span class="tpl-card__name">{{ t('trip.templates.blank') }}</span>
              <span class="tpl-card__sub">{{ t('trip.templates.blankSub') }}</span>
            </button>

            <!-- Template cards -->
            <button
              v-for="tpl in templates"
              :key="tpl.id"
              type="button"
              class="tpl-card"
              :class="{ 'tpl-card--active': selectedTemplateId === tpl.id }"
              :data-slug="tpl.slug"
              role="radio"
              :aria-checked="selectedTemplateId === tpl.id"
              :disabled="creating"
              @click="selectTemplate(tpl.id)"
            >
              <span class="tpl-card__gradient" aria-hidden="true" />
              <span class="tpl-card__days">{{ t('trip.templates.daysN', { n: tpl.days }) }}</span>
              <span class="tpl-card__name">{{ templateDisplayName(tpl) }}</span>
              <span class="tpl-card__sub">{{ tpl.destination }}</span>
            </button>
          </div>
          <p v-if="tplError" class="create-error" role="alert">{{ tplError }}</p>
        </div>

        <!-- Starts-on field (only required when a template is picked — the
             RPC seeds itinerary days starting from this date) -->
        <div v-if="selectedTemplateId" class="create-field">
          <label class="create-label" for="trip-starts-on">{{ t('trip.templates.startsOn') }}</label>
          <input
            id="trip-starts-on"
            v-model="form.startsOn"
            type="date"
            class="gala-input"
            :min="todayIso"
            :disabled="creating"
          />
          <p v-if="startsOnError" class="create-error" role="alert">{{ startsOnError }}</p>
        </div>

        <div class="create-field">
          <label class="create-label" for="trip-name">{{ t('trip.create.name') }}</label>
          <input
            id="trip-name"
            ref="nameInput"
            v-model="form.name"
            type="text"
            class="gala-input"
            :placeholder="t('trip.create.namePlaceholder')"
            :disabled="creating"
            maxlength="60"
            @keydown.enter="handleCreate"
          />
          <p v-if="nameError" class="create-error" role="alert">{{ nameError }}</p>
        </div>

        <div class="create-field">
          <label class="create-label" for="trip-destination">{{ t('trip.create.destination') }}</label>
          <input
            id="trip-destination"
            v-model="form.destination"
            type="text"
            class="gala-input"
            :placeholder="t('trip.create.destinationPlaceholder')"
            :disabled="creating"
            maxlength="80"
          />
        </div>

        <div class="create-field">
          <label class="create-label" for="trip-currency">{{ t('trip.create.currency') }}</label>
          <select id="trip-currency" v-model="form.currency" class="gala-input gala-select" :disabled="creating">
            <option value="PHP">PHP — Philippine Peso</option>
            <option value="USD">USD — US Dollar</option>
            <option value="SGD">SGD — Singapore Dollar</option>
            <option value="JPY">JPY — Japanese Yen</option>
          </select>
        </div>

        <div class="create-sheet__actions">
          <button
            type="button"
            class="gala-btn gala-btn--outline"
            :disabled="creating"
            @click="showCreate = false"
          >
            {{ t('trip.create.cancel') }}
          </button>
          <button
            type="button"
            class="gala-btn gala-btn--primary"
            :disabled="creating || !form.name.trim()"
            @click="handleCreate"
          >
            {{ creating ? t('trip.create.creating') : t('trip.create.cta') }}
          </button>
        </div>
      </q-card>
    </q-dialog>
  </q-layout>
</template>

<script setup lang="ts">
import { ref, reactive, provide, nextTick, onMounted } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRouter } from 'vue-router'
import { useTrips } from '@/composables/useTrips'
import { useAuthStore } from '@/stores/auth'
import { useTripTemplates, type TripTemplate } from '@/composables/useTripTemplates'
import PwaInstallSheet from '@/components/PwaInstallSheet.vue'
import GuestUpgradeSheet from '@/components/GuestUpgradeSheet.vue'

const { t, locale } = useI18n()
const router = useRouter()
const { createTrip, createError } = useTrips()

const showCreate = ref(false)
const creating = ref(false)
const nameError = ref('')
const startsOnError = ref('')
const nameInput = ref<HTMLInputElement | null>(null)

const todayIso = new Date().toISOString().slice(0, 10)
const form = reactive({ name: '', destination: '', currency: 'PHP', startsOn: todayIso })

// ── 6a: Templates ──────────────────────────────────────────────────────────
const { templates, loading: tplLoading, error: tplError, listOfficial, startFromTemplate } = useTripTemplates()
const selectedTemplateId = ref<string | null>(null)

function templateDisplayName(tpl: TripTemplate): string {
  return locale.value === 'fil' && tpl.name_fil ? tpl.name_fil : tpl.name_en
}

function selectTemplate(id: string | null) {
  selectedTemplateId.value = id
  const tpl = id ? templates.value.find((t2) => t2.id === id) : null
  if (tpl) {
    // Prefill destination; leave name blank so the user still chooses one.
    if (!form.destination.trim()) form.destination = tpl.destination
    if (!form.name.trim()) form.name = templateDisplayName(tpl)
  }
}

function openCreateTrip() {
  form.name = ''
  form.destination = ''
  form.currency = 'PHP'
  form.startsOn = todayIso
  nameError.value = ''
  startsOnError.value = ''
  selectedTemplateId.value = null
  showCreate.value = true
  // Load templates once per open; keep cached across opens if the composable
  // already has them.
  if (templates.value.length === 0) void listOfficial()
  nextTick(() => nameInput.value?.focus())
}

async function handleCreate() {
  nameError.value = ''
  startsOnError.value = ''
  if (!form.name.trim()) {
    nameError.value = t('trip.create.nameRequired')
    return
  }

  // 6a: template path — RPC seeds itinerary days + slots atomically. Requires
  // a non-past starts_on; createTrip() path skips the date.
  if (selectedTemplateId.value) {
    if (!form.startsOn) {
      startsOnError.value = t('trip.templates.startsOnRequired')
      return
    }
    creating.value = true
    const result = await startFromTemplate(
      selectedTemplateId.value,
      form.name,
      form.startsOn,
    )
    creating.value = false
    if (result.ok) {
      showCreate.value = false
      void router.push(`/trip/${result.tripId}/byahe`)
      return
    }
    if (result.reason === 'starts_on_in_past') {
      startsOnError.value = t('trip.templates.startsOnPast')
    } else if (result.reason === 'template_not_found') {
      nameError.value = t('trip.templates.notFound')
    } else if (result.reason === 'not_signed_in') {
      nameError.value = t('auth.signIn.error')
    } else {
      nameError.value = t('trip.templates.startError')
    }
    return
  }

  creating.value = true
  const trip = await createTrip(form.name, form.destination, form.currency)
  creating.value = false
  if (trip) {
    showCreate.value = false
    void router.push(`/trip/${trip.id}/byahe`)
  } else {
    nameError.value = createError.value || t('trip.create.nameRequired')
  }
}

provide('openCreateTrip', openCreateTrip)

// ── Guest → account upgrade prompt ─────────────────────────────────────────
// Trigger: anon user with recorded trips and hasn't been prompted in 7 days.
const authStore = useAuthStore()
const showGuestUpgrade = ref(false)
const GUEST_UPGRADE_KEY = 'gala.guestUpgrade.dismissedAt'

function isAnonUser(): boolean {
  // Supabase anon users have `is_anonymous` set; fall back to no email as a signal.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const u = authStore.user as any
  return !!u && (u.is_anonymous === true || (!u.email && !!u.id))
}

function shouldPromptUpgrade(): boolean {
  if (!isAnonUser()) return false
  const dismissed = Number(localStorage.getItem(GUEST_UPGRADE_KEY) ?? 0)
  const sevenDays = 7 * 24 * 60 * 60 * 1000
  return Date.now() - dismissed > sevenDays
}

function onUpgraded() {
  localStorage.setItem(GUEST_UPGRADE_KEY, String(Date.now()))
}

function onGuestSheetToggle(open: boolean) {
  showGuestUpgrade.value = open
  if (!open) localStorage.setItem(GUEST_UPGRADE_KEY, String(Date.now()))
}

onMounted(() => {
  // Defer so we don't collide with the PWA install prompt on first paint
  setTimeout(() => {
    if (shouldPromptUpgrade()) showGuestUpgrade.value = true
  }, 2500)
})
</script>

<style scoped lang="scss">
.create-sheet {
  border-radius: 24px 24px 0 0 !important;
  padding: 12px 20px 32px;
  background: var(--gala-papel);
  display: flex;
  flex-direction: column;
  gap: 16px;
  max-height: 90vh;
  overflow-y: auto;
}

.create-sheet__handle {
  width: 36px;
  height: 4px;
  border-radius: 2px;
  background: var(--gala-card-border);
  align-self: center;
  margin-bottom: 4px;
}

.create-sheet__title {
  font-family: var(--gala-font-title);
  font-size: 1.375rem;
  font-weight: 700;
  color: var(--gala-tinta);
  margin: 0;
}

.create-field {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.create-label {
  font-size: 0.8125rem;
  font-weight: 600;
  color: var(--gala-tinta);
}

.create-error {
  font-size: 0.875rem;
  color: var(--gala-danger-text);
  margin: 0;
}

.gala-select {
  appearance: none;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24'%3E%3Cpath fill='%236B6458' d='M7 10l5 5 5-5z'/%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: right 12px center;
  padding-right: 36px;
  cursor: pointer;
}

.create-sheet__actions {
  display: flex;
  gap: 10px;
  margin-top: 4px;

  .gala-btn { flex: 1; }
}

// ── 6a: Template picker ───────────────────────────────────────────────────
.tpl-picker {
  margin: 0 -20px 4px;
}
.tpl-picker__row {
  display: flex;
  gap: 10px;
  padding: 4px 20px 8px;
  overflow-x: auto;
  scroll-snap-type: x mandatory;
  -webkit-overflow-scrolling: touch;
  scrollbar-width: none;

  &::-webkit-scrollbar { display: none; }
}

.tpl-card {
  position: relative;
  flex: 0 0 148px;
  min-height: 160px;
  padding: 12px;
  background: #fff;
  border: 1.5px solid var(--gala-card-border);
  border-radius: 14px;
  color: var(--gala-tinta);
  text-align: left;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  gap: 2px;
  cursor: pointer;
  overflow: hidden;
  scroll-snap-align: start;
  -webkit-tap-highlight-color: transparent;
  transition: border-color 0.12s, transform 0.12s;

  &:disabled { opacity: 0.5; cursor: not-allowed; }
  &:focus-visible { outline: 2px solid var(--gala-dagat); outline-offset: 2px; }

  &--active {
    border-color: var(--gala-tinta);
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
  }

  &--blank {
    background: var(--gala-papel);
    border-style: dashed;
    align-items: center;
    justify-content: center;
    text-align: center;

    .tpl-card__icon {
      font-size: 36px !important;
      color: var(--gala-muted);
      margin-bottom: 4px;
    }
  }

  &--skeleton {
    background: linear-gradient(90deg, var(--gala-papel), var(--gala-card-border), var(--gala-papel));
    background-size: 200% 100%;
    animation: tpl-shimmer 1.2s linear infinite;
    cursor: default;
  }

  &__gradient {
    position: absolute;
    inset: 0 0 56px 0;
    background: linear-gradient(135deg, var(--gala-araw) 0%, var(--gala-jeep) 100%);
    opacity: 0.85;
  }

  // Slug-specific tints so cards look different at a glance.
  &[data-slug="palawan-4d3n"] .tpl-card__gradient { background: linear-gradient(135deg, #2A6FBF 0%, #2E8B57 100%); }
  &[data-slug="baguio-weekend"] .tpl-card__gradient { background: linear-gradient(135deg, #2E8B57 0%, #22201C 100%); }
  &[data-slug="sagada-loop"] .tpl-card__gradient { background: linear-gradient(135deg, #6B6458 0%, #22201C 100%); }
  &[data-slug="siargao-chill"] .tpl-card__gradient { background: linear-gradient(135deg, #F2B21B 0%, #2A6FBF 100%); }

  &__days {
    position: absolute;
    top: 10px;
    left: 10px;
    font-size: 0.6875rem;
    font-weight: 700;
    padding: 2px 8px;
    border-radius: 99px;
    background: rgba(255, 255, 255, 0.92);
    color: var(--gala-tinta);
    letter-spacing: 0.04em;
  }

  &__name {
    position: relative;
    font-family: var(--gala-font-title);
    font-size: 0.9375rem;
    font-weight: 700;
    line-height: 1.15;
    color: var(--gala-tinta);
    background: #fff;
    padding: 4px 6px;
    margin: 0 -2px;
    border-radius: 6px;
  }

  &__sub {
    position: relative;
    font-size: 0.75rem;
    color: var(--gala-muted);
    padding: 0 6px;
  }
}

@keyframes tpl-shimmer {
  0% { background-position: 200% 0; }
  100% { background-position: -200% 0; }
}

@media (prefers-reduced-motion: reduce) {
  .tpl-card { transition: border-color 0.12s; }
  .tpl-card--skeleton { animation: none; }
}
</style>
