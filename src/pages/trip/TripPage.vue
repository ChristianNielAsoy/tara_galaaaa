<template>
  <q-page class="trip-page">
    <!-- Loading -->
    <div v-if="tripLoading || membersLoading" class="trip-state">
      <div v-for="i in 3" :key="i" class="trip-skeleton" />
    </div>

    <!-- Error -->
    <div v-else-if="tripError" class="trip-state trip-state--center">
      <span class="ms ms--lg" aria-hidden="true">error_outline</span>
      <p>{{ tripError }}</p>
      <button class="gala-btn gala-btn--outline" @click="loadAll">{{
        t('common.tryAgain')
      }}</button>
    </div>

    <!-- Content -->
    <template v-else-if="trip">
      <!-- Shared header: back · bell · ⋯. For decide/collect/settle stages
           the expanded mode renders a big Bricolage destination title +
           meta line below the top row; the GStageStepper slots in under it.
           Other stages keep the compact header + identity/members row. -->
      <TripHeader
        :name="trip.name"
        back-to="/"
        :headline="useStepperShell ? shellHeadline : undefined"
        :meta="useStepperShell ? shellMeta : undefined"
        @open-notifications="goToInbox"
        @open-menu="showOrgSheet = true"
      />

      <div v-if="useStepperShell" class="trip-shell__stepper">
        <GStageStepper :current="trip.stage as 'decide' | 'plan' | 'collect' | 'go' | 'settle' | 'recap'" />
      </div>

      <template v-else>
        <!-- Trip identity row — destination + stage chip sit below the header
             so they don't fight the action buttons for space. -->
        <div class="trip-identity">
          <h1 class="trip-identity__name" tabindex="-1">{{ trip.name }}</h1>
          <div class="trip-identity__sub">
            <span v-if="trip.destination" class="trip-identity__dest">{{
              trip.destination
            }}</span>
            <span class="trip-stage-chip">{{
              t(`trip.stage.${trip.stage}`)
            }}</span>
          </div>
        </div>

        <!-- Members preview row -->
        <section class="trip-members-row" :aria-label="t('trip.members.title')">
          <div class="trip-members-row__avatars" aria-hidden="true">
            <MemberAvatar
              v-for="m in members.slice(0, 5)"
              :key="m.profile_id"
              :name="m.display_name"
              size="sm"
            />
            <span v-if="members.length > 5" class="trip-members-row__more">
              +{{ members.length - 5 }}
            </span>
          </div>
          <span class="trip-members-row__count">
            {{ members.length }} {{ members.length === 1 ? 'member' : 'members' }}
          </span>
          <button
            type="button"
            class="trip-members-row__manage"
            @click="showOrgSheet = true"
          >
            Manage
          </button>
        </section>
      </template>

      <!-- Pending handover banner -->
      <div v-if="isPendingOwner" class="handover-banner" role="alert">
        <span class="ms ms--sm" aria-hidden="true">swap_horiz</span>
        <div class="handover-banner__text">
          <!-- TODO: i18n trip.handover.pendingForYou -->
          <p class="handover-banner__title"
            >You've been offered trip ownership</p
          >
          <p class="handover-banner__body">Accept to take over as owner.</p>
        </div>
        <div class="handover-banner__actions">
          <button
            type="button"
            class="gala-btn gala-btn--primary gala-btn--sm"
            :disabled="handoverBusy"
            @click="doAcceptHandover"
          >
            Accept
          </button>
          <button
            type="button"
            class="gala-btn gala-btn--ghost gala-btn--sm"
            :disabled="handoverBusy"
            @click="doDeclineHandover"
          >
            Decline
          </button>
        </div>
      </div>

      <!-- Stage body -->
      <DecideStage
        v-if="trip.stage === 'decide'"
        :trip-id="tripId"
        :current-user-id="currentUserId"
      />
      <PlanStage
        v-else-if="trip.stage === 'plan'"
        :trip-id="tripId"
        :members="members"
        :current-user-id="currentUserId"
      />
      <CollectStage
        v-else-if="trip.stage === 'collect'"
        :trip-id="tripId"
        :members="members"
        :current-user-id="currentUserId"
      />

      <!-- Go stage — link to TodayPage (full-page experience) -->
      <div v-else-if="trip.stage === 'go'" class="trip-go-cta">
        <span class="ms ms--lg" aria-hidden="true">explore</span>
        <p class="trip-go-cta__title">{{ t('trip.stage.go') }}</p>
        <p class="trip-go-cta__hint">{{ t('today.openHint') }}</p>
        <router-link
          :to="`/trip/${tripId}/ngayon`"
          class="gala-btn gala-btn--primary trip-go-cta__btn"
        >
          <span class="ms ms--sm" aria-hidden="true">arrow_forward</span>
          {{ t('today.open') }}
        </router-link>
      </div>

      <div v-else class="trip-placeholder">
        <span class="ms ms--lg" aria-hidden="true">luggage</span>
        <p>{{ t(`trip.stage.${trip.stage}`) }}</p>
      </div>
    </template>

    <!-- ── Organizer sheet ──────────────────────────────────────────────── -->
    <q-dialog v-model="showOrgSheet">
      <div class="org-sheet" role="dialog" :aria-label="t('trip.menu.members')">
        <div class="org-sheet__handle" aria-hidden="true" />

        <!-- Shared navigation group (every role sees these). The spec's
             first row: tap-to-Home so no one is ever trapped inside a trip. -->
        <nav class="org-sheet__nav" :aria-label="t('trip.menu.members')">
          <router-link
            to="/"
            class="org-sheet__nav-row"
            :aria-label="t('trip.menu.backToHome')"
            @click="showOrgSheet = false"
          >
            <span class="ms org-sheet__nav-icon" aria-hidden="true">home</span>
            <div class="org-sheet__nav-text">
              <span class="org-sheet__nav-title">{{
                t('trip.menu.allTrips')
              }}</span>
              <span class="org-sheet__nav-hint">{{
                t('trip.menu.backToHome')
              }}</span>
            </div>
            <span class="ms org-sheet__nav-chev" aria-hidden="true"
              >chevron_right</span
            >
          </router-link>

          <a
            :href="`mailto:support@gala.ph?subject=${encodeURIComponent('Gala — ' + (trip?.name ?? ''))}`"
            class="org-sheet__nav-row"
            :aria-label="t('ako.legal.support')"
          >
            <span class="ms org-sheet__nav-icon" aria-hidden="true"
              >help_outline</span
            >
            <div class="org-sheet__nav-text">
              <span class="org-sheet__nav-title">{{
                t('ako.legal.support')
              }}</span>
            </div>
            <span class="ms org-sheet__nav-chev" aria-hidden="true"
              >open_in_new</span
            >
          </a>
        </nav>

        <!-- Member list -->
        <h2 class="org-sheet__heading">{{ t('trip.members.title') }}</h2>

        <p v-if="removeError" class="org-error" role="alert">{{
          removeError
        }}</p>

        <ul class="org-member-list" role="list">
          <li v-for="m in members" :key="m.profile_id" class="org-member-row">
            <MemberAvatar :name="m.display_name" size="sm" aria-hidden="true" />
            <span class="org-member-name">
              {{
                m.profile_id === currentUserId
                  ? `${m.display_name} (${t('expense.you')})`
                  : m.display_name
              }}
            </span>
            <span class="org-role-badge" :class="`org-role-badge--${m.role}`">
              {{ t(`trip.members.role.${m.role}`) }}
            </span>
            <!-- Upgrade guest to member -->
            <button
              v-if="isOwnerOrCo && m.role === 'guest'"
              type="button"
              class="org-inline-btn"
              :aria-label="`${t('trip.members.promote')} ${m.display_name}`"
              :disabled="upgrading === m.profile_id"
              @click="doUpgradeGuest(m)"
            >
              <span class="ms ms--sm" aria-hidden="true">upgrade</span>
            </button>
            <!-- Remove member -->
            <button
              v-if="m.profile_id !== currentUserId && m.role !== 'owner'"
              type="button"
              class="org-remove-btn"
              :disabled="removing === m.profile_id"
              :aria-label="`${t('trip.members.remove')} ${m.display_name}`"
              @click="doRemoveMember(m)"
            >
              <span class="ms ms--sm" aria-hidden="true">person_remove</span>
            </button>
          </li>
        </ul>

        <!-- Join requests -->
        <template v-if="isOwnerOrCo">
          <h3 class="org-sheet__subheading">{{
            t('trip.members.joinRequests')
          }}</h3>
          <p v-if="joinRequests.length === 0" class="org-sheet__muted">
            {{ t('trip.members.noRequests') }}
          </p>
          <ul v-else class="org-join-list" role="list">
            <li v-for="req in joinRequests" :key="req.id" class="org-join-row">
              <span class="org-join-name">{{ req.display_name ?? '?' }}</span>
              <button
                type="button"
                class="org-join-btn org-join-btn--approve"
                :disabled="resolvingReq === req.id"
                @click="doResolve(req.id, 'approved')"
              >
                {{ t('trip.members.approve') }}
              </button>
              <button
                type="button"
                class="org-join-btn org-join-btn--reject"
                :disabled="resolvingReq === req.id"
                @click="doResolve(req.id, 'rejected')"
              >
                {{ t('trip.members.reject') }}
              </button>
            </li>
          </ul>
        </template>

        <!-- Invite link section -->
        <h3 class="org-sheet__subheading">{{ t('trip.menu.inviteLink') }}</h3>
        <p v-if="inviteMsg" class="org-invite__msg" role="status">{{
          inviteMsg
        }}</p>

        <!-- 6e: QR card — scan to join. Shown only when a link exists. -->
        <div v-if="currentInviteLink" class="invite-qr">
          <div
            class="invite-qr__frame"
            :aria-label="t('trip.inviteLink.qrAria')"
            role="img"
            v-html="inviteQrSvg"
          />
          <p class="invite-qr__hint">{{ t('trip.inviteLink.qrHint') }}</p>
        </div>

        <div class="org-invite__actions">
          <button
            v-if="currentInviteLink"
            type="button"
            class="gala-btn gala-btn--outline org-invite__btn"
            @click="copyInviteLink"
          >
            <span class="ms ms--sm" aria-hidden="true">link</span>
            {{ t('trip.inviteLink.copy') }}
          </button>
          <button
            type="button"
            class="gala-btn gala-btn--outline org-invite__btn"
            :disabled="regenerating"
            @click="doRegenLink"
          >
            <span class="ms ms--sm" aria-hidden="true">refresh</span>
            {{
              regenerating
                ? t('trip.inviteLink.regenerating')
                : t('trip.menu.regenerateLink')
            }}
          </button>
        </div>

        <!-- Live location (any member — opt-in per CLAUDE.md hard rule 6) -->
        <h3 class="org-sheet__subheading">{{ t('location.title') }}</h3>
        <p class="org-location__honest">{{ t('location.honestNote') }}</p>
        <div class="org-location">
          <label class="org-toggle-row">
            <div class="org-toggle-copy">
              <span class="org-toggle-label">
                {{
                  mySession
                    ? t('location.sharingTitle')
                    : t('location.offTitle')
                }}
              </span>
              <span class="org-toggle-hint">
                {{
                  mySession
                    ? t('location.autoStop', {
                        time: formatExpiry(mySession.expires_at)
                      })
                    : t('location.hint')
                }}
              </span>
            </div>
            <input
              :checked="!!mySession"
              type="checkbox"
              class="org-toggle-input"
              role="switch"
              :disabled="locationBusy"
              @change="toggleLocation($event)"
            />
          </label>

          <!-- Active sharers (other members) -->
          <ul
            v-if="otherActiveSessions.length > 0"
            class="org-active-list"
            role="list"
          >
            <li
              v-for="s in otherActiveSessions"
              :key="s.id"
              class="org-active-row"
            >
              <span class="org-active-dot" aria-hidden="true" />
              <span class="org-active-name">{{ s.display_name }}</span>
              <span class="org-active-expiry">{{
                formatExpiry(s.expires_at)
              }}</span>
            </li>
          </ul>
        </div>

        <!-- Docs vault — any member -->
        <router-link
          class="org-docs-link"
          :to="`/trip/${tripId}/docs`"
          :aria-label="t('docs.openCta')"
        >
          <span class="org-docs-link__icon ms" aria-hidden="true"
            >folder_shared</span
          >
          <div class="org-docs-link__text">
            <span class="org-docs-link__title">{{ t('docs.heading') }}</span>
            <span class="org-docs-link__hint">{{ t('docs.menuHint') }}</span>
          </div>
          <span class="ms org-docs-link__chev" aria-hidden="true"
            >chevron_right</span
          >
        </router-link>

        <!-- Per-trip mute (any member) -->
        <label class="org-toggle-row">
          <div class="org-toggle-copy">
            <span class="org-toggle-label">{{ t('trip.mute.title') }}</span>
            <span class="org-toggle-hint">{{ t('trip.mute.hint') }}</span>
          </div>
          <input
            v-model="tripMuted"
            type="checkbox"
            class="org-toggle-input"
            role="switch"
            :disabled="muteBusy"
            @change="doToggleMute"
          />
        </label>
        <p v-if="muteError" class="org-mute-error" role="alert">{{
          muteError
        }}</p>

        <!-- Settings (owner/co-organizer only) -->
        <template v-if="isOwnerOrCo">
          <h3 class="org-sheet__subheading">{{ t('trip.settings.title') }}</h3>

          <!-- Permissions: only organizers edit -->
          <label class="org-toggle-row">
            <!-- TODO: i18n trip.settings.onlyOrganizersEdit -->
            <div class="org-toggle-copy">
              <span class="org-toggle-label"
                >Only organizers edit expenses</span
              >
              <span class="org-toggle-hint"
                >Members can still add their own expenses.</span
              >
            </div>
            <input
              v-model="onlyOrganizersEdit"
              type="checkbox"
              class="org-toggle-input"
              role="switch"
              @change="doTogglePermissions"
            />
          </label>

          <!-- Handover ownership -->
          <template v-if="isOwner">
            <h4 class="org-sheet__minisub">
              <!-- TODO: i18n trip.handover.title -->
              Hand over ownership
            </h4>
            <p v-if="trip?.pending_owner_id" class="org-sheet__muted">
              <!-- TODO: i18n trip.handover.pending -->
              Pending: {{ memberName(trip.pending_owner_id) }}
              <button
                type="button"
                class="org-link-btn"
                @click="doDeclineHandover"
              >
                Cancel
              </button>
            </p>
            <div v-else class="org-handover-row">
              <select
                v-model="handoverTargetId"
                class="org-select"
                aria-label="Choose new owner"
              >
                <option value="" disabled>Choose member…</option>
                <option
                  v-for="m in handoverCandidates"
                  :key="m.profile_id"
                  :value="m.profile_id"
                >
                  {{ m.display_name }}
                </option>
              </select>
              <button
                type="button"
                class="gala-btn gala-btn--outline org-invite__btn"
                :disabled="!handoverTargetId || handoverBusy"
                @click="doProposeHandover"
              >
                <!-- TODO: i18n trip.handover.propose -->
                Propose
              </button>
            </div>
          </template>

          <!-- Archive (owner only) -->
          <button
            v-if="isOwner"
            type="button"
            class="org-danger-btn"
            :disabled="archiving"
            @click="doArchive"
          >
            <span class="ms ms--sm" aria-hidden="true">archive</span>
            {{ archiving ? t('trip.settings.saving') : t('trip.menu.archive') }}
          </button>

          <p v-if="settingsMsg" class="org-settings-msg" role="status">{{
            settingsMsg
          }}</p>
        </template>

        <button
          type="button"
          class="org-sheet__close"
          @click="showOrgSheet = false"
        >
          {{ t('common.close') }}
        </button>
      </div>
    </q-dialog>
  </q-page>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { useAuthStore } from '@/stores/auth'
import { useTrips } from '@/composables/useTrips'
import { useMembers } from '@/composables/useMembers'
import type { Member } from '@/composables/useMembers'
import { useLocation } from '@/composables/useLocation'
import { usePush } from '@/composables/usePush'
import { preCacheTrip } from '@/composables/useTripPrecache'
import { supabase } from '@/boot/supabase'
import MemberAvatar from '@/components/MemberAvatar.vue'
import DecideStage from '@/components/stage/DecideStage.vue'
import PlanStage from '@/components/stage/PlanStage.vue'
import CollectStage from '@/components/stage/CollectStage.vue'
import TripHeader from '@/components/TripHeader.vue'
import GStageStepper from '@/components/g/GStageStepper.vue'

const { t } = useI18n()
const route = useRoute()
const router = useRouter()
const authStore = useAuthStore()

const tripId = route.params['id'] as string
const currentUserId = computed(() => authStore.user?.id ?? '')

// Spec: the bell routes to the global Inbox. Named here so the shared
// TripHeader keeps the "no inline navigation" rule from CLAUDE.md.
function goToInbox() {
  void router.push('/inbox')
}

const {
  getTrip,
  regenerateJoinToken,
  archiveTrip,
  proposeHandover,
  acceptHandover,
  declineHandover
} = useTrips()
const {
  members,
  loading: membersLoading,
  listMembers,
  removeMember,
  setRole,
  joinRequests,
  listJoinRequests,
  resolveJoinRequest
} = useMembers()

const {
  activeSessions,
  mySession,
  loadActiveSessions,
  startSession,
  stopSession
} = useLocation()

const locationBusy = ref(false)

const otherActiveSessions = computed(() =>
  activeSessions.value.filter(s => s.profile_id !== currentUserId.value)
)

function formatExpiry(iso: string): string {
  const diffMs = new Date(iso).getTime() - Date.now()
  if (diffMs <= 0) return t('location.expired')
  const mins = Math.round(diffMs / 60_000)
  if (mins < 60) return t('location.inMinutes', { n: mins })
  const hrs = Math.round(mins / 60)
  return t('location.inHours', { n: hrs })
}

async function toggleLocation(event: Event) {
  const target = event.target as HTMLInputElement
  const wantsOn = target.checked
  locationBusy.value = true

  if (wantsOn) {
    const result = await startSession(tripId, 4)
    if (!result) target.checked = false
  } else {
    await stopSession(tripId)
  }
  locationBusy.value = false
  await loadActiveSessions(tripId)
}

// trip is widened with extra server-only fields (pending_owner_id, allow_member_edit)
// that aren't in the Trip type yet. Typed loose here; data session can tighten later.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const trip = ref<any>(null)
const tripLoading = ref(false)
const tripError = ref('')

// Org sheet state
const showOrgSheet = ref(false)
const removing = ref<string | null>(null)
const removeError = ref('')
const upgrading = ref<string | null>(null)

// Invite link
const regenerating = ref(false)
const inviteMsg = ref('')
let inviteMsgTimer: ReturnType<typeof setTimeout> | null = null

// Join requests
const resolvingReq = ref<string | null>(null)

// Settings
const onlyOrganizersEdit = ref(false)
const settingsMsg = ref('')
let settingsMsgTimer: ReturnType<typeof setTimeout> | null = null
const archiving = ref(false)

// Handover
const handoverTargetId = ref('')
const handoverBusy = ref(false)

// ── Derived ──
const myRole = computed(
  () =>
    members.value.find(m => m.profile_id === currentUserId.value)?.role ?? ''
)
const isOwner = computed(() => myRole.value === 'owner')
const isOwnerOrCo = computed(
  () => myRole.value === 'owner' || myRole.value === 'co-organizer'
)
const isPendingOwner = computed(
  () => trip.value?.pending_owner_id === currentUserId.value
)

// Stepper shell: used by 2a (decide), 3y (plan), 4a (collect), 7a (settle).
// These four share one layout — big Bricolage title, meta line, 6-node stage
// stepper — which is why 1.2 locks the pattern in TripHeader + GStageStepper
// rather than per-stage. 'plan' joined the list in 1.5/3y.
const useStepperShell = computed(() =>
  ['decide', 'plan', 'collect', 'settle'].includes(trip.value?.stage ?? '')
)
const shellHeadline = computed<string>(() => {
  const dest = trip.value?.destination ?? trip.value?.name ?? ''
  return dest.toUpperCase()
})
const shellMeta = computed<string>(() => {
  // No starts_on/ends_on in useTrips today, so "N invited / going / members"
  // is the one honest piece of context we have. Design's "9 invited · dates
  // TBD" / "Apr 2–6 · 8 going · 23 araw na lang" need an itinerary query —
  // deferred, noted in UI_PLAN Log.
  const n = members.value.length
  if (n === 0) return ''
  return `${n} ${n === 1 ? 'member' : 'members'}`
})

const handoverCandidates = computed(() =>
  members.value.filter(
    m => m.profile_id !== currentUserId.value && m.role !== 'guest'
  )
)

const currentInviteLink = computed(() => {
  if (!trip.value?.join_token) return null
  return `${window.location.origin}/join/${trip.value.join_token}`
})

// 6e: inline SVG QR code for the invite link. Recomputed whenever the link
// changes (e.g., after regenerate). Empty until QRCode module loads in the
// `watch` below.
const inviteQrSvg = ref<string>('')

watch(
  currentInviteLink,
  async link => {
    if (!link) {
      inviteQrSvg.value = ''
      return
    }
    try {
      const QRCode = (await import('qrcode')).default
      inviteQrSvg.value = await QRCode.toString(link, {
        type: 'svg',
        errorCorrectionLevel: 'M',
        margin: 1,
        color: { dark: '#22201C', light: '#FBF7EE' },
        width: 240
      })
    } catch {
      inviteQrSvg.value = ''
    }
  },
  { immediate: true }
)

function memberName(id: string | null): string {
  if (!id) return '?'
  return members.value.find(m => m.profile_id === id)?.display_name ?? '?'
}

const push = usePush()
const tripMuted = ref(false)
const muteBusy = ref(false)
const muteError = ref('')

async function loadTripMute() {
  tripMuted.value = await push.isTripMuted(tripId)
}

async function doToggleMute(e: Event) {
  const next = (e.target as HTMLInputElement).checked
  muteBusy.value = true
  muteError.value = ''
  const ok = await push.toggleTripMute(tripId, next)
  muteBusy.value = false
  if (!ok) {
    muteError.value = t('trip.mute.error')
    tripMuted.value = !next
  } else {
    tripMuted.value = next
  }
}

onMounted(async () => {
  await loadAll()
  await loadTripMute()
  // 7d: warm the deep-offline cache for this trip in the background. Pulls
  // places, itinerary, members, recent chat + docs — the dataset trip-day
  // needs when signal drops. Fires once per session per trip; safe to call
  // concurrently with the first-paint loads above.
  void preCacheTrip(tripId)
})

// Re-sync permissions toggle when trip loads
watch(trip, t2 => {
  if (t2) onlyOrganizersEdit.value = t2.allow_member_edit === false
})

async function loadAll() {
  tripLoading.value = true
  tripError.value = ''
  const [t2] = await Promise.all([getTripExtended(), listMembers(tripId)])
  tripLoading.value = false
  if (!t2) {
    tripError.value = 'Could not load trip.'
    return
  }
  trip.value = t2
  // Load join requests if organizer
  if (isOwnerOrCo.value) void listJoinRequests(tripId)
  void loadActiveSessions(tripId)
}

// getTrip in the composable returns a narrow type that doesn't include
// pending_owner_id / allow_member_edit. Hit the DB directly for those fields.
async function getTripExtended() {
  const { data } = await supabase
    .from('trips')
    .select(
      `id, name, destination, currency, status, stage, join_token, created_at,
       pending_owner_id, allow_member_edit,
       trip_members(profile_id, profiles(display_name, avatar_url))`
    )
    .eq('id', tripId)
    .single()
  return data
}

// ── Member actions ──

async function doRemoveMember(m: Member) {
  removing.value = m.profile_id
  removeError.value = ''
  const ok = await removeMember(tripId, m.profile_id)
  removing.value = null
  if (!ok) removeError.value = t('trip.members.removeError')
}

async function doUpgradeGuest(m: Member) {
  upgrading.value = m.profile_id
  await setRole(tripId, m.profile_id, 'member')
  upgrading.value = null
}

// ── Join request actions ──

async function doResolve(id: string, status: 'approved' | 'rejected') {
  if (!authStore.user) return
  resolvingReq.value = id
  await resolveJoinRequest(id, status, authStore.user.id)
  resolvingReq.value = null
  // Refresh member list if approved
  if (status === 'approved') await listMembers(tripId)
}

// ── Invite link ──

async function doRegenLink() {
  if (!window.confirm(t('trip.inviteLink.regenerateConfirm'))) return
  regenerating.value = true
  inviteMsg.value = ''
  const newToken = await regenerateJoinToken(tripId)
  regenerating.value = false
  if (!newToken) {
    showInviteMsg(t('trip.inviteLink.regenerateError'))
    return
  }
  if (trip.value) trip.value = { ...trip.value, join_token: newToken }
  showInviteMsg(t('trip.inviteLink.regenerated'))
}

async function copyInviteLink() {
  if (!currentInviteLink.value) return
  try {
    await navigator.clipboard.writeText(currentInviteLink.value)
    showInviteMsg(t('trip.inviteLink.copied'))
  } catch {
    showInviteMsg(currentInviteLink.value)
  }
}

function showInviteMsg(msg: string) {
  inviteMsg.value = msg
  if (inviteMsgTimer) clearTimeout(inviteMsgTimer)
  inviteMsgTimer = setTimeout(() => {
    inviteMsg.value = ''
  }, 4000)
}

function showSettingsMsg(msg: string) {
  settingsMsg.value = msg
  if (settingsMsgTimer) clearTimeout(settingsMsgTimer)
  settingsMsgTimer = setTimeout(() => {
    settingsMsg.value = ''
  }, 4000)
}

// ── Settings: permissions toggle ──

async function doTogglePermissions() {
  const allow = !onlyOrganizersEdit.value
  const { error } = await supabase
    .from('trips')
    .update({ allow_member_edit: allow, updated_at: new Date().toISOString() })
    .eq('id', tripId)
  if (error) {
    onlyOrganizersEdit.value = !onlyOrganizersEdit.value // revert
    showSettingsMsg('Could not save setting.') // TODO: i18n
  } else if (trip.value) {
    trip.value = { ...trip.value, allow_member_edit: allow }
  }
}

// ── Handover ──

async function doProposeHandover() {
  if (!handoverTargetId.value) return
  handoverBusy.value = true
  const ok = await proposeHandover(tripId, handoverTargetId.value)
  handoverBusy.value = false
  if (!ok) {
    showSettingsMsg('Could not propose handover.')
    return
  } // TODO: i18n
  if (trip.value)
    trip.value = { ...trip.value, pending_owner_id: handoverTargetId.value }
  handoverTargetId.value = ''
}

async function doAcceptHandover() {
  handoverBusy.value = true
  const ok = await acceptHandover(tripId)
  handoverBusy.value = false
  if (!ok) {
    showSettingsMsg('Could not accept handover.')
    return
  } // TODO: i18n
  await loadAll()
}

async function doDeclineHandover() {
  handoverBusy.value = true
  const ok = await declineHandover(tripId)
  handoverBusy.value = false
  if (ok && trip.value) trip.value = { ...trip.value, pending_owner_id: null }
}

// ── Archive ──

async function doArchive() {
  if (!window.confirm(t('trip.archive.confirmBody'))) return
  archiving.value = true
  const ok = await archiveTrip(tripId)
  archiving.value = false
  if (!ok) {
    showSettingsMsg('Could not archive trip.')
    return
  } // TODO: i18n
  // Navigate back to home — the trip is read-only now and routes should handle it
  await router.push('/')
}
</script>

<style scoped lang="scss">
.trip-page {
  display: flex;
  flex-direction: column;
  min-height: 100%;
}

// ── Loading / error ────────────────────────────────────────────────────────────

.trip-state {
  display: flex;
  flex-direction: column;
  padding: 20px 16px;
  gap: 12px;
}

.trip-state--center {
  align-items: center;
  justify-content: center;
  flex: 1;
  text-align: center;
  color: var(--gala-muted);
  .ms {
    font-size: 48px !important;
  }
}

.trip-skeleton {
  height: 60px;
  border-radius: 12px;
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
  .trip-skeleton {
    animation: none;
    background: var(--gala-card-border);
  }
}

// ── Stepper shell (decide / collect / settle — 2a / 4a / 7a) ───────────
.trip-shell__stepper {
  padding: 10px 18px 6px;
}

// ── Trip identity row ──────────────────────────────────────────────────
// Lives below the shared TripHeader. Big title + optional destination +
// stage chip. Kept out of the header row so the stage chip and ⋯ button
// never collide at small widths.

.trip-identity {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 4px 20px 12px;
  min-width: 0;
}

.trip-identity__name {
  font-family: var(--gala-font-title);
  font-size: 1.75rem;
  font-weight: 800;
  letter-spacing: -0.03em;
  color: var(--gala-tinta);
  margin: 0;
  line-height: 1.1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.trip-identity__sub {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.trip-identity__dest {
  font-size: 0.8125rem;
  color: var(--gala-muted);
}

.trip-stage-chip {
  font-family: var(--gala-font-ui);
  font-size: 0.75rem;
  font-weight: 700;
  padding: 4px 10px;
  border-radius: 99px;
  background: var(--gala-araw);
  color: var(--gala-tinta);
}

.trip-menu-btn {
  width: 44px;
  height: 44px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: none;
  background: none;
  color: var(--gala-muted);
  cursor: pointer;
  border-radius: 50%;
  -webkit-tap-highlight-color: transparent;

  .ms {
    font-size: 22px;
  }
  &:focus-visible {
    outline: 2px solid var(--gala-dagat);
    outline-offset: 2px;
  }
}

// ── Members preview row ───────────────────────────────────────────────────────

.trip-members-row {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 20px 16px;
}

.trip-members-row__avatars {
  display: flex;
  align-items: center;

  > * + * {
    margin-left: -8px;
  }
}

.trip-members-row__more {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background: var(--gala-card-border);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.75rem;
  font-weight: 700;
  color: var(--gala-muted);
  margin-left: -8px;
  flex-shrink: 0;
}

.trip-members-row__count {
  flex: 1;
  font-size: 0.875rem;
  color: var(--gala-muted);
}

.trip-members-row__manage {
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

// ── Pending handover banner ──────────────────────────────────────────────────

.handover-banner {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 16px;
  margin: 0 20px 12px;
  background: rgba(42, 111, 191, 0.08);
  border: 1px solid rgba(42, 111, 191, 0.25);
  border-radius: 12px;
  color: var(--gala-tinta);

  .ms {
    color: var(--gala-dagat);
    flex-shrink: 0;
  }

  &__text {
    flex: 1;
    min-width: 0;
  }
  &__title {
    font-size: 0.875rem;
    font-weight: 700;
    margin: 0;
  }
  &__body {
    font-size: 0.75rem;
    color: var(--gala-muted);
    margin: 2px 0 0;
  }

  &__actions {
    display: flex;
    gap: 6px;
    flex-shrink: 0;
  }
}

// ── Placeholder ───────────────────────────────────────────────────────────────

.trip-go-cta {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 36px 24px;
  text-align: center;
  color: var(--gala-muted);

  .ms {
    font-size: 48px !important;
    color: var(--gala-araw);
    opacity: 1;
  }

  &__title {
    font-family: var(--gala-font-title);
    font-size: 1.5rem;
    font-weight: 800;
    color: var(--gala-tinta);
    letter-spacing: -0.03em;
    margin: 4px 0 0;
  }

  &__hint {
    font-size: 0.875rem;
    color: var(--gala-muted);
    margin: 0 0 8px;
    max-width: 320px;
  }

  &__btn {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    min-height: 48px;
    padding: 0 20px;
    font-size: 0.9375rem;
  }
}

.trip-placeholder {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 10px;
  color: var(--gala-muted);
  opacity: 0.4;

  .ms {
    font-size: 48px !important;
  }
  p {
    font-size: 0.875rem;
  }
}

// ── Organizer sheet ───────────────────────────────────────────────────────────

.org-sheet {
  width: 100%;
  border-radius: 22px !important;
  padding: 10px 20px calc(24px + env(safe-area-inset-bottom, 0px));
  background: var(--gala-papel);
  display: flex;
  flex-direction: column;
  gap: 12px;
  max-height: 88vh;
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

  // Shared nav rows at top of the trip menu: All trips + Help.
  &__nav {
    display: flex;
    flex-direction: column;
    gap: 2px;
    padding: 4px 0 8px;
    border-bottom: 1px solid var(--gala-card-border);
  }

  &__nav-row {
    display: flex;
    align-items: center;
    gap: 12px;
    min-height: 48px;
    padding: 10px 2px;
    text-decoration: none;
    color: var(--gala-tinta);
    border-radius: 10px;
    -webkit-tap-highlight-color: transparent;

    &:focus-visible {
      outline: 2px solid var(--gala-dagat);
      outline-offset: 2px;
    }
  }

  &__nav-icon {
    color: var(--gala-tinta);
    font-size: 22px !important;
    flex-shrink: 0;
  }

  &__nav-text {
    flex: 1;
    display: flex;
    flex-direction: column;
    min-width: 0;
  }

  &__nav-title {
    font-family: var(--gala-font-ui);
    font-size: 0.9375rem;
    font-weight: 700;
    color: var(--gala-tinta);
  }

  &__nav-hint {
    font-size: 0.75rem;
    color: var(--gala-muted);
  }

  &__nav-chev {
    color: var(--gala-muted);
    font-size: 20px !important;
  }

  &__heading {
    font-family: var(--gala-font-title);
    font-size: 1.125rem;
    font-weight: 700;
    color: var(--gala-tinta);
    margin: 0;
    flex-shrink: 0;
  }

  &__subheading {
    font-size: 0.8125rem;
    font-weight: 700;
    color: var(--gala-muted);
    text-transform: uppercase;
    letter-spacing: 0.05em;
    margin: 4px 0 0;
    flex-shrink: 0;
  }

  &__minisub {
    font-size: 0.8125rem;
    font-weight: 700;
    color: var(--gala-tinta);
    margin: 4px 0 0;
  }

  &__muted {
    font-size: 0.8125rem;
    color: var(--gala-muted);
    margin: 0;
  }

  &__close {
    align-self: center;
    font-family: var(--gala-font-ui);
    font-size: 0.875rem;
    font-weight: 600;
    color: var(--gala-muted);
    background: none;
    border: none;
    cursor: pointer;
    padding: 10px 16px;
    min-height: 44px;
    -webkit-tap-highlight-color: transparent;
    flex-shrink: 0;
    &:focus-visible {
      outline: 2px solid var(--gala-dagat);
      outline-offset: 3px;
    }
  }
}

.org-error {
  font-size: 0.8125rem;
  color: var(--gala-danger-text);
  background: rgba(200, 64, 47, 0.08);
  border-radius: 8px;
  padding: 8px 12px;
  margin: 0;
}

// Member list
.org-member-list {
  list-style: none;
  margin: 0;
  padding: 0;
  background: #fff;
  border: 1px solid var(--gala-card-border);
  border-radius: 14px;
  overflow: hidden;
  flex-shrink: 0;
}

.org-member-row {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 14px;
  border-bottom: 1px solid var(--gala-card-border);
  min-height: 52px;

  &:last-child {
    border-bottom: none;
  }
}

.org-member-name {
  flex: 1;
  font-size: 0.9375rem;
  font-weight: 500;
  color: var(--gala-tinta);
  min-width: 0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.org-role-badge {
  font-size: 0.75rem;
  font-weight: 700;
  padding: 2px 8px;
  border-radius: 99px;
  flex-shrink: 0;

  &--owner {
    background: rgba(242, 178, 27, 0.2);
    color: #7a5500;
  }
  &--co-organizer {
    background: rgba(42, 111, 191, 0.12);
    color: var(--gala-dagat);
  }
  &--member {
    background: var(--gala-card-border);
    color: var(--gala-muted);
  }
  &--guest {
    background: var(--gala-card-border);
    color: var(--gala-muted);
  }
}

.org-inline-btn {
  width: 44px;
  height: 44px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: none;
  background: none;
  color: var(--gala-dagat);
  cursor: pointer;
  flex-shrink: 0;
  -webkit-tap-highlight-color: transparent;
  border-radius: 50%;

  &:disabled {
    opacity: 0.3;
    cursor: not-allowed;
  }
  &:focus-visible {
    outline: 2px solid var(--gala-dagat);
    outline-offset: 2px;
  }
}

.org-remove-btn {
  width: 44px;
  height: 44px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: none;
  background: none;
  color: var(--gala-danger-text);
  opacity: 0.7;
  cursor: pointer;
  flex-shrink: 0;
  -webkit-tap-highlight-color: transparent;
  border-radius: 50%;

  &:disabled {
    opacity: 0.3;
    cursor: not-allowed;
  }
  &:focus-visible {
    outline: 2px solid var(--gala-dagat);
    outline-offset: 2px;
  }
}

// Join requests
.org-join-list {
  list-style: none;
  margin: 0;
  padding: 0;
  background: #fff;
  border: 1px solid var(--gala-card-border);
  border-radius: 14px;
  overflow: hidden;
}

.org-join-row {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 14px;
  min-height: 52px;
  border-bottom: 1px solid var(--gala-card-border);

  &:last-child {
    border-bottom: none;
  }
}

.org-join-name {
  flex: 1;
  font-size: 0.9375rem;
  color: var(--gala-tinta);
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.org-join-btn {
  font-family: var(--gala-font-ui);
  font-size: 0.75rem;
  font-weight: 700;
  padding: 4px 10px;
  border-radius: 99px;
  cursor: pointer;
  min-height: 36px;
  flex-shrink: 0;
  -webkit-tap-highlight-color: transparent;
  border: 1px solid transparent;

  &:disabled {
    opacity: 0.4;
    cursor: not-allowed;
  }
  &:focus-visible {
    outline: 2px solid var(--gala-dagat);
    outline-offset: 2px;
  }

  &--approve {
    background: rgba(46, 139, 87, 0.12);
    color: var(--gala-dahon-text);
    border-color: rgba(46, 139, 87, 0.3);
  }
  &--reject {
    background: none;
    color: var(--gala-muted);
    border-color: var(--gala-card-border);
  }
}

// Invite link
.org-invite__msg {
  font-size: 0.8125rem;
  color: var(--gala-dahon-text);
  margin: 0;
  padding: 8px 12px;
  background: rgba(46, 139, 87, 0.08);
  border-radius: 8px;
}

.org-invite__actions {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.org-invite__btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 0.875rem;
}

// 6e: invite QR card
.invite-qr {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 16px;
  margin: 8px 0 12px;
  background: var(--gala-papel);
  border: 1px solid var(--gala-card-border);
  border-radius: 12px;

  &__frame {
    width: 200px;
    height: 200px;
    display: flex;
    align-items: center;
    justify-content: center;
    background: #fff;
    padding: 8px;
    border-radius: 8px;
    border: 1px solid var(--gala-card-border);

    :deep(svg) {
      width: 100%;
      height: 100%;
      display: block;
    }
  }

  &__hint {
    font-size: 0.75rem;
    color: var(--gala-muted);
    text-align: center;
    margin: 0;
  }
}

// Permissions toggle
.org-toggle-row {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 14px;
  background: #fff;
  border: 1px solid var(--gala-card-border);
  border-radius: 12px;
  min-height: 52px;
  cursor: pointer;
}

.org-toggle-copy {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.org-toggle-label {
  font-size: 0.875rem;
  font-weight: 600;
  color: var(--gala-tinta);
}

.org-toggle-hint {
  font-size: 0.75rem;
  color: var(--gala-muted);
}

.org-toggle-input {
  width: 44px;
  height: 26px;
  cursor: pointer;
  flex-shrink: 0;
}

.org-mute-error {
  font-size: 0.75rem;
  color: var(--gala-danger-text);
  margin: 0 0 8px;
}

.org-docs-link {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 12px;
  margin-bottom: 8px;
  border-radius: 10px;
  background: #fff;
  border: 1px solid var(--gala-card-border);
  color: var(--gala-tinta);
  text-decoration: none;
  min-height: 56px;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;

  &:hover {
    background: var(--gala-papel);
  }
  &:focus-visible {
    outline: 2px solid var(--gala-dagat);
    outline-offset: 2px;
  }

  &__icon {
    color: var(--gala-dagat);
    font-size: 22px !important;
    flex-shrink: 0;
  }
  &__text {
    flex: 1;
    display: flex;
    flex-direction: column;
    min-width: 0;
  }
  &__title {
    font-size: 0.9375rem;
    font-weight: 600;
  }
  &__hint {
    font-size: 0.75rem;
    color: var(--gala-muted);
  }
  &__chev {
    color: var(--gala-muted);
  }
}

// Live location
.org-location {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.org-location__honest {
  font-size: 0.75rem;
  color: var(--gala-muted);
  margin: -4px 0 4px;
}

.org-active-list {
  list-style: none;
  margin: 0;
  padding: 0;
  background: #fff;
  border: 1px solid var(--gala-card-border);
  border-radius: 12px;
  overflow: hidden;
}

.org-active-row {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 14px;
  min-height: 40px;
  border-bottom: 1px solid var(--gala-card-border);
  font-size: 0.8125rem;

  &:last-child {
    border-bottom: none;
  }
}

.org-active-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--gala-dahon);
  flex-shrink: 0;
  animation: pulse 2s infinite;
}
@keyframes pulse {
  0%,
  100% {
    opacity: 1;
  }
  50% {
    opacity: 0.5;
  }
}
@media (prefers-reduced-motion: reduce) {
  .org-active-dot {
    animation: none;
  }
}

.org-active-name {
  flex: 1;
  font-weight: 600;
  color: var(--gala-tinta);
}

.org-active-expiry {
  font-family: var(--gala-font-money);
  font-size: 0.75rem;
  color: var(--gala-muted);
  flex-shrink: 0;
}

// Handover
.org-handover-row {
  display: flex;
  gap: 8px;
}

.org-select {
  flex: 1;
  height: 44px;
  border: 1px solid var(--gala-card-border);
  border-radius: 10px;
  padding: 0 12px;
  font-family: var(--gala-font-ui);
  font-size: 0.875rem;
  color: var(--gala-tinta);
  background: #fff;
  appearance: none;

  &:focus {
    outline: 2px solid var(--gala-dagat);
    outline-offset: -2px;
    border-color: transparent;
  }
}

.org-link-btn {
  font-family: var(--gala-font-ui);
  font-size: 0.75rem;
  font-weight: 700;
  color: var(--gala-dagat);
  background: none;
  border: none;
  cursor: pointer;
  text-decoration: underline;
  margin-left: 6px;
  min-height: 32px;
  -webkit-tap-highlight-color: transparent;
}

// Archive
.org-danger-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  align-self: flex-start;
  font-family: var(--gala-font-ui);
  font-size: 0.875rem;
  font-weight: 700;
  color: var(--gala-danger-text);
  background: none;
  border: 1px solid rgba(200, 64, 47, 0.3);
  border-radius: 10px;
  padding: 8px 14px;
  cursor: pointer;
  min-height: 44px;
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

.org-settings-msg {
  font-size: 0.8125rem;
  color: var(--gala-muted);
  margin: 0;
  padding: 6px 0;
}

// Small button variants used in handover banner
.gala-btn--sm {
  min-height: 36px !important;
  padding: 4px 12px !important;
  font-size: 0.75rem !important;
}
</style>
