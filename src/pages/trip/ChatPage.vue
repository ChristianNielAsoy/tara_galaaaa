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
      class="chat-state chat-state--center"
    >
      <span class="ms ms--lg" aria-hidden="true">chat_bubble</span>
      <p class="chat-state__title">{{ t('chat.empty.title') }}</p>
      <p class="chat-state__hint">{{ t('chat.empty.hint') }}</p>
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

            <!-- Bubble -->
            <div
              class="chat-bubble"
              :class="{
                'chat-bubble--own': m.profile_id === currentUserId,
                'chat-bubble--deleted': !!m.deleted_at
              }"
              @click="
                selectedMessageId = selectedMessageId === m.id ? null : m.id
              "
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

            <!-- Action bar (shown for selected message) -->
            <div
              v-if="selectedMessageId === m.id && !m.deleted_at"
              class="chat-actions"
            >
              <button
                v-for="emoji in QUICK_REACTIONS"
                :key="emoji"
                type="button"
                class="chat-action-btn chat-action-btn--react"
                :aria-label="`${t('chat.react')} ${emoji}`"
                @click.stop="
                  toggleReaction(m.id, emoji);
                  selectedMessageId = null
                "
              >
                {{ emoji }}
              </button>
              <button
                type="button"
                class="chat-action-btn"
                :aria-label="t('chat.reply')"
                @click.stop="startReply(m)"
              >
                <span class="ms ms--sm" aria-hidden="true">reply</span>
              </button>
              <button
                v-if="m.profile_id === currentUserId"
                type="button"
                class="chat-action-btn chat-action-btn--danger"
                :aria-label="t('chat.delete')"
                @click.stop="confirmDelete(m.id)"
              >
                <span class="ms ms--sm" aria-hidden="true">delete</span>
              </button>
            </div>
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

      <div class="chat-composer__row">
        <button
          type="button"
          class="chat-attach-btn"
          :aria-label="t('chat.attachImage')"
          :disabled="sending"
          @click="fileInput?.click()"
        >
          <span class="ms ms--sm" aria-hidden="true">add_photo_alternate</span>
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
          v-model="draft"
          class="chat-input"
          :placeholder="t('chat.placeholder')"
          :aria-label="t('chat.placeholder')"
          rows="1"
          maxlength="2000"
          :disabled="sending"
          @keydown.enter.exact.prevent="doSend"
          @input="autoResize"
        />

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
  </q-page>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onBeforeUnmount, nextTick, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'
import {
  useChat,
  type ChatMessage,
  type ChatReaction
} from '@/composables/useChat'
import { useAuthStore } from '@/stores/auth'
import { supabase } from '@/boot/supabase'
import MemberAvatar from '@/components/MemberAvatar.vue'

const { t } = useI18n()
const route = useRoute()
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
  subscribe,
  unsubscribe
} = useChat()

const draft = ref('')
const sending = ref(false)
const replyTo = ref<ChatMessage | null>(null)
const selectedMessageId = ref<string | null>(null)
const loadingOlder = ref(false)
const canLoadOlder = ref(true)
const scrollEl = ref<HTMLElement | null>(null)
const bottomAnchor = ref<HTMLElement | null>(null)
const fileInput = ref<HTMLInputElement | null>(null)
const pendingImage = ref<Blob | null>(null)
const pendingImageUrl = ref<string | null>(null)

const QUICK_REACTIONS = ['👍', '❤️', '😂', '😮', '😢', '🙏']

const canSend = computed(
  () => draft.value.trim().length > 0 || pendingImage.value !== null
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
  await listMessages(tripId)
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
  const result = await sendMessage(
    tripId,
    draft.value,
    replyTo.value?.id,
    attachmentUrl
  )
  sending.value = false
  if (result) {
    draft.value = ''
    replyTo.value = null
    clearPendingImage()
    await nextTick()
    scrollToBottom()
    autoResize()
  }
}

function startReply(m: ChatMessage) {
  replyTo.value = m
  selectedMessageId.value = null
}

async function confirmDelete(id: string) {
  if (!window.confirm(t('chat.deleteConfirm'))) return
  await deleteMessage(id)
  selectedMessageId.value = null
}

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
