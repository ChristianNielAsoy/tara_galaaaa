<template>
  <div class="collect-stage">
    <section class="collect-section">
      <h2 class="collect-heading">{{ t('collect.title') }}</h2>

      <!-- No fund set up -->
      <template v-if="!loading && !ambagan">
        <div class="collect-empty-pad">
          <GEmptyState
            icon="savings"
            :title="t('empty.ambagan.title')"
            :body="t('empty.ambagan.body')"
          />
        </div>
      </template>

      <!-- Loading -->
      <div v-else-if="loading" class="plan-skeleton" />

      <!-- Fund status -->
      <template v-else-if="ambagan">
        <div class="collect-card">
          <!-- Overall progress -->
          <div class="collect-progress">
            <div class="collect-progress__amounts">
              <span class="collect-progress__collected">{{
                formatPHP(totalCollected)
              }}</span>
              <span class="collect-progress__sep">/</span>
              <span class="collect-progress__target">{{
                formatPHP(ambagan.target_centavos)
              }}</span>
            </div>
            <q-linear-progress
              :value="Math.min(collectedRatio, 1)"
              class="collect-progress__bar"
              :color="collectedRatio >= 1 ? 'green-7' : 'amber-7'"
              track-color="grey-3"
              rounded
              size="10px"
            />
            <p class="collect-progress__label">
              <span v-if="collectedRatio >= 1" class="collect-progress__done">
                {{ t('collect.paid') }} ✓
              </span>
              <span v-else>
                {{ t('plan.ambagan.remaining') }}:
                {{
                  formatPHP(
                    Math.max(0, ambagan.target_centavos - totalCollected)
                  )
                }}
              </span>
            </p>
          </div>

          <!-- Per-member status -->
          <h3 class="collect-subheading">{{ t('collect.status') }}</h3>
          <ul class="collect-member-list" role="list">
            <li
              v-for="row in memberStatus"
              :key="row.profile_id"
              class="collect-member-row"
            >
              <MemberAvatar
                :name="row.display_name"
                size="sm"
                aria-hidden="true"
              />
              <div class="collect-member-info">
                <span class="collect-member-name">
                  {{
                    row.profile_id === currentUserId
                      ? `${row.display_name} (${t('expense.you')})`
                      : row.display_name
                  }}
                </span>
                <span class="collect-member-amount">
                  {{ formatPHP(row.paid) }}
                  <span v-if="perPerson" class="collect-member-target">
                    / {{ formatPHP(perPerson) }}
                  </span>
                </span>
              </div>
              <span
                v-if="row.status === 'paid'"
                class="collect-badge collect-badge--paid"
              >
                <span class="ms ms--sm" aria-hidden="true">check_circle</span>
                {{ t('collect.paid') }}
              </span>
              <span
                v-else-if="row.status === 'partial'"
                class="collect-badge collect-badge--partial"
              >
                {{ t('collect.partial') }}
              </span>
              <span v-else class="collect-badge collect-badge--pending">
                {{ t('collect.notPaid') }}
              </span>
            </li>
          </ul>

          <!-- Add contribution (quick) -->
          <button
            type="button"
            class="collect-add-btn"
            @click="showAddContrib = true"
          >
            <span class="ms ms--sm" aria-hidden="true">add</span>
            {{ t('plan.ambagan.addContrib') }}
          </button>
        </div>
      </template>
    </section>

    <!-- Add contribution bottom sheet -->
    <q-dialog v-model="showAddContrib">
      <div
        class="collect-sheet"
        role="dialog"
        :aria-label="t('plan.ambagan.addContrib')"
      >
        <div class="collect-sheet__handle" aria-hidden="true" />
        <h2 class="collect-sheet__heading">{{
          t('plan.ambagan.addContrib')
        }}</h2>

        <label class="collect-label" for="c-amount">{{
          t('collect.amount')
        }}</label>
        <input
          id="c-amount"
          v-model.number="contribForm.amountPesos"
          type="number"
          class="collect-input"
          min="0"
          step="1"
          inputmode="numeric"
        />

        <label class="collect-label" for="c-who">{{
          t('collect.whoPaid')
        }}</label>
        <select
          id="c-who"
          v-model="contribForm.profileId"
          class="collect-select"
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

        <p v-if="contribError" class="collect-error" role="alert">{{
          contribError
        }}</p>

        <div class="collect-sheet__actions">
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
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, reactive } from 'vue'
import { useI18n } from 'vue-i18n'
import { usePlan } from '@/composables/usePlan'
import type { Member } from '@/composables/useMembers'
import { formatPHP } from '@/composables/useCurrency'
import MemberAvatar from '@/components/MemberAvatar.vue'
import GEmptyState from '@/components/g/GEmptyState.vue'

type MemberStatus = 'paid' | 'partial' | 'pending'

const props = defineProps<{
  tripId: string
  members: Member[]
  currentUserId: string
}>()

const { t } = useI18n()
const { ambagan, contributions, loadAmbagan, addContribution } = usePlan()

const loading = ref(false)
const showAddContrib = ref(false)
const contribSaving = ref(false)
const contribError = ref('')
const contribForm = reactive({ amountPesos: 0, profileId: props.currentUserId })

const totalCollected = computed(() =>
  contributions.value.reduce((sum, c) => sum + c.amount_centavos, 0)
)

const collectedRatio = computed(() =>
  ambagan.value ? totalCollected.value / ambagan.value.target_centavos : 0
)

const perPerson = computed(() => ambagan.value?.per_person_centavos ?? null)

interface MemberStatusRow {
  profile_id: string
  display_name: string
  paid: number
  status: MemberStatus
}

const memberStatus = computed<MemberStatusRow[]>(() => {
  return props.members.map(m => {
    const paid = contributions.value
      .filter(c => c.profile_id === m.profile_id)
      .reduce((sum, c) => sum + c.amount_centavos, 0)

    let status: MemberStatus = 'pending'
    if (perPerson.value) {
      if (paid >= perPerson.value) status = 'paid'
      else if (paid > 0) status = 'partial'
    } else {
      if (paid > 0) status = 'paid'
    }

    return {
      profile_id: m.profile_id,
      display_name: m.display_name,
      paid,
      status
    }
  })
})

onMounted(async () => {
  loading.value = true
  await loadAmbagan(props.tripId)
  loading.value = false
})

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
    contribError.value = t('collect.contribError')
    return
  }
  showAddContrib.value = false
  contribForm.amountPesos = 0
}
</script>

<style scoped lang="scss">
.collect-stage {
  display: flex;
  flex-direction: column;
  gap: 0;
  padding-bottom: 24px;
}

.collect-section {
  padding: 16px 20px 0;
}

.collect-heading {
  font-family: var(--gala-font-title);
  font-size: 1rem;
  font-weight: 700;
  color: var(--gala-tinta);
  margin: 0 0 12px;
}

.collect-subheading {
  font-size: 0.75rem;
  font-weight: 700;
  color: var(--gala-muted);
  text-transform: uppercase;
  letter-spacing: 0.05em;
  margin: 8px 0 4px;
}

// phase 2.6 — GEmptyState host for the Ambagan empty state. Button is
// omitted because setup lives in the Plan stage (see note in .vue top).
.collect-empty-pad {
  padding: 8px 0 16px;
}

.collect-empty {
  text-align: center;
  color: var(--gala-muted);
  padding: 24px 12px;
  background: #fff;
  border: 1px solid var(--gala-card-border);
  border-radius: 14px;

  &__icon {
    font-size: 48px !important;
    opacity: 0.5;
    display: block;
    margin-bottom: 6px;
  }
  p {
    font-size: 0.875rem;
    margin: 0;
  }
}

.plan-skeleton {
  height: 160px;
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
  .plan-skeleton {
    animation: none;
    background: var(--gala-card-border);
  }
}

.collect-card {
  background: #fff;
  border: 1px solid var(--gala-card-border);
  border-radius: 14px;
  padding: 14px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.collect-progress {
  display: flex;
  flex-direction: column;
  gap: 6px;

  &__amounts {
    display: flex;
    align-items: baseline;
    gap: 4px;
    font-family: var(--gala-font-money);
  }

  &__collected {
    font-size: 1.5rem;
    font-weight: 700;
    color: var(--gala-tinta);
  }

  &__sep {
    color: var(--gala-muted);
    font-size: 1.125rem;
  }

  &__target {
    font-size: 1rem;
    color: var(--gala-muted);
  }

  &__bar {
    border-radius: 99px;
  }

  &__label {
    font-size: 0.8125rem;
    color: var(--gala-muted);
    margin: 0;
  }

  &__done {
    color: var(--gala-dahon-text);
    font-weight: 600;
  }
}

.collect-member-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 0;
}

.collect-member-row {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 0;
  border-top: 1px solid var(--gala-card-border);
  min-height: 52px;

  &:first-child {
    border-top: none;
  }
}

.collect-member-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.collect-member-name {
  font-size: 0.9375rem;
  font-weight: 500;
  color: var(--gala-tinta);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.collect-member-amount {
  font-family: var(--gala-font-money);
  font-size: 0.8125rem;
  color: var(--gala-muted);
}

.collect-member-target {
  opacity: 0.6;
}

.collect-badge {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  font-size: 0.75rem;
  font-weight: 700;
  padding: 3px 10px;
  border-radius: 99px;
  flex-shrink: 0;

  &--paid {
    background: rgba(46, 139, 87, 0.12);
    color: var(--gala-dahon-text);
  }
  &--partial {
    background: rgba(242, 178, 27, 0.15);
    color: #7a5500;
  }
  &--pending {
    background: var(--gala-card-border);
    color: var(--gala-muted);
  }
}

.collect-add-btn {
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
  align-self: flex-start;
  -webkit-tap-highlight-color: transparent;
  &:focus-visible {
    outline: 2px solid var(--gala-dagat);
    outline-offset: 2px;
    border-radius: 4px;
  }
}

// ── Sheet ─────────────────────────────────────────────────────────────────────

.collect-sheet {
  width: 100%;
  border-radius: 22px !important;
  padding: 10px 20px calc(24px + env(safe-area-inset-bottom, 0px));
  background: var(--gala-papel);
  display: flex;
  flex-direction: column;
  gap: 10px;
  max-height: 85vh;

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

.collect-label {
  font-size: 0.75rem;
  font-weight: 700;
  color: var(--gala-muted);
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.collect-input,
.collect-select {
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

.collect-select {
  appearance: none;
}

.collect-error {
  font-size: 0.8125rem;
  color: var(--gala-danger-text);
  background: rgba(200, 64, 47, 0.08);
  border-radius: 8px;
  padding: 8px 12px;
  margin: 0;
}
</style>
