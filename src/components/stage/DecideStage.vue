<template>
  <div class="decide-stage">
    <!-- RSVP card -->
    <section class="decide-section" :aria-label="t('decide.rsvp.title')">
      <h2 class="decide-heading">{{ t('decide.rsvp.title') }}</h2>

      <div class="rsvp-card">
        <div
          class="rsvp-options"
          role="group"
          :aria-label="t('decide.rsvp.update')"
        >
          <button
            v-for="status in RSVP_OPTIONS"
            :key="status.value"
            type="button"
            class="rsvp-btn"
            :class="{ 'rsvp-btn--active': myRsvp === status.value }"
            :aria-pressed="myRsvp === status.value"
            :disabled="rsvpSaving"
            @click="doSetRsvp(status.value)"
          >
            <span class="ms ms--sm" aria-hidden="true">{{ status.icon }}</span>
            {{ t(`decide.rsvp.${status.value}`) }}
          </button>
        </div>

        <div
          v-if="rsvpList.length > 1"
          class="rsvp-summary"
          :aria-label="t('decide.whosComing')"
        >
          <span
            v-for="entry in rsvpList"
            :key="entry.profile_id"
            class="rsvp-pill"
            :class="`rsvp-pill--${entry.rsvp}`"
          >
            {{
              entry.profile_id === currentUserId
                ? t('expense.you')
                : entry.display_name
            }}
          </span>
        </div>
      </div>
    </section>

    <!-- Cost estimator -->
    <section v-if="confirmedCount > 0" class="decide-section">
      <div class="cost-estimator">
        <span class="ms ms--sm cost-estimator__icon" aria-hidden="true"
          >calculate</span
        >
        <span class="cost-estimator__label">{{
          t('decide.costEstimator')
        }}</span>
        <span class="cost-estimator__value">
          {{ t('decide.confirmedCount', { n: confirmedCount }) }}
        </span>
      </div>
    </section>

    <!-- Polls -->
    <section class="decide-section" :aria-label="t('decide.polls.title')">
      <div class="decide-heading-row">
        <h2 class="decide-heading">{{ t('decide.polls.title') }}</h2>
        <button
          type="button"
          class="decide-add-btn"
          :aria-label="t('decide.polls.addPoll')"
          @click="showCreatePoll = true"
        >
          <span class="ms ms--sm" aria-hidden="true">add</span>
          {{ t('decide.polls.addPoll') }}
        </button>
      </div>

      <p v-if="loading" class="decide-loading" aria-busy="true">
        <span class="ms ms--sm" aria-hidden="true">hourglass_empty</span>
      </p>

      <p v-else-if="polls.length === 0" class="decide-empty">{{
        t('decide.polls.empty')
      }}</p>

      <div v-else class="poll-list">
        <div v-for="poll in polls" :key="poll.id" class="poll-card">
          <!-- Poll header -->
          <div class="poll-card__head">
            <span class="poll-type-chip poll-type-chip--{{ poll.type }}">
              {{ t(`decide.polls.type.${poll.type}`) }}
            </span>
            <span
              class="poll-status-chip"
              :class="`poll-status-chip--${poll.status}`"
            >
              {{ t(`decide.polls.status.${poll.status}`) }}
            </span>
            <button
              v-if="poll.status === 'open'"
              type="button"
              class="poll-action-btn"
              :aria-label="`${t('decide.polls.close')} — ${poll.question}`"
              @click="doClosePoll(poll.id)"
            >
              {{ t('decide.polls.close') }}
            </button>
          </div>

          <p class="poll-card__question">{{ poll.question }}</p>

          <!-- Options -->
          <ul class="poll-options-list" role="list">
            <li
              v-for="opt in poll.options"
              :key="opt.id"
              class="poll-option-row"
              :class="{
                'poll-option-row--winner': opt.is_winner,
                'poll-option-row--shortlisted':
                  opt.is_shortlisted && !opt.is_winner
              }"
            >
              <button
                type="button"
                class="poll-vote-btn"
                :class="{ 'poll-vote-btn--voted': opt.my_vote }"
                :aria-pressed="opt.my_vote"
                :disabled="poll.status !== 'open'"
                :aria-label="`${opt.label} — ${t('decide.polls.votes', { n: opt.vote_count }, opt.vote_count)}`"
                @click="doVote(poll, opt)"
              >
                <span class="ms ms--sm" aria-hidden="true">
                  {{ opt.my_vote ? 'check_circle' : 'radio_button_unchecked' }}
                </span>
              </button>

              <span class="poll-option-label">
                {{ opt.label }}
                <span
                  v-if="opt.is_winner"
                  class="poll-winner-badge"
                  :aria-label="t('decide.polls.winnerAria')"
                  >✓</span
                >
              </span>

              <span
                class="poll-vote-count"
                :aria-label="
                  t('decide.polls.votes', { n: opt.vote_count }, opt.vote_count)
                "
              >
                {{ opt.vote_count }}
              </span>

              <!-- Shortlist (organizer only — shown to all for now) -->
              <button
                v-if="poll.status === 'open'"
                type="button"
                class="poll-shortlist-btn"
                :class="{ 'poll-shortlist-btn--on': opt.is_shortlisted }"
                :aria-pressed="opt.is_shortlisted"
                :aria-label="
                  t(
                    opt.is_shortlisted
                      ? 'decide.polls.shortlisted'
                      : 'decide.polls.shortlist'
                  )
                "
                @click="doToggleShortlist(poll.id, opt)"
              >
                <span class="ms ms--sm" aria-hidden="true">
                  {{ opt.is_shortlisted ? 'bookmark' : 'bookmark_border' }}
                </span>
              </button>

              <!-- Decide winner (organizer only — shown to all for now) -->
              <button
                v-if="poll.status === 'open'"
                type="button"
                class="poll-decide-btn"
                :aria-label="`${t('decide.polls.decide')} — ${opt.label}`"
                @click="doDecide(poll.id, opt.id)"
              >
                {{ t('decide.polls.decide') }}
              </button>
            </li>
          </ul>

          <!-- Add option (open polls only) -->
          <div v-if="poll.status === 'open'" class="poll-add-option">
            <input
              v-model="newOptionLabel[poll.id]"
              type="text"
              class="poll-add-option__input"
              :placeholder="t('decide.polls.addOption')"
              :aria-label="t('decide.polls.addOption')"
              @keydown.enter.prevent="doAddOption(poll.id)"
            />
            <button
              type="button"
              class="poll-add-option__btn"
              :disabled="!newOptionLabel[poll.id]?.trim()"
              @click="doAddOption(poll.id)"
            >
              <span class="ms ms--sm" aria-hidden="true">add</span>
            </button>
          </div>
        </div>
      </div>
    </section>

    <!-- Create poll bottom sheet -->
    <q-dialog v-model="showCreatePoll">
      <div
        class="create-poll-sheet"
        role="dialog"
        :aria-label="t('decide.polls.addPoll')"
      >
        <div class="create-poll-sheet__handle" aria-hidden="true" />
        <h2 class="create-poll-sheet__heading">{{
          t('decide.polls.addPoll')
        }}</h2>

        <label class="decide-field-label" for="poll-question">{{
          t('decide.polls.question')
        }}</label>
        <input
          id="poll-question"
          v-model="createForm.question"
          type="text"
          class="decide-input"
          :placeholder="t('decide.polls.questionPlaceholder')"
          autocomplete="off"
        />

        <div class="decide-field-label">{{ t('decide.polls.typeLabel') }}</div>
        <div
          class="poll-type-row"
          role="group"
          :aria-label="t('decide.polls.typeAria')"
        >
          <button
            v-for="pt in POLL_TYPES"
            :key="pt"
            type="button"
            class="poll-type-btn"
            :class="{ 'poll-type-btn--active': createForm.type === pt }"
            :aria-pressed="createForm.type === pt"
            @click="createForm.type = pt"
          >
            {{ t(`decide.polls.type.${pt}`) }}
          </button>
        </div>

        <label class="decide-field-label">{{
          t('decide.polls.addOption')
        }}</label>
        <div
          v-for="(opt, idx) in createForm.options"
          :key="idx"
          class="create-poll-option-row"
        >
          <input
            v-model="createForm.options[idx]"
            type="text"
            class="decide-input decide-input--flex"
            :placeholder="t('decide.polls.optionPlaceholder', { n: idx + 1 })"
            :aria-label="t('decide.polls.optionPlaceholder', { n: idx + 1 })"
          />
          <button
            type="button"
            class="poll-rm-btn"
            :aria-label="t('decide.polls.removeOption', { n: idx + 1 })"
            @click="createForm.options.splice(idx, 1)"
          >
            <span class="ms ms--sm" aria-hidden="true">close</span>
          </button>
        </div>
        <button
          type="button"
          class="decide-add-option-btn"
          @click="createForm.options.push('')"
        >
          <span class="ms ms--sm" aria-hidden="true">add</span>
          {{ t('decide.polls.addOption') }}
        </button>

        <label class="decide-toggle-row">
          <span>{{ t('decide.polls.multiVote') }}</span>
          <input
            v-model="createForm.multiVote"
            type="checkbox"
            class="decide-toggle-input"
            role="switch"
          />
        </label>

        <p v-if="createError" class="decide-error" role="alert">{{
          createError
        }}</p>

        <div class="create-poll-sheet__actions">
          <button
            type="button"
            class="gala-btn gala-btn--primary"
            :disabled="!createForm.question.trim() || creating"
            @click="doCreatePoll"
          >
            {{ creating ? '…' : t('decide.polls.create') }}
          </button>
          <button
            type="button"
            class="gala-btn gala-btn--ghost"
            @click="showCreatePoll = false"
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
import { useDecide } from '@/composables/useDecide'
import type {
  Poll,
  PollOption,
  PollType,
  RsvpStatus
} from '@/composables/useDecide'

const props = defineProps<{
  tripId: string
  currentUserId: string
}>()

const { t } = useI18n()
const {
  polls,
  rsvpList,
  myRsvp,
  loading,
  loadRsvp,
  setRsvp,
  listPolls,
  createPoll,
  addPollOption,
  vote,
  unvote,
  toggleShortlist,
  decidePoll,
  closePoll
} = useDecide()

const RSVP_OPTIONS = [
  { value: 'interested' as RsvpStatus, icon: 'help_outline' },
  { value: 'going' as RsvpStatus, icon: 'thumb_up' },
  { value: 'confirmed' as RsvpStatus, icon: 'check_circle' }
]

const POLL_TYPES: PollType[] = ['destination', 'date', 'custom']

const rsvpSaving = ref(false)
const newOptionLabel = reactive<Record<string, string>>({})
const showCreatePoll = ref(false)
const creating = ref(false)
const createError = ref('')

const createForm = reactive({
  question: '',
  type: 'destination' as PollType,
  options: ['', ''],
  multiVote: false
})

const confirmedCount = computed(
  () => rsvpList.value.filter(r => r.rsvp === 'confirmed').length
)

onMounted(async () => {
  await Promise.all([loadRsvp(props.tripId), listPolls(props.tripId)])
})

async function doSetRsvp(status: RsvpStatus) {
  if (rsvpSaving.value) return
  rsvpSaving.value = true
  await setRsvp(props.tripId, status)
  rsvpSaving.value = false
}

async function doVote(poll: Poll, opt: PollOption) {
  if (opt.my_vote) {
    await unvote(poll.id, opt.id)
  } else {
    await vote(poll.id, opt.id)
  }
}

async function doToggleShortlist(pollId: string, opt: PollOption) {
  await toggleShortlist(pollId, opt.id, opt.is_shortlisted)
}

async function doDecide(pollId: string, optionId: string) {
  await decidePoll(pollId, optionId)
}

async function doClosePoll(pollId: string) {
  await closePoll(pollId)
}

async function doAddOption(pollId: string) {
  const label = newOptionLabel[pollId]?.trim()
  if (!label) return
  const ok = await addPollOption(pollId, label)
  if (ok) newOptionLabel[pollId] = ''
}

async function doCreatePoll() {
  createError.value = ''
  const question = createForm.question.trim()
  if (!question) return
  creating.value = true
  const opts = createForm.options.map(o => o.trim()).filter(Boolean)
  const result = await createPoll(
    props.tripId,
    question,
    createForm.type,
    opts,
    createForm.multiVote
  )
  creating.value = false
  if (!result) {
    createError.value = t('decide.polls.createError')
    return
  }
  showCreatePoll.value = false
  createForm.question = ''
  createForm.options = ['', '']
  createForm.type = 'destination'
  createForm.multiVote = false
}
</script>

<style scoped lang="scss">
.decide-stage {
  display: flex;
  flex-direction: column;
  gap: 0;
  padding-bottom: 24px;
}

.decide-section {
  padding: 16px 20px 0;
}

.decide-heading-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
}

.decide-heading {
  font-family: var(--gala-font-title);
  font-size: 1rem;
  font-weight: 700;
  color: var(--gala-tinta);
  margin: 0 0 12px;
}

.decide-heading-row .decide-heading {
  margin-bottom: 0;
}

.decide-add-btn {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-family: var(--gala-font-ui);
  font-size: 0.8125rem;
  font-weight: 700;
  color: var(--gala-dagat);
  background: none;
  border: none;
  cursor: pointer;
  min-height: 44px;
  padding: 0 4px;
  -webkit-tap-highlight-color: transparent;
  &:focus-visible {
    outline: 2px solid var(--gala-dagat);
    outline-offset: 2px;
    border-radius: 4px;
  }
}

.decide-loading,
.decide-empty {
  font-size: 0.875rem;
  color: var(--gala-muted);
  text-align: center;
  padding: 24px 0;
  margin: 0;
}

.decide-error {
  font-size: 0.8125rem;
  color: var(--gala-danger-text);
  background: rgba(200, 64, 47, 0.08);
  border-radius: 8px;
  padding: 8px 12px;
  margin: 0 0 8px;
}

// ── RSVP ──────────────────────────────────────────────────────────────────────

.rsvp-card {
  background: #fff;
  border: 1px solid var(--gala-card-border);
  border-radius: 14px;
  padding: 14px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.rsvp-options {
  display: flex;
  gap: 8px;
}

.rsvp-btn {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  font-family: var(--gala-font-ui);
  font-size: 0.75rem;
  font-weight: 600;
  color: var(--gala-muted);
  background: var(--gala-papel);
  border: 2px solid var(--gala-card-border);
  border-radius: 10px;
  cursor: pointer;
  min-height: 60px;
  padding: 8px 4px;
  -webkit-tap-highlight-color: transparent;
  transition:
    border-color 0.15s,
    color 0.15s,
    background 0.15s;

  &--active {
    border-color: var(--gala-dagat);
    color: var(--gala-dagat);
    background: rgba(42, 111, 191, 0.07);
  }
  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
  &:focus-visible {
    outline: 2px solid var(--gala-dagat);
    outline-offset: 2px;
  }
}

.rsvp-summary {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.rsvp-pill {
  font-size: 0.75rem;
  font-weight: 600;
  padding: 3px 10px;
  border-radius: 99px;
  color: var(--gala-muted);
  background: var(--gala-card-border);

  &--going {
    background: rgba(42, 111, 191, 0.12);
    color: var(--gala-dagat);
  }
  &--confirmed {
    background: rgba(46, 139, 87, 0.12);
    color: var(--gala-dahon-text);
  }
}

// ── Cost estimator ─────────────────────────────────────────────────────────────

.cost-estimator {
  display: flex;
  align-items: center;
  gap: 8px;
  background: rgba(242, 178, 27, 0.1);
  border-radius: 10px;
  padding: 10px 14px;
  font-size: 0.875rem;
  color: var(--gala-tinta);

  &__icon {
    color: var(--gala-araw);
    flex-shrink: 0;
  }
  &__label {
    flex: 1;
    font-weight: 600;
  }
  &__value {
    font-family: var(--gala-font-money);
    color: var(--gala-muted);
  }
}

// ── Polls ──────────────────────────────────────────────────────────────────────

.poll-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.poll-card {
  background: #fff;
  border: 1px solid var(--gala-card-border);
  border-radius: 14px;
  padding: 14px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.poll-card__head {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
}

.poll-type-chip {
  font-size: 0.6875rem;
  font-weight: 700;
  padding: 2px 8px;
  border-radius: 99px;
  background: var(--gala-card-border);
  color: var(--gala-muted);
}

.poll-status-chip {
  font-size: 0.6875rem;
  font-weight: 700;
  padding: 2px 8px;
  border-radius: 99px;

  &--open {
    background: rgba(42, 111, 191, 0.12);
    color: var(--gala-dagat);
  }
  &--closed {
    background: var(--gala-card-border);
    color: var(--gala-muted);
  }
  &--decided {
    background: rgba(46, 139, 87, 0.12);
    color: var(--gala-dahon-text);
  }
}

.poll-action-btn {
  margin-left: auto;
  font-family: var(--gala-font-ui);
  font-size: 0.75rem;
  font-weight: 700;
  color: var(--gala-muted);
  background: none;
  border: 1px solid var(--gala-card-border);
  border-radius: 99px;
  padding: 3px 10px;
  cursor: pointer;
  min-height: 32px;
  -webkit-tap-highlight-color: transparent;
  &:focus-visible {
    outline: 2px solid var(--gala-dagat);
    outline-offset: 2px;
  }
}

.poll-card__question {
  font-size: 0.9375rem;
  font-weight: 700;
  color: var(--gala-tinta);
  margin: 0;
}

.poll-options-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.poll-option-row {
  display: flex;
  align-items: center;
  gap: 8px;
  min-height: 44px;
  padding: 4px 0;
  border-top: 1px solid var(--gala-card-border);

  &:first-child {
    border-top: none;
  }
  &--winner {
    background: rgba(46, 139, 87, 0.05);
    border-radius: 8px;
    padding: 4px 6px;
  }
  &--shortlisted {
    background: rgba(242, 178, 27, 0.06);
    border-radius: 8px;
    padding: 4px 6px;
  }
}

.poll-vote-btn {
  width: 44px;
  height: 44px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: none;
  border: none;
  color: var(--gala-muted);
  cursor: pointer;
  flex-shrink: 0;
  -webkit-tap-highlight-color: transparent;

  &--voted {
    color: var(--gala-dagat);
  }
  &:disabled {
    opacity: 0.4;
    cursor: not-allowed;
  }
  &:focus-visible {
    outline: 2px solid var(--gala-dagat);
    outline-offset: 2px;
    border-radius: 50%;
  }
}

.poll-option-label {
  flex: 1;
  font-size: 0.9375rem;
  color: var(--gala-tinta);
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.poll-winner-badge {
  display: inline-block;
  color: var(--gala-dahon-text);
  font-weight: 700;
  margin-left: 4px;
}

.poll-vote-count {
  font-family: var(--gala-font-money);
  font-size: 0.875rem;
  color: var(--gala-muted);
  flex-shrink: 0;
  min-width: 24px;
  text-align: right;
}

.poll-shortlist-btn,
.poll-decide-btn {
  flex-shrink: 0;
  background: none;
  border: none;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
  &:focus-visible {
    outline: 2px solid var(--gala-dagat);
    outline-offset: 2px;
    border-radius: 4px;
  }
}

.poll-shortlist-btn {
  width: 44px;
  height: 44px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--gala-muted);
  &--on {
    color: var(--gala-araw);
  }
}

.poll-decide-btn {
  font-family: var(--gala-font-ui);
  font-size: 0.75rem;
  font-weight: 700;
  color: var(--gala-dahon-text);
  padding: 4px 10px;
  min-height: 32px;
  border: 1px solid rgba(46, 139, 87, 0.3);
  border-radius: 99px;
}

.poll-add-option {
  display: flex;
  gap: 8px;

  &__input {
    flex: 1;
    height: 40px;
    border: 1px solid var(--gala-card-border);
    border-radius: 10px;
    padding: 0 12px;
    font-family: var(--gala-font-ui);
    font-size: 0.875rem;
    color: var(--gala-tinta);
    background: var(--gala-papel);

    &:focus {
      outline: 2px solid var(--gala-dagat);
      outline-offset: -2px;
      border-color: transparent;
    }
  }

  &__btn {
    width: 40px;
    height: 40px;
    display: flex;
    align-items: center;
    justify-content: center;
    background: var(--gala-dagat);
    color: #fff;
    border: none;
    border-radius: 10px;
    cursor: pointer;
    flex-shrink: 0;
    -webkit-tap-highlight-color: transparent;

    &:disabled {
      opacity: 0.4;
      cursor: not-allowed;
    }
    &:focus-visible {
      outline: 2px solid var(--gala-dagat);
      outline-offset: 2px;
    }
  }
}

// ── Create poll sheet ──────────────────────────────────────────────────────────

.create-poll-sheet {
  width: 100%;
  border-radius: 22px !important;
  padding: 10px 20px calc(24px + env(safe-area-inset-bottom, 0px));
  background: var(--gala-papel);
  display: flex;
  flex-direction: column;
  gap: 10px;
  max-height: 85vh;
  overflow-y: auto;

  &__handle {
    width: 36px;
    height: 4px;
    border-radius: 2px;
    background: var(--gala-card-border);
    align-self: center;
    margin-bottom: 2px;
    flex-shrink: 0;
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

.decide-field-label {
  font-size: 0.75rem;
  font-weight: 700;
  color: var(--gala-muted);
  text-transform: uppercase;
  letter-spacing: 0.05em;
  margin-bottom: -4px;
}

.decide-input {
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

  &--flex {
    flex: 1;
    width: auto;
  }
  &:focus {
    outline: 2px solid var(--gala-dagat);
    outline-offset: -2px;
    border-color: transparent;
  }
}

.poll-type-row {
  display: flex;
  gap: 8px;
}

.poll-type-btn {
  flex: 1;
  font-family: var(--gala-font-ui);
  font-size: 0.8125rem;
  font-weight: 600;
  color: var(--gala-muted);
  background: var(--gala-papel);
  border: 2px solid var(--gala-card-border);
  border-radius: 10px;
  cursor: pointer;
  min-height: 44px;
  padding: 8px 4px;
  -webkit-tap-highlight-color: transparent;
  transition:
    border-color 0.15s,
    color 0.15s;

  &--active {
    border-color: var(--gala-dagat);
    color: var(--gala-dagat);
  }
  &:focus-visible {
    outline: 2px solid var(--gala-dagat);
    outline-offset: 2px;
  }
}

.create-poll-option-row {
  display: flex;
  gap: 8px;
  align-items: center;
}

.poll-rm-btn {
  width: 44px;
  height: 44px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: none;
  border: none;
  color: var(--gala-muted);
  cursor: pointer;
  flex-shrink: 0;
  -webkit-tap-highlight-color: transparent;
  &:focus-visible {
    outline: 2px solid var(--gala-dagat);
    outline-offset: 2px;
    border-radius: 50%;
  }
}

.decide-add-option-btn {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-family: var(--gala-font-ui);
  font-size: 0.875rem;
  font-weight: 600;
  color: var(--gala-dagat);
  background: none;
  border: none;
  cursor: pointer;
  min-height: 44px;
  padding: 0 4px;
  -webkit-tap-highlight-color: transparent;
  &:focus-visible {
    outline: 2px solid var(--gala-dagat);
    outline-offset: 2px;
    border-radius: 4px;
  }
}

.decide-toggle-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 0.9375rem;
  color: var(--gala-tinta);
  min-height: 44px;
  cursor: pointer;
}

.decide-toggle-input {
  width: 44px;
  height: 26px;
  cursor: pointer;
}
</style>
