<template>
  <q-page class="bk-page">
    <!-- Header -->
    <header class="bk-header">
      <h1 class="bk-header__title">{{ t('barkada.title') }}</h1>
      <button
        type="button"
        class="bk-header__add"
        :aria-label="t('barkada.create')"
        @click="showCreate = true"
      >
        <span class="ms ms--sm" aria-hidden="true">add</span>
        {{ t('barkada.create') }}
      </button>
    </header>

    <!-- Loading -->
    <div v-if="loading && barkadas.length === 0" class="bk-state">
      <div v-for="i in 3" :key="i" class="bk-skeleton" />
    </div>

    <!-- Error -->
    <div v-else-if="error" class="bk-state bk-state--center" role="alert">
      <span class="ms ms--lg" aria-hidden="true">error_outline</span>
      <p>{{ error }}</p>
      <button
        type="button"
        class="gala-btn gala-btn--outline"
        @click="listBarkadas"
      >
        {{ t('common.tryAgain') }}
      </button>
    </div>

    <!-- Empty -->
    <div v-else-if="barkadas.length === 0" class="bk-empty-pad">
      <GEmptyState
        icon="groups"
        :title="t('empty.barkada.title')"
        :body="t('empty.barkada.body')"
      >
        <GButton variant="dark" icon-left="add" @click="showCreate = true">
          {{ t('empty.barkada.button') }}
        </GButton>
      </GEmptyState>
    </div>

    <!-- List -->
    <ul v-else class="bk-list" role="list">
      <li v-for="bk in barkadas" :key="bk.id" class="bk-item">
        <router-link :to="`/barkada/${bk.id}`" class="bk-item__link">
          <div class="bk-item__avatars" aria-hidden="true">
            <MemberAvatar
              v-for="m in bk.members.slice(0, 4)"
              :key="m.profile_id"
              :name="m.display_name"
              size="sm"
            />
            <span v-if="bk.member_count > 4" class="bk-item__more"
              >+{{ bk.member_count - 4 }}</span
            >
          </div>
          <div class="bk-item__body">
            <p class="bk-item__name">{{ bk.name }}</p>
            <p class="bk-item__meta">{{
              t('barkada.members', { n: bk.member_count })
            }}</p>
          </div>
          <span class="ms ms--sm bk-item__chev" aria-hidden="true"
            >chevron_right</span
          >
        </router-link>
      </li>
    </ul>

    <!-- Create sheet -->
    <q-dialog v-model="showCreate">
      <div class="bk-sheet" role="dialog" :aria-label="t('barkada.create')">
        <div class="bk-sheet__handle" aria-hidden="true" />
        <h2 class="bk-sheet__heading">{{ t('barkada.create') }}</h2>

        <label class="bk-label" for="bk-name">{{ t('barkada.name') }}</label>
        <input
          id="bk-name"
          v-model="newName"
          type="text"
          class="bk-input"
          :placeholder="t('barkada.namePlaceholder')"
          :disabled="creating"
          maxlength="40"
        />

        <label v-if="candidateMembers.length > 0" class="bk-label">{{
          t('barkada.addMembers')
        }}</label>
        <ul v-if="candidateMembers.length > 0" class="bk-cand-list" role="list">
          <li
            v-for="c in candidateMembers"
            :key="c.profile_id"
            class="bk-cand-row"
          >
            <input
              :id="`bk-cand-${c.profile_id}`"
              v-model="selectedMemberIds"
              type="checkbox"
              :value="c.profile_id"
              class="bk-cand-check"
            />
            <label :for="`bk-cand-${c.profile_id}`" class="bk-cand-label">
              <MemberAvatar
                :name="c.display_name"
                size="sm"
                aria-hidden="true"
              />
              <span>{{ c.display_name }}</span>
            </label>
          </li>
        </ul>

        <p v-if="createError" class="bk-error" role="alert">{{
          createError
        }}</p>

        <div class="bk-sheet__actions">
          <button
            type="button"
            class="gala-btn gala-btn--primary"
            :disabled="!newName.trim() || creating"
            @click="doCreate"
          >
            {{ creating ? t('pera.addExpense.saving') : t('barkada.create') }}
          </button>
          <button
            type="button"
            class="gala-btn gala-btn--ghost"
            :disabled="creating"
            @click="showCreate = false"
          >
            {{ t('common.close') }}
          </button>
        </div>
      </div>
    </q-dialog>
  </q-page>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useI18n } from 'vue-i18n'
import { useBarkadas } from '@/composables/useBarkadas'
import { useTrips } from '@/composables/useTrips'
import { useAuthStore } from '@/stores/auth'
import MemberAvatar from '@/components/MemberAvatar.vue'
import GEmptyState from '@/components/g/GEmptyState.vue'
import GButton from '@/components/g/GButton.vue'

const { t } = useI18n()
const authStore = useAuthStore()

const { barkadas, loading, error, listBarkadas, createBarkada } = useBarkadas()
const { trips, listTrips } = useTrips()

const showCreate = ref(false)
const newName = ref('')
const selectedMemberIds = ref<string[]>([])
const creating = ref(false)
const createError = ref('')

// Seed suggestions: people the user has shared a trip with, excluding self.
interface Candidate {
  profile_id: string
  display_name: string
}
const candidateMembers = computed<Candidate[]>(() => {
  const myId = authStore.user?.id
  const seen = new Map<string, string>()
  for (const trip of trips.value) {
    for (const m of trip.trip_members ?? []) {
      if (m.profile_id === myId) continue
      if (!seen.has(m.profile_id))
        seen.set(m.profile_id, m.profiles?.display_name ?? '?')
    }
  }
  return Array.from(seen.entries()).map(([profile_id, display_name]) => ({
    profile_id,
    display_name
  }))
})

onMounted(async () => {
  await Promise.all([listBarkadas(), listTrips()])
})

async function doCreate() {
  createError.value = ''
  creating.value = true
  const result = await createBarkada(newName.value, selectedMemberIds.value)
  creating.value = false
  if (!result) {
    createError.value = error.value || t('barkada.createError')
    return
  }
  showCreate.value = false
  newName.value = ''
  selectedMemberIds.value = []
}
</script>

<style scoped lang="scss">
.bk-page {
  padding: 20px 16px calc(80px + env(safe-area-inset-bottom, 0px));
  background: var(--gala-papel);
  min-height: 100%;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

// ── Header ─────────────────────────────────────────────────────────────
.bk-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.bk-header__title {
  font-family: var(--gala-font-title);
  font-size: 1.75rem;
  font-weight: 800;
  letter-spacing: -0.03em;
  color: var(--gala-tinta);
  margin: 0;
}

.bk-header__add {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-family: var(--gala-font-ui);
  font-size: 0.875rem;
  font-weight: 700;
  color: var(--gala-tinta);
  background: var(--gala-araw);
  border: 1.5px solid var(--gala-tinta);
  border-radius: 99px;
  padding: 0 14px;
  min-height: 44px;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
  &:focus-visible {
    outline: 2px solid var(--gala-dagat);
    outline-offset: 2px;
  }
}

// ── States ─────────────────────────────────────────────────────────────
// phase 2.6 — GEmptyState host for the empty state. Loading/error keep .bk-state.
.bk-empty-pad {
  padding: 24px 20px;
}

.bk-state {
  display: flex;
  flex-direction: column;
  gap: 10px;
  flex: 1;
}

.bk-state--center {
  align-items: center;
  justify-content: center;
  text-align: center;
  color: var(--gala-muted);

  .ms {
    font-size: 48px !important;
    opacity: 0.5;
  }
  p {
    margin: 0;
    font-size: 0.875rem;
  }
}

.bk-state__title {
  font-weight: 700;
  color: var(--gala-tinta);
}
.bk-state__hint {
  color: var(--gala-muted);
}

.bk-skeleton {
  height: 68px;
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
  .bk-skeleton {
    animation: none;
    background: var(--gala-card-border);
  }
}

// ── List ───────────────────────────────────────────────────────────────
.bk-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.bk-item__link {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 14px;
  background: #fff;
  border: 1px solid var(--gala-card-border);
  border-radius: 14px;
  text-decoration: none;
  color: inherit;
  min-height: 72px;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;

  &:focus-visible {
    outline: 2px solid var(--gala-dagat);
    outline-offset: 2px;
  }
}

.bk-item__avatars {
  display: flex;
  align-items: center;
  > * + * {
    margin-left: -8px;
  }
}

.bk-item__more {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background: var(--gala-card-border);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.6875rem;
  font-weight: 700;
  color: var(--gala-muted);
  margin-left: -8px;
}

.bk-item__body {
  flex: 1;
  min-width: 0;
}

.bk-item__name {
  font-family: var(--gala-font-ui);
  font-size: 0.9375rem;
  font-weight: 700;
  color: var(--gala-tinta);
  margin: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.bk-item__meta {
  font-size: 0.75rem;
  color: var(--gala-muted);
  margin: 2px 0 0;
}

.bk-item__chev {
  color: var(--gala-muted);
  flex-shrink: 0;
}

// ── Create sheet ─────────────────────────────────────────────────────
.bk-sheet {
  width: 100%;
  border-radius: 22px !important;
  padding: 10px 20px calc(24px + env(safe-area-inset-bottom, 0px));
  background: var(--gala-papel);
  display: flex;
  flex-direction: column;
  gap: 10px;
  max-height: 88vh;
  overflow-y: auto;

  &__handle {
    width: 36px;
    height: 4px;
    border-radius: 2px;
    background: var(--gala-card-border);
    align-self: center;
    margin-bottom: 2px;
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
}

.bk-label {
  font-size: 0.75rem;
  font-weight: 700;
  color: var(--gala-muted);
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.bk-input {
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

.bk-cand-list {
  list-style: none;
  margin: 0;
  padding: 0;
  background: #fff;
  border: 1px solid var(--gala-card-border);
  border-radius: 12px;
  overflow: hidden;
  max-height: 40vh;
  overflow-y: auto;
}

.bk-cand-row {
  display: flex;
  align-items: center;
  padding: 8px 12px;
  gap: 8px;
  border-bottom: 1px solid var(--gala-card-border);
  min-height: 48px;

  &:last-child {
    border-bottom: none;
  }
}

.bk-cand-check {
  width: 18px;
  height: 18px;
  flex-shrink: 0;
  accent-color: var(--gala-tinta);
}

.bk-cand-label {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 8px;
  font-family: var(--gala-font-ui);
  font-size: 0.9375rem;
  color: var(--gala-tinta);
  cursor: pointer;
  min-height: 44px;
}

.bk-error {
  font-size: 0.8125rem;
  color: var(--gala-danger-text);
  background: rgba(200, 64, 47, 0.08);
  border-radius: 8px;
  padding: 8px 12px;
  margin: 0;
}
</style>
