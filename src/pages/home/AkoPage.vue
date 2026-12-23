<template>
  <q-page class="ako-page">
    <!-- Profile section -->
    <section class="ako-section">
      <div class="ako-profile">
        <MemberAvatar
          :name="authStore.profile?.display_name ?? '?'"
          size="lg"
          aria-hidden="true"
        />

        <!-- Name row -->
        <div v-if="!editingName" class="ako-name-row">
          <p class="ako-name">{{ authStore.profile?.display_name }}</p>
          <button
            type="button"
            class="ako-icon-btn"
            :aria-label="t('ako.editName')"
            @click="startEditName"
          >
            <span class="ms ms--sm" aria-hidden="true">edit</span>
          </button>
        </div>

        <!-- Name edit -->
        <div v-else class="ako-name-edit">
          <input
            ref="nameInputRef"
            v-model="nameValue"
            type="text"
            class="gala-input"
            :aria-label="t('ako.nameLabel')"
            maxlength="40"
            :disabled="savingName"
            @keydown.enter="saveNameEdit"
            @keydown.escape="cancelNameEdit"
          />
          <div class="ako-name-edit__actions">
            <button
              type="button"
              class="gala-btn gala-btn--outline"
              :disabled="savingName"
              @click="cancelNameEdit"
            >
              {{ t('ako.cancelEdit') }}
            </button>
            <button
              type="button"
              class="gala-btn gala-btn--primary"
              :disabled="savingName || !nameValue.trim()"
              @click="saveNameEdit"
            >
              {{ savingName ? '…' : t('ako.saveName') }}
            </button>
          </div>
        </div>

        <p class="ako-email">{{ authStore.user?.email ?? '—' }}</p>
      </div>
    </section>

    <div class="ako-divider" />

    <!-- Payment handles -->
    <section class="ako-section">
      <h2 class="ako-section__title">{{ t('ako.paymentHandles.title') }}</h2>
      <p class="ako-section__subtitle">{{
        t('ako.paymentHandles.subtitle')
      }}</p>

      <div v-if="loadingHandles" class="ako-skeleton-list">
        <div v-for="i in 2" :key="i" class="ako-skeleton" />
      </div>

      <ul v-else-if="handles.length > 0" class="ako-handle-list" role="list">
        <li v-for="h in handles" :key="h.id" class="ako-handle-item">
          <div class="ako-handle-left">
            <span class="ms ms--sm ako-handle-icon" aria-hidden="true">{{
              methodIcon(h.method)
            }}</span>
            <div>
              <p class="ako-handle-method">
                {{ t(`ako.paymentHandles.methods.${h.method}`) }}
                <span v-if="h.is_default" class="ako-handle-default">{{
                  t('ako.paymentHandles.default')
                }}</span>
              </p>
              <p class="ako-handle-number">{{ h.number || '—' }}</p>
            </div>
          </div>
          <button
            type="button"
            class="ako-icon-btn ako-icon-btn--danger"
            :aria-label="t('ako.paymentHandles.delete')"
            @click="removeHandle(h.id)"
          >
            <span class="ms ms--sm" aria-hidden="true">delete</span>
          </button>
        </li>
      </ul>

      <p v-else class="ako-empty-hint">{{ t('ako.paymentHandles.empty') }}</p>

      <button
        type="button"
        class="ako-add-handle-btn"
        @click="showAddHandle = true"
      >
        {{ t('ako.paymentHandles.add') }}
      </button>
    </section>

    <div class="ako-divider" />

    <!-- 6d: Open balances across trips (running tab with other barkada members) -->
    <section v-if="openBalances.length > 0" class="ako-section">
      <h2 class="ako-section__title">{{ t('ako.openWith.title') }}</h2>
      <p class="ako-section__subtitle">{{ t('ako.openWith.subtitle') }}</p>
      <ul role="list" class="open-list">
        <li
          v-for="b in openBalances"
          :key="`${b.other_id}:${b.trip_id}`"
          class="open-row"
        >
          <router-link :to="`/trip/${b.trip_id}/pera`" class="open-row__link">
            <MemberAvatar :name="b.other_name" size="sm" aria-hidden="true" />
            <div class="open-row__text">
              <span class="open-row__name">
                {{
                  b.net_centavos > 0
                    ? t('ako.openWith.youOwe', { name: b.other_name })
                    : t('ako.openWith.owesYou', { name: b.other_name })
                }}
              </span>
              <span class="open-row__trip">{{ b.trip_name }}</span>
            </div>
            <span
              class="open-row__amt"
              :class="
                b.net_centavos > 0
                  ? 'open-row__amt--owe'
                  : 'open-row__amt--owed'
              "
              >{{ formatPHP(Math.abs(b.net_centavos)) }}</span
            >
            <span class="ms open-row__chev" aria-hidden="true"
              >chevron_right</span
            >
          </router-link>
        </li>
      </ul>
    </section>

    <div v-if="openBalances.length > 0" class="ako-divider" />

    <!-- Language -->
    <section class="ako-section">
      <h2 class="ako-section__title">{{ t('ako.language.title') }}</h2>
      <div
        class="ako-lang-toggle"
        role="radiogroup"
        :aria-label="t('ako.language.title')"
      >
        <button
          type="button"
          class="ako-lang-btn"
          :class="{ 'ako-lang-btn--active': locale === 'en-US' }"
          :aria-pressed="locale === 'en-US'"
          @click="setLocale('en-US')"
        >
          {{ t('ako.language.en') }}
        </button>
        <button
          type="button"
          class="ako-lang-btn"
          :class="{ 'ako-lang-btn--active': locale === 'fil' }"
          :aria-pressed="locale === 'fil'"
          @click="setLocale('fil')"
        >
          {{ t('ako.language.fil') }}
        </button>
      </div>
    </section>

    <div class="ako-divider" />

    <!-- Push notifications (5a) -->
    <section class="ako-section">
      <h2 class="ako-section__title">{{ t('ako.push.title') }}</h2>
      <p class="ako-section__subtitle">{{ t('ako.push.subtitle') }}</p>

      <div v-if="push.supported.value" class="push-row">
        <div class="push-row__text">
          <span class="push-row__label">{{ t('ako.push.allowLabel') }}</span>
          <span
            class="push-row__status"
            :class="{
              'push-row__status--on': push.isSubscribed.value,
              'push-row__status--off': !push.isSubscribed.value
            }"
          >
            {{ push.isSubscribed.value ? t('ako.push.on') : t('ako.push.off') }}
          </span>
        </div>
        <button
          type="button"
          class="push-switch"
          role="switch"
          :aria-checked="push.isSubscribed.value"
          :aria-label="t('ako.push.allowLabel')"
          :disabled="pushBusy || push.permission.value === 'denied'"
          @click="togglePush"
        >
          <span
            class="push-switch__track"
            :class="{ 'push-switch__track--on': push.isSubscribed.value }"
          >
            <span
              class="push-switch__thumb"
              :class="{ 'push-switch__thumb--on': push.isSubscribed.value }"
            />
          </span>
        </button>
      </div>

      <p
        v-if="push.permission.value === 'denied'"
        class="push-blocked"
        role="status"
      >
        <span class="ms ms--sm" aria-hidden="true">block</span>
        {{ t('ako.push.blocked') }}
      </p>
      <p v-if="pushError" class="push-error" role="alert">{{ pushError }}</p>
      <p v-if="!push.supported.value" class="push-unsupported" role="status">
        <span class="ms ms--sm" aria-hidden="true">phone_disabled</span>
        {{ t('ako.push.unsupported') }}
      </p>
    </section>

    <div class="ako-divider" />

    <!-- 6c: AI assistance (opt-in) -->
    <section class="ako-section">
      <h2 class="ako-section__title">{{ t('ako.ai.title') }}</h2>
      <p class="ako-section__subtitle">{{ t('ako.ai.subtitle') }}</p>

      <div class="push-row">
        <div class="push-row__text">
          <span class="push-row__label">{{ t('ako.ai.allowLabel') }}</span>
          <span
            class="push-row__status"
            :class="{
              'push-row__status--on': ai.enabled.value,
              'push-row__status--off': !ai.enabled.value
            }"
          >
            {{ ai.enabled.value ? t('ako.ai.on') : t('ako.ai.off') }}
          </span>
        </div>
        <button
          type="button"
          class="push-switch"
          role="switch"
          :aria-checked="ai.enabled.value"
          :aria-label="t('ako.ai.allowLabel')"
          @click="toggleAi"
        >
          <span
            class="push-switch__track"
            :class="{ 'push-switch__track--on': ai.enabled.value }"
          >
            <span
              class="push-switch__thumb"
              :class="{ 'push-switch__thumb--on': ai.enabled.value }"
            />
          </span>
        </button>
      </div>

      <p v-if="ai.enabled.value" class="ai-usage" aria-live="polite">
        <span class="ms ms--sm" aria-hidden="true">bolt</span>
        {{ t('ako.ai.callsLeft', { n: aiCallsLeft }) }}
      </p>
      <p class="ai-hint">{{ t('ako.ai.hint') }}</p>
    </section>

    <div class="ako-divider" />

    <!-- Export my data (CLAUDE.md hard rule 6 — portable export) -->
    <section class="ako-section">
      <h2 class="ako-section__title">{{ t('ako.export.title') }}</h2>
      <p class="ako-section__subtitle">{{ t('ako.export.subtitle') }}</p>
      <button
        type="button"
        class="gala-btn gala-btn--outline ako-export-btn"
        :disabled="exporting"
        @click="handleExport"
      >
        <span class="ms ms--sm" aria-hidden="true">download</span>
        {{ exporting ? t('ako.export.building') : t('ako.export.cta') }}
      </button>
      <p v-if="exportError" class="ako-export-err" role="alert">{{
        exportError
      }}</p>
    </section>

    <div class="ako-divider" />

    <!-- About & legal -->
    <section class="ako-section">
      <h2 class="ako-section__title">{{ t('ako.legal.title') }}</h2>
      <nav class="ako-legal-links" :aria-label="t('ako.legal.title')">
        <router-link to="/privacy" class="ako-legal-link">
          <span class="ms ms--sm" aria-hidden="true">privacy_tip</span>
          {{ t('ako.legal.privacy') }}
          <span class="ms ako-legal-link__chev" aria-hidden="true"
            >chevron_right</span
          >
        </router-link>
        <router-link to="/terms" class="ako-legal-link">
          <span class="ms ms--sm" aria-hidden="true">description</span>
          {{ t('ako.legal.terms') }}
          <span class="ms ako-legal-link__chev" aria-hidden="true"
            >chevron_right</span
          >
        </router-link>
        <a class="ako-legal-link" href="mailto:support@gala.ph">
          <span class="ms ms--sm" aria-hidden="true">help_outline</span>
          {{ t('ako.legal.support') }}
          <span class="ms ako-legal-link__chev" aria-hidden="true"
            >open_in_new</span
          >
        </a>
      </nav>
    </section>

    <div class="ako-divider" />

    <!-- Sign out -->
    <section class="ako-section">
      <button
        type="button"
        class="ako-signout-btn"
        :disabled="signingOut"
        @click="handleSignOut"
      >
        {{ signingOut ? '…' : t('ako.signOut') }}
      </button>
    </section>

    <!-- Delete account (CLAUDE.md hard rule 6 — account deletion in-app) -->
    <section class="ako-section">
      <button
        type="button"
        class="ako-delete-btn"
        @click="showDeleteSheet = true"
      >
        <span class="ms ms--sm" aria-hidden="true">delete_forever</span>
        {{ t('ako.delete.cta') }}
      </button>
    </section>

    <q-dialog v-model="showDeleteSheet">
      <div class="del-sheet" role="dialog" :aria-label="t('ako.delete.title')">
        <div class="del-sheet__handle" aria-hidden="true" />
        <span class="ms ms--lg del-sheet__icon" aria-hidden="true"
          >warning</span
        >
        <h2 class="del-sheet__heading">{{ t('ako.delete.title') }}</h2>
        <p class="del-sheet__body">{{ t('ako.delete.body') }}</p>

        <ul class="del-list" role="list">
          <li>{{ t('ako.delete.loseTrips') }}</li>
          <li>{{ t('ako.delete.loseExpenses') }}</li>
          <li>{{ t('ako.delete.staysAsFormer') }}</li>
        </ul>

        <label class="del-confirm-row">
          <input
            v-model="deleteAcknowledged"
            type="checkbox"
            class="del-confirm-check"
          />
          <span>{{ t('ako.delete.acknowledge') }}</span>
        </label>

        <!-- Balance-open error state. Shows every trip the user has an
             unresolved balance in, each row deep-links into that trip's
             Pera tab so they can mark-paid or let it go. -->
        <div v-if="deleteBlocked" class="del-blocked" role="alert">
          <p class="del-blocked__title">{{ t('ako.delete.balanceOpen') }}</p>
          <p class="del-blocked__hint">
            {{
              t('ako.delete.balanceOpenHint', {
                n: deleteBlocked.openSettlementCount ?? 0
              })
            }}
          </p>

          <ul
            v-if="blockingTrips.length > 0"
            class="del-blocked__trips"
            role="list"
          >
            <li
              v-for="row in blockingTrips"
              :key="`${row.trip_id}:${row.other_id}`"
            >
              <router-link
                :to="`/trip/${row.trip_id}/pera`"
                class="del-blocked__trip"
              >
                <span class="del-blocked__trip-name">{{ row.trip_name }}</span>
                <span class="del-blocked__trip-sub">
                  {{
                    row.net_centavos > 0
                      ? t('ako.openWith.youOwe', { name: row.other_name })
                      : t('ako.openWith.owesYou', { name: row.other_name })
                  }}
                </span>
                <span class="ms del-blocked__chev" aria-hidden="true"
                  >chevron_right</span
                >
              </router-link>
            </li>
          </ul>

          <router-link v-else to="/" class="del-blocked__link">
            {{ t('ako.delete.goHome') }}
          </router-link>
        </div>

        <p v-if="deleteGenericError" class="del-error" role="alert">{{
          deleteGenericError
        }}</p>

        <div class="del-sheet__actions">
          <button
            type="button"
            class="gala-btn gala-btn--primary del-cta"
            :disabled="!deleteAcknowledged || deleting"
            @click="doDeleteAccount"
          >
            {{
              deleting ? t('ako.delete.deleting') : t('ako.delete.confirmCta')
            }}
          </button>
          <button
            type="button"
            class="gala-btn gala-btn--ghost"
            :disabled="deleting"
            @click="showDeleteSheet = false"
          >
            {{ t('common.close') }}
          </button>
        </div>
      </div>
    </q-dialog>

    <!-- Add handle sheet -->
    <q-dialog v-model="showAddHandle">
      <q-card class="add-handle-sheet">
        <div class="add-sheet__handle" aria-hidden="true" />
        <h2 class="add-sheet__title">{{ t('ako.paymentHandles.add') }}</h2>

        <div class="add-field">
          <span class="add-label">Method</span>
          <div class="handle-method-chips" role="radiogroup">
            <button
              v-for="m in METHODS"
              :key="m.value"
              type="button"
              class="cat-chip"
              :class="{ 'cat-chip--active': newHandle.method === m.value }"
              :aria-pressed="newHandle.method === m.value"
              @click="newHandle.method = m.value"
            >
              <span class="ms ms--sm" aria-hidden="true">{{ m.icon }}</span>
              {{ m.label }}
            </button>
          </div>
        </div>

        <div class="add-field">
          <label class="add-label" for="handle-number">{{
            t('ako.paymentHandles.number')
          }}</label>
          <input
            id="handle-number"
            v-model="newHandle.number"
            type="tel"
            class="gala-input"
            placeholder="09xxxxxxxxx"
            :disabled="addingHandle"
            maxlength="30"
          />
        </div>

        <div class="add-field">
          <label class="ako-checkbox-label">
            <input
              v-model="newHandle.isDefault"
              type="checkbox"
              class="ako-checkbox"
              :disabled="addingHandle"
            />
            {{ t('ako.paymentHandles.makeDefault') }}
          </label>
        </div>

        <p v-if="handleError" class="add-error" role="alert">{{
          handleError
        }}</p>

        <div class="add-sheet__actions">
          <button
            type="button"
            class="gala-btn gala-btn--outline"
            :disabled="addingHandle"
            @click="showAddHandle = false"
          >
            {{ t('ako.paymentHandles.cancel') }}
          </button>
          <button
            type="button"
            class="gala-btn gala-btn--primary"
            :disabled="addingHandle || !newHandle.number.trim()"
            @click="handleAddHandle"
          >
            {{ addingHandle ? '…' : t('ako.paymentHandles.save') }}
          </button>
        </div>
      </q-card>
    </q-dialog>
  </q-page>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted, nextTick } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useProfile } from '@/composables/useProfile'
import { usePush } from '@/composables/usePush'
import { useAI } from '@/composables/useAI'
import MemberAvatar from '@/components/MemberAvatar.vue'
import type { PaymentHandle } from '@/composables/useProfile'
import { supabase } from '@/boot/supabase'
import { formatPHP } from '@/composables/useCurrency'

const { t, locale } = useI18n()
const router = useRouter()
const authStore = useAuthStore()
const {
  handles,
  loadingHandles,
  loadHandles,
  updateName,
  addHandle,
  deleteHandle,
  requestAccountDeletion,
  exportMyData
} = useProfile()

const editingName = ref(false)
const nameValue = ref('')
const savingName = ref(false)
const nameInputRef = ref<HTMLInputElement | null>(null)
const signingOut = ref(false)
const showAddHandle = ref(false)
const addingHandle = ref(false)
const handleError = ref('')

// ── Account deletion ────────────────────────────────────────────────────
const showDeleteSheet = ref(false)
const deleteAcknowledged = ref(false)
const deleting = ref(false)
const deleteGenericError = ref('')
interface DeleteBlocked {
  openSettlementCount?: number
}
const deleteBlocked = ref<DeleteBlocked | null>(null)

// 7b: the delete sheet's balance-open error renders a tap-to-navigate list
// of the specific trips that are blocking. Reuse `openBalances` so there is
// one source of truth and the list is already pre-fetched on mount.
const blockingTrips = computed(() => openBalances.value)

// ── Export my data (7b — CLAUDE.md hard rule 6) ───────────────────────
const exporting = ref(false)
const exportError = ref('')

const newHandle = reactive<{
  method: PaymentHandle['method']
  number: string
  isDefault: boolean
}>({
  method: 'gcash',
  number: '',
  isDefault: false
})

const METHODS = [
  { value: 'gcash' as const, icon: 'phone_iphone', label: 'GCash' },
  { value: 'maya' as const, icon: 'phone_iphone', label: 'Maya' },
  { value: 'bank' as const, icon: 'account_balance', label: 'Bank' },
  { value: 'cash' as const, icon: 'payments', label: 'Cash' }
]

const push = usePush()
const pushBusy = ref(false)
const pushError = ref('')

async function togglePush() {
  if (pushBusy.value) return
  pushBusy.value = true
  pushError.value = ''
  if (push.isSubscribed.value) {
    const ok = await push.unsubscribe()
    if (!ok) pushError.value = t('ako.push.toggleError')
  } else {
    const result = await push.subscribe()
    if (!result.ok) {
      pushError.value =
        result.reason === 'permission_denied'
          ? t('ako.push.permissionDenied')
          : result.reason === 'unsupported'
            ? t('ako.push.unsupported')
            : result.reason === 'no_vapid_key'
              ? t('ako.push.noKey')
              : t('ako.push.toggleError')
    }
  }
  pushBusy.value = false
}

// 6c: AI toggle + usage counter (local opt-in, 5 calls/hr/user ledger via useAI)
const ai = useAI()
const aiCallsLeft = ref(5)

// ── 6d: Open balances across trips ───────────────────────────────────────
// One row per (other person, trip) with an open balance. Positive net means
// the current user still owes that person. Query directly (not via
// useCrossTripMemory.openBalanceAcross, which is pair-at-a-time) so a single
// round-trip gets the whole list sorted by oldest-unpaid.

interface OpenBalanceRow {
  other_id: string
  other_name: string
  trip_id: string
  trip_name: string
  net_centavos: number // + → you owe; - → owed to you
  oldest_at: string | null
}

const openBalances = ref<OpenBalanceRow[]>([])

async function loadOpenBalances() {
  const uid = authStore.user?.id
  if (!uid) {
    openBalances.value = []
    return
  }

  const { data, error } = await supabase
    .from('settlements')
    .select(`
      from_id, to_id, amount_centavos, status, created_at,
      trip_id,
      trips!settlements_trip_id_fkey(id, name),
      from:profiles!settlements_from_id_fkey(display_name),
      to:profiles!settlements_to_id_fkey(display_name)
    `)
    .in('status', ['pending', 'paid'])
    .or(`from_id.eq.${uid},to_id.eq.${uid}`)

  if (error || !data) {
    openBalances.value = []
    return
  }

  // Group by (other_id, trip_id) and net the amounts.
  const grouped = new Map<string, OpenBalanceRow>()
  for (const row of data) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const r = row as any
    const isFrom = r.from_id === uid
    const otherId = isFrom ? r.to_id : r.from_id
    const otherName =
      (isFrom ? r.to?.display_name : r.from?.display_name) ||
      t('common.formerMember')
    const tripId = r.trip_id as string
    const tripName = r.trips?.name ?? '?'
    const key = `${otherId}:${tripId}`
    const amt = Number(r.amount_centavos ?? 0)

    const prev = grouped.get(key) ?? {
      other_id: otherId,
      other_name: otherName,
      trip_id: tripId,
      trip_name: tripName,
      net_centavos: 0,
      oldest_at: null
    }
    prev.net_centavos += isFrom ? amt : -amt
    if (!prev.oldest_at || r.created_at < prev.oldest_at)
      prev.oldest_at = r.created_at
    grouped.set(key, prev)
  }

  openBalances.value = Array.from(grouped.values())
    .filter(b => b.net_centavos !== 0)
    .sort((a, b) => ((a.oldest_at ?? '') < (b.oldest_at ?? '') ? -1 : 1))
}

async function refreshAiUsage() {
  aiCallsLeft.value = await ai.callsLeftThisHour()
}

async function toggleAi() {
  ai.setEnabled(!ai.enabled.value)
  if (ai.enabled.value) await refreshAiUsage()
}

onMounted(async () => {
  await loadHandles()
  await push.refresh()
  await loadOpenBalances()
  if (ai.enabled.value) await refreshAiUsage()
})

function methodIcon(method: string): string {
  return METHODS.find(m => m.value === method)?.icon ?? 'payments'
}

function startEditName() {
  nameValue.value = authStore.profile?.display_name ?? ''
  editingName.value = true
  nextTick(() => nameInputRef.value?.focus())
}

function cancelNameEdit() {
  editingName.value = false
}

async function saveNameEdit() {
  if (!nameValue.value.trim()) return
  savingName.value = true
  await updateName(nameValue.value)
  savingName.value = false
  editingName.value = false
}

// ── Export my data ────────────────────────────────────────────────────
// Server-side RPC does the aggregation (profile + handles + every trip
// bundle + ai_usage + push_subscriptions). We just wrap the returned
// JSON string in a Blob + download anchor.
async function handleExport() {
  exporting.value = true
  exportError.value = ''

  try {
    const json = await exportMyData()
    if (!json) {
      exportError.value = t('ako.export.error')
      return
    }
    const blob = new Blob([json], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    const today = new Date().toISOString().slice(0, 10)
    a.href = url
    a.download = `gala-export-${today}.json`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  } catch (e) {
    exportError.value = (e as Error).message || t('ako.export.error')
  } finally {
    exporting.value = false
  }
}

async function handleSignOut() {
  signingOut.value = true
  await authStore.signOut()
  void router.replace('/auth/sign-in')
}

async function doDeleteAccount() {
  deleting.value = true
  deleteGenericError.value = ''
  deleteBlocked.value = null
  const result = await requestAccountDeletion()
  deleting.value = false
  if (result.ok) {
    // Sign out and route away. The RPC handles the actual destruction.
    await authStore.signOut()
    void router.replace('/auth/sign-in')
    return
  }
  if (result.reason === 'balance_open') {
    deleteBlocked.value = { openSettlementCount: result.openSettlementCount }
    return
  }
  if (result.reason === 'not_signed_in') {
    deleteGenericError.value = t('auth.signIn.error')
    return
  }
  deleteGenericError.value = result.message ?? t('ako.delete.genericError')
}

async function removeHandle(id: string) {
  await deleteHandle(id)
}

async function handleAddHandle() {
  handleError.value = ''
  if (!newHandle.number.trim()) return
  addingHandle.value = true
  const ok = await addHandle(
    newHandle.method,
    newHandle.number,
    newHandle.isDefault
  )
  addingHandle.value = false
  if (!ok) {
    handleError.value = 'Could not save. Try again.'
    return
  }
  newHandle.number = ''
  newHandle.isDefault = false
  showAddHandle.value = false
}

function setLocale(lang: string) {
  locale.value = lang
  localStorage.setItem('locale', lang)
}
</script>

<style scoped lang="scss">
.ako-page {
  display: flex;
  flex-direction: column;
  min-height: 100%;
  padding-bottom: env(safe-area-inset-bottom, 0);
}

.ako-section {
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.ako-divider {
  height: 1px;
  background: var(--gala-card-border);
  margin: 0 20px;
}

// Profile
.ako-profile {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
}

.ako-name-row {
  display: flex;
  align-items: center;
  gap: 8px;
}

.ako-name {
  font-family: var(--gala-font-title);
  font-size: 1.375rem;
  font-weight: 700;
  color: var(--gala-tinta);
  margin: 0;
}

.ako-email {
  font-size: 0.875rem;
  color: var(--gala-muted);
  margin: 0;
}

.ako-name-edit {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.ako-name-edit__actions {
  display: flex;
  gap: 8px;
  .gala-btn {
    flex: 1;
    min-height: 44px;
  }
}

.ako-icon-btn {
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: none;
  border-radius: 50%;
  background: var(--gala-card-border);
  color: var(--gala-muted);
  cursor: pointer;

  &--danger {
    color: var(--gala-danger-text);
    background: rgba(158, 47, 32, 0.08);
  }
  &:focus-visible {
    outline: 2px solid var(--gala-dagat);
    outline-offset: 2px;
  }
}

// Section headings
.ako-section__title {
  font-family: var(--gala-font-title);
  font-size: 1rem;
  font-weight: 700;
  color: var(--gala-tinta);
  margin: 0;
}

.ako-section__subtitle {
  font-size: 0.8125rem;
  color: var(--gala-muted);
  margin: 0;
  line-height: 1.4;
}

// Payment handles
.ako-skeleton-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.ako-skeleton {
  height: 56px;
  border-radius: 10px;
  background: var(--gala-card-border);
}

.ako-handle-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.ako-handle-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 0;
  border-bottom: 1px solid var(--gala-card-border);

  &:last-child {
    border-bottom: none;
  }
}

.ako-handle-left {
  display: flex;
  align-items: center;
  gap: 12px;
}

.ako-handle-icon {
  color: var(--gala-dagat);
}

.ako-handle-method {
  font-size: 0.9375rem;
  font-weight: 600;
  color: var(--gala-tinta);
  margin: 0;
  display: flex;
  align-items: center;
  gap: 6px;
}

.ako-handle-default {
  font-size: 0.6875rem;
  font-weight: 700;
  padding: 2px 7px;
  border-radius: 99px;
  background: rgba(46, 139, 87, 0.12);
  color: var(--gala-dahon-text);
}

.ako-handle-number {
  font-family: var(--gala-font-money);
  font-size: 0.8125rem;
  color: var(--gala-muted);
  margin: 2px 0 0;
}

.ako-empty-hint {
  font-size: 0.875rem;
  color: var(--gala-muted);
  margin: 0;
}

.ako-add-handle-btn {
  display: inline-flex;
  align-items: center;
  min-height: 44px;
  padding: 0 4px;
  border: none;
  background: none;
  color: var(--gala-dagat);
  font-family: var(--gala-font-ui);
  font-size: 0.9375rem;
  font-weight: 600;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;

  &:focus-visible {
    outline: 2px solid var(--gala-dagat);
    outline-offset: 2px;
    border-radius: 4px;
  }
}

// Language toggle
.ako-lang-toggle {
  display: flex;
  border: 1.5px solid var(--gala-card-border);
  border-radius: 10px;
  overflow: hidden;
  align-self: flex-start;
}

.ako-lang-btn {
  flex: 1;
  min-height: 44px;
  padding: 0 20px;
  border: none;
  background: #fff;
  color: var(--gala-muted);
  font-family: var(--gala-font-ui);
  font-size: 0.9375rem;
  font-weight: 600;
  cursor: pointer;
  transition:
    background 0.12s,
    color 0.12s;

  &--active {
    background: var(--gala-tinta);
    color: #fff;
  }

  &:focus-visible {
    outline: 2px solid var(--gala-dagat);
    outline-offset: -2px;
  }
}

// Sign out
.ako-signout-btn {
  min-height: 50px;
  padding: 0;
  border: none;
  background: none;
  color: var(--gala-jeep);
  font-family: var(--gala-font-ui);
  font-size: 1rem;
  font-weight: 700;
  cursor: pointer;
  align-self: flex-start;
  -webkit-tap-highlight-color: transparent;

  &:disabled {
    opacity: 0.5;
  }
  &:focus-visible {
    outline: 2px solid var(--gala-dagat);
    outline-offset: 2px;
    border-radius: 4px;
  }
}

.ako-delete-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  align-self: flex-start;
  min-height: 44px;
  padding: 0 4px;
  border: none;
  background: none;
  color: var(--gala-muted);
  font-family: var(--gala-font-ui);
  font-size: 0.8125rem;
  font-weight: 600;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;

  &:focus-visible {
    outline: 2px solid var(--gala-dagat);
    outline-offset: 2px;
    border-radius: 4px;
  }
}

// ── Delete-account sheet ───────────────────────────────────────────────
.del-sheet {
  width: 100%;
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

  &__icon {
    align-self: center;
    color: var(--gala-jeep);
    font-size: 48px !important;
    margin: 2px 0;
  }

  &__heading {
    font-family: var(--gala-font-title);
    font-size: 1.25rem;
    font-weight: 800;
    color: var(--gala-tinta);
    text-align: center;
    margin: 0;
  }

  &__body {
    font-size: 0.875rem;
    color: var(--gala-muted);
    text-align: center;
    margin: 0 0 4px;
  }

  &__actions {
    display: flex;
    flex-direction: column;
    gap: 8px;
    padding-top: 4px;
  }
}

.del-list {
  list-style: disc;
  padding: 0 20px;
  margin: 0;
  color: var(--gala-tinta);
  font-size: 0.8125rem;

  li {
    padding: 2px 0;
  }
}

.del-confirm-row {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 12px;
  background: #fff;
  border: 1px solid var(--gala-card-border);
  border-radius: 10px;
  font-size: 0.875rem;
  color: var(--gala-tinta);
  min-height: 48px;
  cursor: pointer;
}

.del-confirm-check {
  width: 20px;
  height: 20px;
  accent-color: var(--gala-tinta);
  flex-shrink: 0;
}

.del-blocked {
  background: rgba(200, 64, 47, 0.08);
  border: 1px solid rgba(200, 64, 47, 0.25);
  border-radius: 10px;
  padding: 10px 12px;
  display: flex;
  flex-direction: column;
  gap: 4px;

  &__title {
    font-weight: 700;
    font-size: 0.875rem;
    color: var(--gala-danger-text);
    margin: 0;
  }
  &__hint {
    font-size: 0.8125rem;
    color: var(--gala-tinta);
    margin: 0;
  }
  &__link {
    font-family: var(--gala-font-ui);
    font-size: 0.8125rem;
    font-weight: 700;
    color: var(--gala-dagat);
    text-decoration: underline;
    margin-top: 4px;
    min-height: 32px;
    display: inline-flex;
    align-items: center;
  }

  &__trips {
    list-style: none;
    margin: 6px 0 0;
    padding: 0;
    display: flex;
    flex-direction: column;
    gap: 4px;
  }

  &__trip {
    display: grid;
    grid-template-columns: 1fr auto;
    gap: 2px 8px;
    align-items: center;
    padding: 8px 10px;
    background: #fff;
    border: 1px solid var(--gala-card-border);
    border-radius: 8px;
    min-height: 56px;
    text-decoration: none;
    color: var(--gala-tinta);

    &:focus-visible {
      outline: 2px solid var(--gala-dagat);
      outline-offset: 2px;
    }
  }

  &__trip-name {
    font-weight: 700;
    font-size: 0.875rem;
    grid-column: 1;
  }

  &__trip-sub {
    font-size: 0.75rem;
    color: var(--gala-muted);
    grid-column: 1;
  }

  &__chev {
    grid-column: 2;
    grid-row: 1 / span 2;
    color: var(--gala-muted);
    font-size: 20px !important;
  }
}

// ── 7b: Export my data ──────────────────────────────────────────────────
.ako-export-btn {
  align-self: flex-start;
  min-height: 44px;
  padding: 0 16px;
  display: inline-flex;
  align-items: center;
  gap: 6px;

  .ms {
    color: inherit;
  }
}

.ako-export-err {
  font-size: 0.8125rem;
  color: var(--gala-danger-text);
  margin: 0;
}

// ── 7b: About & legal ──────────────────────────────────────────────────
.ako-legal-links {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.ako-legal-link {
  display: flex;
  align-items: center;
  gap: 10px;
  min-height: 48px;
  padding: 10px 2px;
  font-size: 0.9375rem;
  font-weight: 500;
  color: var(--gala-tinta);
  text-decoration: none;
  border-bottom: 1px solid var(--gala-card-border);
  -webkit-tap-highlight-color: transparent;

  &:last-child {
    border-bottom: none;
  }
  &:focus-visible {
    outline: 2px solid var(--gala-dagat);
    outline-offset: 2px;
    border-radius: 4px;
  }

  .ms {
    color: var(--gala-dagat);
  }

  &__chev {
    margin-left: auto;
    color: var(--gala-muted);
    font-size: 20px !important;
  }
}

.del-error {
  font-size: 0.8125rem;
  color: var(--gala-danger-text);
  background: rgba(200, 64, 47, 0.08);
  border-radius: 8px;
  padding: 8px 12px;
  margin: 0;
}

.del-cta {
  background: var(--gala-jeep) !important;
  color: #fff !important;
  min-height: 52px;
}

// Add handle sheet
.add-handle-sheet {
  border-radius: 24px !important;
  padding: 12px 20px 32px;
  background: var(--gala-papel);
  display: flex;
  flex-direction: column;
  gap: 16px;
  max-height: 85vh;
  overflow-y: auto;
}

.add-sheet__handle {
  width: 36px;
  height: 4px;
  border-radius: 2px;
  background: var(--gala-card-border);
  align-self: center;
  margin-bottom: 4px;
}

.add-sheet__title {
  font-family: var(--gala-font-title);
  font-size: 1.375rem;
  font-weight: 700;
  color: var(--gala-tinta);
  margin: 0;
}

.add-field {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.add-label {
  font-size: 0.8125rem;
  font-weight: 600;
  color: var(--gala-tinta);
}

.add-error {
  font-size: 0.875rem;
  color: var(--gala-danger-text);
  margin: 0;
}

.handle-method-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.cat-chip {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  min-height: 36px;
  padding: 0 12px;
  border-radius: 99px;
  border: 1.5px solid var(--gala-card-border);
  background: #fff;
  color: var(--gala-muted);
  font-family: var(--gala-font-ui);
  font-size: 0.8125rem;
  font-weight: 600;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;

  &--active {
    border-color: var(--gala-jeep);
    background: rgba(200, 64, 47, 0.07);
    color: var(--gala-jeep);
  }

  &:focus-visible {
    outline: 2px solid var(--gala-dagat);
    outline-offset: 2px;
  }
}

.ako-checkbox-label {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 0.9375rem;
  color: var(--gala-tinta);
  cursor: pointer;
  min-height: 44px;
}

.ako-checkbox {
  width: 20px;
  height: 20px;
  accent-color: var(--gala-jeep);
  flex-shrink: 0;
}

.add-sheet__actions {
  display: flex;
  gap: 10px;
  margin-top: 4px;
  .gala-btn {
    flex: 1;
  }
}

// ── Push notifications ──────────────────────────────────────────────────────
.push-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 10px 0;
  min-height: 44px;
}
.push-row__text {
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.push-row__label {
  font-size: 0.9375rem;
  color: var(--gala-tinta);
  font-weight: 500;
}
.push-row__status {
  font-size: 0.75rem;
  font-weight: 600;

  &--on {
    color: var(--gala-dahon-text);
  }
  &--off {
    color: var(--gala-muted);
  }
}
.push-switch {
  width: 44px;
  height: 44px;
  background: none;
  border: none;
  padding: 0;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  -webkit-tap-highlight-color: transparent;

  &:disabled {
    opacity: 0.4;
    cursor: not-allowed;
  }
  &:focus-visible {
    outline: 2px solid var(--gala-dagat);
    outline-offset: 2px;
    border-radius: 4px;
  }
}
.push-switch__track {
  position: relative;
  width: 44px;
  height: 26px;
  border-radius: 99px;
  background: var(--gala-card-border);
  transition: background 0.16s;

  &--on {
    background: var(--gala-dahon-fill);
  }
}
.push-switch__thumb {
  position: absolute;
  top: 3px;
  left: 3px;
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background: #fff;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.2);
  transition: left 0.16s;

  &--on {
    left: 21px;
  }
}
@media (prefers-reduced-motion: reduce) {
  .push-switch__track,
  .push-switch__thumb {
    transition: none;
  }
}
.push-blocked,
.push-unsupported {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 0.8125rem;
  color: var(--gala-muted);
  margin: 4px 0 0;
}
.push-error {
  font-size: 0.8125rem;
  color: var(--gala-danger-text);
  margin: 4px 0 0;
}

// ── 6c: AI assistance usage line ──────────────────────────────────────────
.ai-usage {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 0.8125rem;
  font-weight: 600;
  color: var(--gala-dahon-text);
  background: rgba(38, 122, 76, 0.08);
  border-radius: 8px;
  padding: 8px 12px;
  margin: 8px 0 4px;

  .ms {
    color: inherit;
  }
}

.ai-hint {
  font-size: 0.75rem;
  color: var(--gala-muted);
  margin: 4px 0 0;
}

// ── 6d: Open-balance list on Ako ───────────────────────────────────────────
.open-list {
  list-style: none;
  margin: 10px 0 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.open-row {
  background: #fff;
  border: 1px solid var(--gala-card-border);
  border-radius: 10px;

  &__link {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 10px 12px;
    min-height: 56px;
    text-decoration: none;
    color: var(--gala-tinta);

    &:hover {
      background: var(--gala-papel);
    }
    &:focus-visible {
      outline: 2px solid var(--gala-dagat);
      outline-offset: -2px;
      border-radius: inherit;
    }
  }

  &__text {
    flex: 1;
    display: flex;
    flex-direction: column;
    min-width: 0;
  }
  &__name {
    font-size: 0.9375rem;
    font-weight: 600;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  &__trip {
    font-size: 0.75rem;
    color: var(--gala-muted);
  }
  &__amt {
    font-family: var(--gala-font-money);
    font-weight: 700;
    font-size: 0.9375rem;
    white-space: nowrap;

    &--owe {
      color: var(--gala-jeep);
    }
    &--owed {
      color: var(--gala-dahon-text);
    }
  }
  &__chev {
    color: var(--gala-muted);
    flex-shrink: 0;
  }
}
</style>
