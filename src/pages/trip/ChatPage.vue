<template>
  <q-page class="chat-page">
    <!-- Loading -->
    <div v-if="loading && messages.length === 0" class="chat-state">
      <div v-for="i in 4" :key="i" class="chat-skeleton" />
    </div>

    <!-- Error -->
    <div
      v-else-if="error && messages.length === 0"
      class="chat-state chat-state--center"
    >
      <span class="ms ms--lg" aria-hidden="true">error_outline</span>
      <p>{{ error }}</p>
      <button type="button" class="gala-btn gala-btn--outline" @click="reload">
        {{ t('common.tryAgain') }}
      </button>
    </div>

    <!-- Empty -->
    <div
      v-else-if="!loading && messages.length === 0"
      class="chat-empty-pad"
    >
      <GEmptyState
        icon="forum"
        :title="t('empty.chat.title')"
        :body="t('empty.chat.body')"
      />
    </div>

    <!-- Messages -->
    <div v-else ref="scrollEl" class="chat-scroll" @scroll="onScroll">
      <!-- Load older button -->
      <button
        v-if="canLoadOlder"
        type="button"
        class="chat-load-older"
        :disabled="loadingOlder"
        @click="loadOlder"
      >
        {{ loadingOlder ? t('chat.loading') : t('chat.loadOlder') }}
      </button>

      <template v-for="(group, gi) in groupedMessages" :key="`g${gi}`">
        <!-- Date separator -->
        <div class="chat-date" aria-hidden="true">{{ group.label }}</div>

        <!-- Message bubble -->
        <div
          v-for="m in group.messages"
          :key="m.id"
          class="chat-row"
          :class="{ 'chat-row--own': m.profile_id === currentUserId }"
        >
          <MemberAvatar
            v-if="m.profile_id !== currentUserId && m.showAvatar"
            :name="m.display_name"
            size="sm"
            aria-hidden="true"
          />
          <div
            v-else-if="m.profile_id !== currentUserId"
            class="chat-avatar-spacer"
            aria-hidden="true"
          />

          <div class="chat-bubble-wrap">
            <span
              v-if="m.profile_id !== currentUserId && m.showAvatar"
              class="chat-name"
            >
              {{ m.display_name }}
            </span>

            <!-- Reply preview -->
            <div
              v-if="m.reply_to_id && findReply(m.reply_to_id)"
              class="chat-reply"
            >
              <span class="chat-reply__name">{{
                findReply(m.reply_to_id)!.display_name
              }}</span>
              <span class="chat-reply__body">{{
                findReply(m.reply_to_id)!.body
              }}</span>
            </div>

            <!-- Bubble. Long-press / right-click opens the actions sheet
                 (5ae). The "More" button provides a keyboard + mouse path. -->
            <div
              class="chat-bubble"
              :class="{
                'chat-bubble--own': m.profile_id === currentUserId,
                'chat-bubble--deleted': !!m.deleted_at,
                'chat-bubble--pinned': m.pinned
              }"
              @contextmenu.prevent="openActionsFor(m)"
            >
              <img
                v-if="m.attachment_url"
                :src="m.attachment_url"
                class="chat-attach"
                :alt="t('chat.imageAlt')"
                loading="lazy"
              />
              <p v-if="!m.deleted_at" class="chat-text">{{ m.body }}</p>
              <p v-else class="chat-text chat-text--deleted">{{
                t('chat.deleted')
              }}</p>

              <span class="chat-time" aria-hidden="true">
                {{ formatTime(m.created_at) }}
                <span v-if="m.edited_at" class="chat-edited">{{
                  t('chat.edited')
                }}</span>
              </span>
            </div>

            <!-- Reactions -->
            <div v-if="m.reactions.length > 0" class="chat-reactions">
              <button
                v-for="group in groupReactions(m.reactions)"
                :key="group.emoji"
                type="button"
                class="chat-reaction-chip"
                :class="{ 'chat-reaction-chip--mine': group.mine }"
                :aria-label="`${group.emoji} ${t('chat.reactionsN', { n: group.count })}`"
                @click.stop="toggleReaction(m.id, group.emoji)"
              >
                {{ group.emoji }} {{ group.count }}
              </button>
            </div>

            <!-- "More" button: keyboard + mouse path to the actions sheet
                 (contextmenu handles the touch long-press). -->
            <button
              v-if="!m.deleted_at"
              type="button"
              class="chat-more-btn"
              :aria-label="t('chat.actions.title')"
              @click.stop="openActionsFor(m)"
            >
              <span class="ms ms--sm" aria-hidden="true">more_horiz</span>
            </button>
          </div>
        </div>
      </template>

      <div ref="bottomAnchor" />
    </div>

    <!-- Composer -->
    <div class="chat-composer">
      <!-- Reply chip -->
      <div v-if="replyTo" class="chat-reply-chip">
        <span class="ms ms--sm" aria-hidden="true">reply</span>
        <div class="chat-reply-chip__body">
          <span class="chat-reply-chip__name">{{ replyTo.display_name }}</span>
          <span class="chat-reply-chip__text">{{
            replyTo.body.slice(0, 60)
          }}</span>
        </div>
        <button
          type="button"
          class="chat-reply-chip__close"
          :aria-label="t('common.close')"
          @click="replyTo = null"
        >
          <span class="ms ms--sm" aria-hidden="true">close</span>
        </button>
      </div>

      <!-- Image preview -->
      <div v-if="pendingImageUrl" class="chat-pending-image">
        <img :src="pendingImageUrl" :alt="t('chat.imageAlt')" />
        <button
          type="button"
          class="chat-pending-image__close"
          :aria-label="t('common.close')"
          @click="clearPendingImage"
        >
          <span class="ms ms--sm" aria-hidden="true">close</span>
        </button>
      </div>

      <!-- Mention picker overlay (5af). Positioned above the composer when
           the user is typing inside an @ token. -->
      <MentionPicker
        v-if="mentionResults.length > 0"
        class="chat-mention-overlay"
        :members="mentionResults"
        :active="mentionActive"
        @pick="pickMention"
        @hover="mentionActive = $event"
      />

      <div class="chat-composer__row">
        <!-- + menu (5ag) replaces the single image-attach button. -->
        <button
          type="button"
          class="chat-plus-btn"
          :aria-label="t('chat.plus.open')"
          :disabled="sending"
          @click="showPlusSheet = true"
        >
          <span class="ms ms--sm" aria-hidden="true">add</span>
        </button>
        <input
          ref="fileInput"
          type="file"
          accept="image/*"
          class="chat-file-hidden"
          tabindex="-1"
          aria-hidden="true"
          @change="onFileChange"
        />

        <textarea
          ref="inputEl"
          v-model="draft"
          class="chat-input"
          :placeholder="t('chat.placeholder')"
          :aria-label="t('chat.placeholder')"
          rows="1"
          maxlength="2000"
          :disabled="sending"
          @keydown.enter.exact.prevent="onComposerEnter"
          @keydown.down.prevent="
            mentionResults.length > 0 &&
            (mentionActive = Math.min(
              mentionActive + 1,
              mentionResults.length - 1
            ))
          "
          @keydown.up.prevent="
            mentionResults.length > 0 &&
            (mentionActive = Math.max(mentionActive - 1, 0))
          "
          @keydown.esc="mentionResults.length > 0 && (mentionQuery = null)"
          @input="onComposerInput"
          @keyup="updateMentionQuery"
          @click="updateMentionQuery"
        />

        <!-- Mic button (5c). Stubbed — voice recording ships in commit #4. -->
        <button
          type="button"
          class="chat-mic-btn"
          :aria-label="t('chat.voice.open')"
          :disabled="sending"
          @click="onMicTap"
        >
          <span class="ms ms--sm" aria-hidden="true">mic</span>
        </button>

        <button
          type="button"
          class="chat-send-btn"
          :disabled="!canSend || sending"
          :aria-label="t('chat.send')"
          @click="doSend"
        >
          <span class="ms ms--sm" aria-hidden="true">{{
            sending ? 'hourglass_empty' : 'send'
          }}</span>
        </button>
      </div>
    </div>

    <!-- Toast for stubbed actions. -->
    <div v-if="toast" class="chat-toast" role="status">{{ toast }}</div>

    <!-- 5ae: Message actions sheet (long-press / more button) -->
    <MessageActionsSheet
      v-if="actionsTarget"
      v-model="showActionsSheet"
      :mine-emojis="mineEmojisFor(actionsTarget)"
      :pinned="actionsTarget.pinned"
      :can-delete="actionsTarget.profile_id === currentUserId"
      @react="onActionsReact"
      @pick="onActionsPick"
    />

    <!-- 5ag: + menu -->
    <ChatPlusSheet v-model="showPlusSheet" @pick="onPlusPick" />
  </q-page>
</template>

<script setup lang="ts">
import {
  ref,
  computed,
  onMounted,
  onBeforeUnmount,
  nextTick,
  watch,
  inject
} from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import {
  useChat,
  type ChatMessage,
  type ChatReaction
} from '@/composables/useChat'
import { useMembers } from '@/composables/useMembers'
import { useAuthStore } from '@/stores/auth'
import { supabase } from '@/boot/supabase'
import MemberAvatar from '@/components/MemberAvatar.vue'
import GEmptyState from '@/components/g/GEmptyState.vue'
import MentionPicker from '@/components/MentionPicker.vue'
import MessageActionsSheet, {
  type MessageAction
} from '@/components/MessageActionsSheet.vue'
import ChatPlusSheet, { type PlusAction } from '@/components/ChatPlusSheet.vue'
import { parseMentions, type MentionMember } from '@/engine/mentions'
import {
  mentionQueryAt,
  filterMentionMembers,
  EVERYONE,
  ORGANIZERS,
  type MentionQuery
} from '@/engine/mentionFilter'

const { t } = useI18n()
const route = useRoute()
const router = useRouter()
const authStore = useAuthStore()

const tripId = route.params['id'] as string
const currentUserId = computed(() => authStore.user?.id ?? '')

const {
  messages,
  loading,
  error,
  listMessages,
  markRead,
  sendMessage,
  deleteMessage,
  react,
  unreact,
  pinMessage,
  subscribe,
  unsubscribe
} = useChat()

const { members, listMembers } = useMembers()

const draft = ref('')
const sending = ref(false)
const replyTo = ref<ChatMessage | null>(null)
const loadingOlder = ref(false)
const canLoadOlder = ref(true)
const scrollEl = ref<HTMLElement | null>(null)
const bottomAnchor = ref<HTMLElement | null>(null)
const inputEl = ref<HTMLTextAreaElement | null>(null)
const fileInput = ref<HTMLInputElement | null>(null)
const pendingImage = ref<Blob | null>(null)
const pendingImageUrl = ref<string | null>(null)

// 5ae / 5ag sheet state
const showActionsSheet = ref(false)
const actionsTarget = ref<ChatMessage | null>(null)
const showPlusSheet = ref(false)
const toast = ref('')
let toastTimer: ReturnType<typeof setTimeout> | null = null

// 5af mention picker state
const mentionQuery = ref<MentionQuery | null>(null)
const mentionActive = ref(0)

// Add-expense opener provided by TripLayout for the "+ → Log expense" action.
const openAddExpense = inject<(() => void) | null>('openAddExpense', null)

const canSend = computed(
  () => draft.value.trim().length > 0 || pendingImage.value !== null
)

// Build the MentionMember list from trip_members for the engine helpers.
// handle = display_name with spaces removed + lowercased, so the trigger regex
// ([\p{L}\p{N}_]) can match it.
const mentionMembers = computed<MentionMember[]>(() =>
  members.value.map(m => ({
    profileId: m.profile_id,
    handle: m.display_name.replace(/\s+/g, '').toLowerCase(),
    role: (m.role as MentionMember['role']) ?? 'member'
  }))
)

const mentionResults = computed(() =>
  mentionQuery.value
    ? filterMentionMembers(mentionMembers.value, mentionQuery.value.prefix)
    : []
)

interface DisplayMessage extends ChatMessage {
  showAvatar: boolean
}
interface MessageGroup {
  date: string
  label: string
  messages: DisplayMessage[]
}

const groupedMessages = computed<MessageGroup[]>(() => {
  const groups: MessageGroup[] = []
  for (const m of messages.value) {
    const date = m.created_at.slice(0, 10)
    const last = groups[groups.length - 1]
    const prev = last?.messages[last.messages.length - 1]
    const showAvatar = !prev || prev.profile_id !== m.profile_id
    const dm: DisplayMessage = { ...m, showAvatar }
    if (last && last.date === date) {
      last.messages.push(dm)
    } else {
      groups.push({ date, label: formatDateLabel(date), messages: [dm] })
    }
  }
  return groups
})

// ── Lifecycle ────────────────────────────────────────────────────────────────

onMounted(async () => {
  await Promise.all([listMessages(tripId), listMembers(tripId)])
  await subscribe(tripId)
  await nextTick()
  scrollToBottom()
  await markRead(tripId)
})

onBeforeUnmount(() => {
  unsubscribe()
  if (pendingImageUrl.value) URL.revokeObjectURL(pendingImageUrl.value)
  void markRead(tripId)
})

// Auto-scroll when new messages arrive, only if we're already near the bottom.
watch(
  () => messages.value.length,
  async () => {
    if (!scrollEl.value) return
    const el = scrollEl.value
    const atBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 120
    await nextTick()
    if (atBottom) scrollToBottom()
    void markRead(tripId)
  }
)

async function reload() {
  await listMessages(tripId)
  scrollToBottom()
}

// ── Older-messages pager ────────────────────────────────────────────────────

async function loadOlder() {
  if (loadingOlder.value || messages.value.length === 0) return
  loadingOlder.value = true
  const before = messages.value[0]!.created_at
  const prevCount = messages.value.length
  await listMessages(tripId, before)
  loadingOlder.value = false
  // If nothing new came in, assume we've hit the end
  if (messages.value.length === prevCount) canLoadOlder.value = false
}

function onScroll() {
  if (!scrollEl.value) return
  if (
    scrollEl.value.scrollTop < 60 &&
    canLoadOlder.value &&
    !loadingOlder.value
  ) {
    void loadOlder()
  }
}

function scrollToBottom() {
  bottomAnchor.value?.scrollIntoView({ block: 'end' })
}

// ── Send / delete ────────────────────────────────────────────────────────────

async function doSend() {
  if (!canSend.value || sending.value) return
  sending.value = true
  let attachmentUrl: string | undefined
  if (pendingImage.value) {
    attachmentUrl = (await uploadImage(pendingImage.value)) ?? undefined
  }

  // 5af: resolve @-mentions against the live member list before posting so
  // message_mentions rows (and later push notifications) line up with what
  // the user typed. parseMentions expands @everyone + @organizers.
  const mentionIds = parseMentions(draft.value, mentionMembers.value)

  const result = await sendMessage(
    tripId,
    draft.value,
    replyTo.value?.id,
    attachmentUrl,
    mentionIds
  )
  sending.value = false
  if (result) {
    draft.value = ''
    replyTo.value = null
    mentionQuery.value = null
    clearPendingImage()
    await nextTick()
    scrollToBottom()
    autoResize()
  }
}

function onComposerEnter(e: KeyboardEvent) {
  // If the mention picker is open, Enter picks the active row instead of
  // sending the message.
  if (mentionResults.value.length > 0) {
    e.preventDefault()
    const m = mentionResults.value[mentionActive.value]
    if (m) pickMention(m)
    return
  }
  void doSend()
}

function onComposerInput() {
  autoResize()
  updateMentionQuery()
}

function updateMentionQuery() {
  const el = inputEl.value
  if (!el) {
    mentionQuery.value = null
    return
  }
  mentionQuery.value = mentionQueryAt(
    el.value,
    el.selectionStart ?? el.value.length
  )
  mentionActive.value = 0
}

function pickMention(m: MentionMember) {
  const q = mentionQuery.value
  const el = inputEl.value
  if (!q || !el) return
  // Replace the @<prefix> slice with @<handle> + trailing space so the
  // caret moves past the inserted handle. Specials keep their '@everyone' /
  // '@organizers' tokens because parseMentions looks for exactly those.
  const insert = `@${m.handle} `
  const before = draft.value.slice(0, q.startIndex)
  const after = draft.value.slice(q.endIndex)
  draft.value = `${before}${insert}${after}`
  mentionQuery.value = null
  nextTick(() => {
    const caret = (before + insert).length
    el.focus()
    el.setSelectionRange(caret, caret)
  }).catch(() => {})
}

function startReply(m: ChatMessage) {
  replyTo.value = m
  showActionsSheet.value = false
}

async function confirmDelete(id: string) {
  if (!window.confirm(t('chat.deleteConfirm'))) return
  await deleteMessage(id)
}

// ── 5ae sheet wiring ────────────────────────────────────────────────────────
function openActionsFor(m: ChatMessage) {
  if (m.deleted_at) return
  actionsTarget.value = m
  showActionsSheet.value = true
}

function mineEmojisFor(m: ChatMessage): string[] {
  return m.reactions
    .filter(r => r.profile_id === currentUserId.value)
    .map(r => r.emoji)
}

function onActionsReact(emoji: string) {
  if (actionsTarget.value) void toggleReaction(actionsTarget.value.id, emoji)
}

async function onActionsPick(action: MessageAction) {
  const m = actionsTarget.value
  if (!m) return
  showActionsSheet.value = false
  switch (action) {
    case 'reply':
      startReply(m)
      inputEl.value?.focus()
      break
    case 'pin':
      await pinMessage(m.id, !m.pinned)
      showToast(
        m.pinned ? t('chat.actions.unpinned') : t('chat.actions.pinned')
      )
      break
    case 'task':
      // TODO (commit #3 polish): deep-link into PlanStage task composer.
      showToast(t('chat.actions.taskSoon'))
      break
    case 'copy':
      try {
        await navigator.clipboard.writeText(m.body)
        showToast(t('chat.actions.copied'))
      } catch {
        showToast(t('chat.actions.copyFailed'))
      }
      break
    case 'delete':
      await confirmDelete(m.id)
      break
  }
}

// ── 5ag sheet wiring ────────────────────────────────────────────────────────
function onPlusPick(action: PlusAction) {
  switch (action) {
    case 'expense':
      if (openAddExpense) openAddExpense()
      else void router.push(`/trip/${tripId}/pera`)
      break
    case 'poll':
      void router.push(`/trip/${tripId}/byahe`)
      showToast(t('chat.plus.pollHint'))
      break
    case 'location':
      void shareLocation()
      break
    case 'otw':
      void sendMessage(tripId, t('chat.plus.otwText'), undefined, undefined, [])
      break
    case 'photo':
      fileInput.value?.click()
      break
    case 'voice':
      // Stub in this phase; voice recording lands in commit #4.
      showToast(t('chat.voice.soon'))
      break
  }
}

async function shareLocation() {
  if (!navigator.geolocation) {
    showToast(t('chat.plus.locationFailed'))
    return
  }
  navigator.geolocation.getCurrentPosition(
    async pos => {
      const url = `https://www.openstreetmap.org/?mlat=${pos.coords.latitude}&mlon=${pos.coords.longitude}#map=17/${pos.coords.latitude}/${pos.coords.longitude}`
      await sendMessage(tripId, `📍 ${url}`, undefined, undefined, [])
    },
    () => showToast(t('chat.plus.locationFailed')),
    { timeout: 10_000, enableHighAccuracy: false }
  )
}

function onMicTap() {
  // Voice recording ships in commit #4; the button is in the composer today
  // so the composer layout + aria-label are already correct.
  showToast(t('chat.voice.soon'))
}

function showToast(msg: string) {
  toast.value = msg
  if (toastTimer) clearTimeout(toastTimer)
  toastTimer = setTimeout(() => {
    toast.value = ''
  }, 2800)
}

// Ensure the EVERYONE + ORGANIZERS pseudo-members are unused when no members
// are loaded yet (exported from mentionFilter for tests). Satisfies lint.
void EVERYONE
void ORGANIZERS

// ── Reactions ────────────────────────────────────────────────────────────────

interface ReactionGroup {
  emoji: string
  count: number
  mine: boolean
}

function groupReactions(reactions: ChatReaction[]): ReactionGroup[] {
  const map = new Map<string, ReactionGroup>()
  for (const r of reactions) {
    const entry = map.get(r.emoji) ?? { emoji: r.emoji, count: 0, mine: false }
    entry.count++
    if (r.profile_id === currentUserId.value) entry.mine = true
    map.set(r.emoji, entry)
  }
  return Array.from(map.values())
}

async function toggleReaction(messageId: string, emoji: string) {
  const msg = messages.value.find(m => m.id === messageId)
  const existing = msg?.reactions.some(
    r => r.profile_id === currentUserId.value && r.emoji === emoji
  )
  if (existing) await unreact(messageId, emoji)
  else await react(messageId, emoji)
}

// ── Reply helper ─────────────────────────────────────────────────────────────

function findReply(id: string): ChatMessage | undefined {
  return messages.value.find(m => m.id === id)
}

// ── Composer sizing + image attach ───────────────────────────────────────────

function autoResize() {
  const el = document.querySelector('.chat-input') as HTMLTextAreaElement | null
  if (!el) return
  el.style.height = 'auto'
  el.style.height = `${Math.min(el.scrollHeight, 120)}px`
}

async function onFileChange(e: Event) {
  const file = (e.target as HTMLInputElement).files?.[0]
  if (!file) return
  const compressed = await compressImage(file)
  if (pendingImageUrl.value) URL.revokeObjectURL(pendingImageUrl.value)
  pendingImage.value = compressed
  pendingImageUrl.value = URL.createObjectURL(compressed)
  if (fileInput.value) fileInput.value.value = ''
}

function clearPendingImage() {
  if (pendingImageUrl.value) URL.revokeObjectURL(pendingImageUrl.value)
  pendingImage.value = null
  pendingImageUrl.value = null
}

function compressImage(file: File, maxDim = 1400): Promise<Blob> {
  return new Promise(resolve => {
    const img = new Image()
    const src = URL.createObjectURL(file)
    img.onload = () => {
      URL.revokeObjectURL(src)
      let { width, height } = img
      if (width > maxDim || height > maxDim) {
        if (width >= height) {
          height = Math.round((height * maxDim) / width)
          width = maxDim
        } else {
          width = Math.round((width * maxDim) / height)
          height = maxDim
        }
      }
      const canvas = document.createElement('canvas')
      canvas.width = width
      canvas.height = height
      canvas.getContext('2d')!.drawImage(img, 0, 0, width, height)
      canvas.toBlob(blob => resolve(blob!), 'image/jpeg', 0.82)
    }
    img.src = src
  })
}

async function uploadImage(blob: Blob): Promise<string | null> {
  const key = `${tripId}/${crypto.randomUUID()}.jpg`
  const { error: upErr } = await supabase.storage
    .from('proof-photos')
    .upload(key, blob, { contentType: 'image/jpeg', upsert: false })
  if (upErr) return null
  return supabase.storage.from('proof-photos').getPublicUrl(key).data.publicUrl
}

// ── Date / time formatting ───────────────────────────────────────────────────

function formatTime(iso: string): string {
  try {
    return new Date(iso).toLocaleTimeString(undefined, {
      hour: 'numeric',
      minute: '2-digit'
    })
  } catch {
    return ''
  }
}

function formatDateLabel(dateIso: string): string {
  const d = new Date(dateIso + 'T00:00:00')
  const today = new Date()
  const diffDays = Math.floor(
    (today.setHours(0, 0, 0, 0) -
      new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime()) /
      86400000
  )
  if (diffDays === 0) return t('chat.today')
  if (diffDays === 1) return t('chat.yesterday')
  if (diffDays < 7) return d.toLocaleDateString(undefined, { weekday: 'long' })
  return d.toLocaleDateString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric'
  })
}
</script>

<style scoped lang="scss">
.chat-page {
  display: flex;
  flex-direction: column;
  height: calc(100vh - 56px);
  background: var(--gala-papel);
}

// ── States ───────────────────────────────────────────────────────────────
// Empty-state pad for GEmptyState (phase 2.6). Loading + error still use .chat-state.
.chat-empty-pad {
  padding: 32px 20px;
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;

  > * { width: 100%; max-width: 420px; }
}

.chat-state {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 20px 16px;
  flex: 1;

  &--center {
    align-items: center;
    justify-content: center;
    text-align: center;
    color: var(--gala-muted);
    .ms {
      font-size: 48px !important;
      opacity: 0.5;
    }
    p {
      font-size: 0.875rem;
      margin: 0;
    }
  }

  &__title {
    font-weight: 700;
    color: var(--gala-tinta);
  }
  &__hint {
    color: var(--gala-muted);
  }
}

.chat-skeleton {
  height: 60px;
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

// ── 5c composer: + button, mic button ──────────────────────────────────────
.chat-plus-btn,
.chat-mic-btn {
  width: 40px;
  height: 40px;
  min-width: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: none;
  border: 1px solid var(--gala-card-border);
  border-radius: 50%;
  color: var(--gala-tinta);
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
  flex-shrink: 0;

  &:hover {
    background: var(--gala-papel);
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

.chat-plus-btn {
  background: var(--gala-jeep);
  color: #fff;
  border-color: var(--gala-jeep);
  .ms {
    font-size: 22px;
  }
}

// ── 5ae "More" button on each message row ──────────────────────────────────
// Invisible until the row is hovered / focused on pointer-fine devices; on
// touch it's always visible so the user has a path besides long-press.
.chat-more-btn {
  position: absolute;
  top: 2px;
  right: -36px;
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #fff;
  border: 1px solid var(--gala-card-border);
  border-radius: 50%;
  color: var(--gala-muted);
  cursor: pointer;
  opacity: 0;
  transition: opacity 0.12s;
  -webkit-tap-highlight-color: transparent;

  &:focus-visible {
    opacity: 1;
    outline: 2px solid var(--gala-dagat);
    outline-offset: 2px;
  }
}

// Reveal on hover for pointer-fine devices (mouse). Touch devices skip the
// hover affordance — the long-press contextmenu covers them.
@media (pointer: fine) {
  .chat-bubble-wrap:hover .chat-more-btn {
    opacity: 1;
  }
}

// Position: chat-bubble-wrap is the layout anchor for the bubble + reactions.
// Give it `position: relative` so the absolutely-positioned more button lands
// against the bubble, not the page.
.chat-bubble-wrap {
  position: relative;
}

// ── Pinned bubble halo ─────────────────────────────────────────────────────
.chat-bubble--pinned {
  box-shadow: 0 0 0 2px var(--gala-araw);
}

// ── 5af mention picker overlay ─────────────────────────────────────────────
.chat-mention-overlay {
  position: absolute;
  bottom: 100%;
  left: 12px;
  right: 12px;
  margin-bottom: 8px;
  z-index: 420;
}

// Composer needs to be a positioning context for the mention overlay.
.chat-composer {
  position: relative;
}

// ── Toast ───────────────────────────────────────────────────────────────────
.chat-toast {
  position: fixed;
  left: 50%;
  bottom: calc(96px + env(safe-area-inset-bottom, 0px));
  transform: translateX(-50%);
  z-index: 440;
  background: var(--gala-tinta);
  color: var(--gala-papel);
  font-family: var(--gala-font-ui);
  font-size: 0.8125rem;
  font-weight: 600;
  padding: 10px 16px;
  border-radius: 99px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
  max-width: 85%;
  text-align: center;
  pointer-events: none;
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
  .chat-skeleton {
    animation: none;
    background: var(--gala-card-border);
  }
}

// ── Scroll area ──────────────────────────────────────────────────────────
.chat-scroll {
  flex: 1;
  overflow-y: auto;
  padding: 12px 12px 8px;
  display: flex;
  flex-direction: column;
  gap: 4px;
  overscroll-behavior: contain;
}

.chat-load-older {
  align-self: center;
  font-family: var(--gala-font-ui);
  font-size: 0.75rem;
  font-weight: 700;
  color: var(--gala-dagat);
  background: none;
  border: 1px solid var(--gala-card-border);
  border-radius: 99px;
  padding: 4px 12px;
  cursor: pointer;
  min-height: 32px;
  margin-bottom: 4px;
  -webkit-tap-highlight-color: transparent;

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
  &:focus-visible {
    outline: 2px solid var(--gala-dagat);
    outline-offset: 2px;
  }
}

.chat-date {
  align-self: center;
  font-family: var(--gala-font-ui);
  font-size: 0.6875rem;
  font-weight: 700;
  color: var(--gala-muted);
  background: rgba(0, 0, 0, 0.05);
  padding: 2px 10px;
  border-radius: 99px;
  margin: 8px 0 4px;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

// ── Message row ─────────────────────────────────────────────────────────
.chat-row {
  display: flex;
  align-items: flex-end;
  gap: 6px;
  padding: 1px 0;

  &--own {
    justify-content: flex-end;
  }
}

.chat-avatar-spacer {
  width: 28px;
  height: 28px;
  flex-shrink: 0;
}

.chat-bubble-wrap {
  display: flex;
  flex-direction: column;
  max-width: 78%;
  min-width: 0;
  gap: 2px;
}

.chat-name {
  font-size: 0.6875rem;
  font-weight: 700;
  color: var(--gala-muted);
  padding: 0 4px;
}

.chat-reply {
  background: rgba(0, 0, 0, 0.05);
  border-left: 3px solid var(--gala-dagat);
  padding: 4px 8px;
  border-radius: 4px 10px 10px 4px;
  margin-bottom: 1px;
  font-size: 0.75rem;
  color: var(--gala-muted);
  display: flex;
  flex-direction: column;
  gap: 0;
  overflow: hidden;

  &__name {
    font-weight: 700;
    color: var(--gala-tinta);
    font-size: 0.6875rem;
  }
  &__body {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
}

.chat-bubble {
  background: #fff;
  border: 1px solid var(--gala-card-border);
  border-radius: 14px 14px 14px 4px;
  padding: 8px 12px 6px;
  display: flex;
  flex-direction: column;
  gap: 2px;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;

  &--own {
    background: var(--gala-araw);
    border-color: var(--gala-tinta);
    border-radius: 14px 14px 4px 14px;
  }

  &--deleted {
    opacity: 0.55;
    font-style: italic;
  }
}

.chat-text {
  font-family: var(--gala-font-ui);
  font-size: 0.9375rem;
  line-height: 1.4;
  color: var(--gala-tinta);
  margin: 0;
  white-space: pre-wrap;
  word-break: break-word;

  &--deleted {
    color: var(--gala-muted);
  }
}

.chat-time {
  font-family: var(--gala-font-money);
  font-size: 0.625rem;
  color: var(--gala-muted);
  align-self: flex-end;
  line-height: 1;
}

.chat-edited {
  margin-left: 4px;
  font-style: italic;
  opacity: 0.8;
}

.chat-attach {
  max-width: 100%;
  border-radius: 10px;
  display: block;
  margin: -4px -8px 4px;
}

// ── Reactions ───────────────────────────────────────────────────────────
.chat-reactions {
  display: flex;
  gap: 4px;
  flex-wrap: wrap;
  padding: 0 4px;
  margin-top: 2px;
}

.chat-reaction-chip {
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 3px;
  font-family: var(--gala-font-ui);
  font-size: 0.75rem;
  font-weight: 600;
  color: var(--gala-tinta);
  background: #fff;
  border: 1px solid var(--gala-card-border);
  border-radius: 99px;
  padding: 1px 8px;
  cursor: pointer;
  min-height: 28px;
  -webkit-tap-highlight-color: transparent;

  // Transparent 44px hit shim so WCAG 2.2 AA touch target is met
  // without changing the visually compact chip (ISO 9241-11).
  &::before {
    content: '';
    position: absolute;
    inset: 50% 50%;
    width: 44px;
    height: 44px;
    transform: translate(-50%, -50%);
    border-radius: inherit;
  }

  &--mine {
    background: var(--gala-araw);
    border-color: var(--gala-tinta);
  }
  &:focus-visible {
    outline: 2px solid var(--gala-dagat);
    outline-offset: 2px;
  }
}

.chat-actions {
  display: flex;
  gap: 4px;
  flex-wrap: wrap;
  padding: 4px;
  margin-top: 4px;
  background: #fff;
  border: 1px solid var(--gala-card-border);
  border-radius: 10px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.08);
}

.chat-action-btn {
  min-width: 44px;
  min-height: 44px;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0 8px;
  font-size: 1rem;
  background: none;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  color: var(--gala-tinta);
  -webkit-tap-highlight-color: transparent;

  &:hover,
  &:focus-visible {
    background: var(--gala-papel);
  }
  &:focus-visible {
    outline: 2px solid var(--gala-dagat);
    outline-offset: 2px;
  }
  &--danger {
    color: var(--gala-danger-text);
  }
}

// ── Composer ───────────────────────────────────────────────────────────
.chat-composer {
  background: #fff;
  border-top: 1px solid var(--gala-card-border);
  padding: 8px 12px calc(10px + env(safe-area-inset-bottom, 0px));
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.chat-reply-chip,
.chat-pending-image {
  position: relative;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 10px;
  background: var(--gala-papel);
  border-radius: 10px;
  font-size: 0.75rem;
  color: var(--gala-muted);
}

.chat-reply-chip {
  .ms {
    color: var(--gala-dagat);
    flex-shrink: 0;
  }

  &__body {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
  }
  &__name {
    font-weight: 700;
    color: var(--gala-tinta);
    font-size: 0.6875rem;
  }
  &__text {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  &__close {
    width: 32px;
    height: 32px;
    display: flex;
    align-items: center;
    justify-content: center;
    background: none;
    border: none;
    color: var(--gala-muted);
    cursor: pointer;
    flex-shrink: 0;
    border-radius: 50%;
    &:focus-visible {
      outline: 2px solid var(--gala-dagat);
      outline-offset: 2px;
    }
  }
}

.chat-pending-image {
  img {
    width: 48px;
    height: 48px;
    object-fit: cover;
    border-radius: 6px;
  }
  &__close {
    position: absolute;
    top: 4px;
    right: 4px;
    width: 28px;
    height: 28px;
    display: flex;
    align-items: center;
    justify-content: center;
    background: #fff;
    border: 1px solid var(--gala-card-border);
    border-radius: 50%;
    color: var(--gala-tinta);
    cursor: pointer;
    &:focus-visible {
      outline: 2px solid var(--gala-dagat);
      outline-offset: 2px;
    }
  }
}

.chat-composer__row {
  display: flex;
  align-items: flex-end;
  gap: 6px;
}

.chat-attach-btn,
.chat-send-btn {
  width: 44px;
  height: 44px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: none;
  cursor: pointer;
  border-radius: 50%;
  flex-shrink: 0;
  -webkit-tap-highlight-color: transparent;

  &:disabled {
    opacity: 0.45;
    cursor: not-allowed;
  }
  &:focus-visible {
    outline: 2px solid var(--gala-dagat);
    outline-offset: 2px;
  }
}

.chat-attach-btn {
  background: var(--gala-papel);
  color: var(--gala-muted);
}

.chat-send-btn {
  background: var(--gala-jeep);
  color: #fff;
}

.chat-file-hidden {
  position: absolute;
  width: 1px;
  height: 1px;
  opacity: 0;
  pointer-events: none;
}

.chat-input {
  flex: 1;
  min-height: 44px;
  max-height: 120px;
  border: 1px solid var(--gala-card-border);
  border-radius: 22px;
  padding: 10px 14px;
  font-family: var(--gala-font-ui);
  font-size: 0.9375rem;
  color: var(--gala-tinta);
  background: var(--gala-papel);
  resize: none;
  line-height: 1.3;

  &:focus {
    outline: 2px solid var(--gala-dagat);
    outline-offset: -2px;
    border-color: transparent;
  }
}
</style>
