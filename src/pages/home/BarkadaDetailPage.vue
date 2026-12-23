<template>
  <q-page class="bkd-page">
    <!-- Header -->
    <header class="bkd-header">
      <router-link to="/barkada" class="bkd-back" :aria-label="t('common.close')">
        <span class="ms ms--sm" aria-hidden="true">arrow_back</span>
      </router-link>
      <h1 class="bkd-header__title">{{ barkada?.name ?? '…' }}</h1>
    </header>

    <!-- Loading -->
    <div v-if="loading" class="bkd-state">
      <div v-for="i in 3" :key="i" class="bkd-skeleton" />
    </div>

    <!-- Error / not found -->
    <div v-else-if="!barkada" class="bkd-state bkd-state--center" role="alert">
      <span class="ms ms--lg" aria-hidden="true">error_outline</span>
      <p>{{ t('barkada.notFound') }}</p>
      <router-link to="/barkada" class="gala-btn gala-btn--outline">
        {{ t('common.close') }}
      </router-link>
    </div>

    <template v-else>
      <!-- Members section -->
      <section class="bkd-section" :aria-label="t('barkada.members', { n: barkada.member_count })">
        <div class="bkd-section-head">
          <h2 class="bkd-section-heading">{{ t('barkada.membersTitle') }}</h2>
          <span class="bkd-count">{{ barkada.member_count }}</span>
        </div>

        <ul class="bkd-member-list" role="list">
          <li
            v-for="m in barkada.members"
            :key="m.profile_id"
            class="bkd-member-row"
          >
            <MemberAvatar :name="m.display_name" size="sm" aria-hidden="true" />
            <span class="bkd-member-name">
              {{ m.profile_id === currentUserId ? `${m.display_name} (${t('expense.you')})` : m.display_name }}
            </span>
            <button
              v-if="m.profile_id === currentUserId"
              type="button"
              class="bkd-leave-btn"
              :disabled="removing === m.profile_id"
              @click="doLeave"
            >
              {{ removing === m.profile_id ? t('pera.addExpense.saving') : t('barkada.leave') }}
            </button>
          </li>
        </ul>
        <p v-if="removeError" class="bkd-error" role="alert">{{ removeError }}</p>
      </section>

      <!-- Past trips section -->
      <section class="bkd-section" :aria-label="t('barkada.pastTrips')">
        <h2 class="bkd-section-heading">{{ t('barkada.pastTrips') }}</h2>

        <p v-if="pastTrips.length === 0" class="bkd-empty-row">
          {{ t('barkada.noPastTrips') }}
        </p>

        <ul v-else class="bkd-trip-list" role="list">
          <li v-for="trip in pastTrips" :key="trip.id" class="bkd-trip-row">
            <router-link :to="`/trip/${trip.id}/byahe`" class="bkd-trip-link">
              <div class="bkd-trip-body">
                <p class="bkd-trip-name">{{ trip.name }}</p>
                <p class="bkd-trip-meta">
                  {{ trip.destination ?? t('barkada.noDestination') }} ·
                  {{ t(`trip.stage.${trip.stage}`) }}
                </p>
              </div>
              <span class="ms ms--sm bkd-trip-chev" aria-hidden="true">chevron_right</span>
            </router-link>
          </li>
        </ul>
      </section>
    </template>
  </q-page>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { useBarkadas } from '@/composables/useBarkadas'
import { useAuthStore } from '@/stores/auth'
import MemberAvatar from '@/components/MemberAvatar.vue'

const { t } = useI18n()
const route = useRoute()
const router = useRouter()
const authStore = useAuthStore()

const barkadaId = route.params['id'] as string
const currentUserId = computed(() => authStore.user?.id ?? '')

const { barkadas, pastTrips, listBarkadas, removeMember, listPastTrips } = useBarkadas()

const loading = ref(true)
const removing = ref<string | null>(null)
const removeError = ref('')

const barkada = computed(() => barkadas.value.find((b) => b.id === barkadaId) ?? null)

onMounted(async () => {
  await Promise.all([listBarkadas(), listPastTrips(barkadaId)])
  loading.value = false
})

async function doLeave() {
  if (!authStore.user) return
  if (!window.confirm(t('barkada.leaveConfirm'))) return
  removing.value = authStore.user.id
  removeError.value = ''
  const ok = await removeMember(barkadaId, authStore.user.id)
  removing.value = null
  if (!ok) { removeError.value = t('barkada.leaveError'); return }
  await router.push('/barkada')
}
</script>

<style scoped lang="scss">
.bkd-page {
  padding: 16px 16px calc(80px + env(safe-area-inset-bottom, 0px));
  background: var(--gala-papel);
  min-height: 100%;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

// ── Header ─────────────────────────────────────────────────────────────
.bkd-header {
  display: flex;
  align-items: center;
  gap: 8px;
}

.bkd-back {
  width: 44px;
  height: 44px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: none;
  border: none;
  color: var(--gala-tinta);
  text-decoration: none;
  border-radius: 50%;
  flex-shrink: 0;
  -webkit-tap-highlight-color: transparent;

  &:focus-visible { outline: 2px solid var(--gala-dagat); outline-offset: 2px; }
}

.bkd-header__title {
  flex: 1;
  font-family: var(--gala-font-title);
  font-size: 1.5rem;
  font-weight: 800;
  letter-spacing: -0.03em;
  color: var(--gala-tinta);
  margin: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

// ── Sections ─────────────────────────────────────────────────────────
.bkd-section {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.bkd-section-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
}

.bkd-section-heading {
  font-family: var(--gala-font-ui);
  font-size: 0.75rem;
  font-weight: 700;
  color: var(--gala-muted);
  text-transform: uppercase;
  letter-spacing: 0.05em;
  margin: 0;
}

.bkd-count {
  font-family: var(--gala-font-money);
  font-size: 0.8125rem;
  color: var(--gala-muted);
}

// ── Members ───────────────────────────────────────────────────────────
.bkd-member-list,
.bkd-trip-list {
  list-style: none;
  margin: 0;
  padding: 0;
  background: #fff;
  border: 1px solid var(--gala-card-border);
  border-radius: 14px;
  overflow: hidden;
}

.bkd-member-row {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 14px;
  min-height: 52px;
  border-bottom: 1px solid var(--gala-card-border);

  &:last-child { border-bottom: none; }
}

.bkd-member-name {
  flex: 1;
  font-family: var(--gala-font-ui);
  font-size: 0.9375rem;
  color: var(--gala-tinta);
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.bkd-leave-btn {
  font-family: var(--gala-font-ui);
  font-size: 0.75rem;
  font-weight: 700;
  color: var(--gala-danger-text);
  background: none;
  border: 1px solid rgba(200, 64, 47, 0.3);
  border-radius: 99px;
  padding: 4px 12px;
  min-height: 32px;
  cursor: pointer;
  flex-shrink: 0;
  -webkit-tap-highlight-color: transparent;

  &:disabled { opacity: 0.4; cursor: not-allowed; }
  &:focus-visible { outline: 2px solid var(--gala-dagat); outline-offset: 2px; }
}

.bkd-error {
  font-size: 0.8125rem;
  color: var(--gala-danger-text);
  background: rgba(200, 64, 47, 0.08);
  border-radius: 8px;
  padding: 8px 12px;
  margin: 0;
}

// ── Past trips ─────────────────────────────────────────────────────
.bkd-empty-row {
  font-size: 0.875rem;
  color: var(--gala-muted);
  margin: 0;
  padding: 10px 14px;
  background: #fff;
  border: 1px solid var(--gala-card-border);
  border-radius: 14px;
}

.bkd-trip-row { border-bottom: 1px solid var(--gala-card-border); &:last-child { border-bottom: none; } }

.bkd-trip-link {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 14px;
  min-height: 60px;
  text-decoration: none;
  color: inherit;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;

  &:focus-visible { outline: 2px solid var(--gala-dagat); outline-offset: -2px; }
}

.bkd-trip-body { flex: 1; min-width: 0; }

.bkd-trip-name {
  font-family: var(--gala-font-ui);
  font-size: 0.9375rem;
  font-weight: 700;
  color: var(--gala-tinta);
  margin: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.bkd-trip-meta {
  font-size: 0.75rem;
  color: var(--gala-muted);
  margin: 2px 0 0;
}

.bkd-trip-chev { color: var(--gala-muted); flex-shrink: 0; }

// ── Skeletons / states ─────────────────────────────────────────────
.bkd-state {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.bkd-state--center {
  align-items: center;
  justify-content: center;
  text-align: center;
  color: var(--gala-muted);
  padding: 32px 16px;

  .ms { font-size: 48px !important; opacity: 0.5; }
  p { font-size: 0.875rem; margin: 0; }
}

.bkd-skeleton {
  height: 60px;
  border-radius: 14px;
  background: linear-gradient(90deg, var(--gala-card-border) 25%, var(--gala-papel) 50%, var(--gala-card-border) 75%);
  background-size: 200% 100%;
  animation: shimmer 1.4s infinite;
}
@keyframes shimmer {
  0%   { background-position: 200% 0; }
  100% { background-position: -200% 0; }
}
@media (prefers-reduced-motion: reduce) {
  .bkd-skeleton { animation: none; background: var(--gala-card-border); }
}
</style>
