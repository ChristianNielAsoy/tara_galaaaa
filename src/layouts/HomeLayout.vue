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
import PwaInstallSheet from '@/components/PwaInstallSheet.vue'
import GuestUpgradeSheet from '@/components/GuestUpgradeSheet.vue'

const { t } = useI18n()
const router = useRouter()
const { createTrip, createError } = useTrips()

const showCreate = ref(false)
const creating = ref(false)
const nameError = ref('')
const nameInput = ref<HTMLInputElement | null>(null)

const form = reactive({ name: '', destination: '', currency: 'PHP' })

function openCreateTrip() {
  form.name = ''
  form.destination = ''
  form.currency = 'PHP'
  nameError.value = ''
  showCreate.value = true
  nextTick(() => nameInput.value?.focus())
}

async function handleCreate() {
  nameError.value = ''
  if (!form.name.trim()) {
    nameError.value = t('trip.create.nameRequired')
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
</style>
