import { ref, computed, onUnmounted } from 'vue'
import { supabase } from '@/boot/supabase'
import { useAuthStore } from '@/stores/auth'
import { useOfflineStore } from '@/stores/offline'
import type { RealtimeChannel } from '@supabase/supabase-js'

// ── Types ──────────────────────────────────────────────────────────────────

export interface ChatReaction {
  message_id: string
  profile_id: string
  emoji: string
  created_at: string
}

export interface ChatMessage {
  id: string
  trip_id: string
  profile_id: string | null
  display_name: string
  avatar_url: string | null
  body: string
  reply_to_id: string | null
  attachment_url: string | null
  created_at: string
  edited_at: string | null
  deleted_at: string | null
  pinned: boolean
  reactions: ChatReaction[]
}

// ── Composable ─────────────────────────────────────────────────────────────

const PAGE_SIZE = 50
const channelName = (tripId: string) => `trip:${tripId}:chat`

export function useChat() {
  const messages = ref<ChatMessage[]>([])
  const loading = ref(false)
  const error = ref('')
  const lastReadAt = ref<string | null>(null)

  let channel: RealtimeChannel | null = null
  let currentTripId: string | null = null

  // Count of messages the user hasn't seen yet. Uses last_read_at; messages
  // the current user sent themselves never count as unread.
  const unreadCount = computed(() => {
    const authStore = useAuthStore()
    const myId = authStore.user?.id
    const cutoff = lastReadAt.value ? new Date(lastReadAt.value).getTime() : 0
    return messages.value.filter(
      m =>
        m.profile_id !== myId &&
        !m.deleted_at &&
        new Date(m.created_at).getTime() > cutoff
    ).length
  })

  // ── Load ────────────────────────────────────────────────────────────────

  async function listMessages(tripId: string, beforeIso?: string) {
    loading.value = true
    error.value = ''
    currentTripId = tripId

    let query = supabase
      .from('chat_messages')
      .select(`
        id, trip_id, profile_id, body, reply_to_id, attachment_url, pinned,
        created_at, edited_at, deleted_at,
        profiles!chat_messages_profile_id_fkey(display_name, avatar_url),
        chat_reactions(message_id, profile_id, emoji, created_at)
      `)
      .eq('trip_id', tripId)
      .order('created_at', { ascending: false })
      .limit(PAGE_SIZE)

    if (beforeIso) query = query.lt('created_at', beforeIso)

    const { data, error: sbError } = await query
    loading.value = false

    if (sbError) {
      error.value = sbError.message
      return
    }

    const mapped = (data ?? []).map(mapRow).reverse()
    if (beforeIso) {
      messages.value = [...mapped, ...messages.value]
    } else {
      messages.value = mapped
      await loadLastRead(tripId)
    }
  }

  async function loadLastRead(tripId: string) {
    const authStore = useAuthStore()
    if (!authStore.user) return
    const { data } = await supabase
      .from('chat_reads')
      .select('last_read_at')
      .eq('trip_id', tripId)
      .eq('profile_id', authStore.user.id)
      .maybeSingle()
    lastReadAt.value = data?.last_read_at ?? null
  }

  async function markRead(tripId: string): Promise<boolean> {
    const authStore = useAuthStore()
    if (!authStore.user) return false
    const now = new Date().toISOString()

    const { error: sbError } = await supabase.from('chat_reads').upsert({
      trip_id: tripId,
      profile_id: authStore.user.id,
      last_read_at: now
    })

    if (!sbError) lastReadAt.value = now
    return !sbError
  }

  // ── Write ───────────────────────────────────────────────────────────────

  async function sendMessage(
    tripId: string,
    body: string,
    replyToId?: string,
    attachmentUrl?: string,
    mentionedProfileIds?: string[]
  ): Promise<ChatMessage | null> {
    const authStore = useAuthStore()
    if (!authStore.user) {
      error.value = 'Not signed in.'
      return null
    }

    const trimmed = body.trim()
    if (!trimmed) return null

    const offline = useOfflineStore()
    const messageId = crypto.randomUUID()
    const nowIso = new Date().toISOString()

    const row = {
      id: messageId,
      trip_id: tripId,
      profile_id: authStore.user.id,
      body: trimmed,
      reply_to_id: replyToId ?? null,
      attachment_url: attachmentUrl ?? null
    }

    const result = await offline.wrapWrite(
      () =>
        supabase
          .from('chat_messages')
          .insert(row)
          .select(`
          id, trip_id, profile_id, body, reply_to_id, attachment_url,
          created_at, edited_at, deleted_at,
          profiles!chat_messages_profile_id_fkey(display_name, avatar_url),
          chat_reactions(message_id, profile_id, emoji, created_at)
        `)
          .single(),
      { operation: 'insert', table: 'chat_messages', payload: row },
      { idempotencyKey: `chat:${messageId}`, optimistic: row }
    )

    if (!result.queued && (result.error || !result.data)) {
      error.value = result.error ?? 'Could not send.'
      return null
    }

    // Record mentions. We insert them after the message so the FK holds, and
    // in a separate call so a mention-write failure doesn't roll back the
    // message. Mentions bypass mute/quiet per notifyRules so the push dispatch
    // (Edge Function, commit #5) uses this table as its source.
    if (
      mentionedProfileIds &&
      mentionedProfileIds.length > 0 &&
      !result.queued
    ) {
      await supabase.from('message_mentions').insert(
        mentionedProfileIds.map(pid => ({
          message_id: messageId,
          mentioned_profile: pid
        }))
      )
    }

    // Build the optimistic/realtime-echoable message.
    const msg: ChatMessage =
      result.queued || !result.data
        ? {
            id: messageId,
            trip_id: tripId,
            profile_id: authStore.user.id,
            display_name: authStore.profile?.display_name ?? 'You',
            avatar_url: authStore.profile?.avatar_url ?? null,
            body: trimmed,
            reply_to_id: replyToId ?? null,
            attachment_url: attachmentUrl ?? null,
            created_at: nowIso,
            edited_at: null,
            deleted_at: null,
            pinned: false,
            reactions: []
          }
        : mapRow(result.data)

    // Realtime INSERT event will also deliver this when online; dedupe by id.
    if (!messages.value.some(m => m.id === msg.id)) {
      messages.value.push(msg)
    }
    return msg
  }

  async function pinMessage(id: string, pinned: boolean): Promise<boolean> {
    const { error: sbError } = await supabase
      .from('chat_messages')
      .update({ pinned })
      .eq('id', id)

    if (!sbError) {
      const msg = messages.value.find(m => m.id === id)
      if (msg) msg.pinned = pinned
    }
    return !sbError
  }

  async function editMessage(id: string, newBody: string): Promise<boolean> {
    const trimmed = newBody.trim()
    if (!trimmed) return false

    const { error: sbError } = await supabase
      .from('chat_messages')
      .update({ body: trimmed, edited_at: new Date().toISOString() })
      .eq('id', id)

    if (!sbError) {
      const msg = messages.value.find(m => m.id === id)
      if (msg) {
        msg.body = trimmed
        msg.edited_at = new Date().toISOString()
      }
    }
    return !sbError
  }

  async function deleteMessage(id: string): Promise<boolean> {
    const { error: sbError } = await supabase
      .from('chat_messages')
      .update({ deleted_at: new Date().toISOString() })
      .eq('id', id)

    if (!sbError) {
      const msg = messages.value.find(m => m.id === id)
      if (msg) msg.deleted_at = new Date().toISOString()
    }
    return !sbError
  }

  // ── Reactions ───────────────────────────────────────────────────────────

  async function react(messageId: string, emoji: string): Promise<boolean> {
    const authStore = useAuthStore()
    if (!authStore.user) return false

    const existing = messages.value
      .find(m => m.id === messageId)
      ?.reactions.find(
        r => r.profile_id === authStore.user!.id && r.emoji === emoji
      )

    if (existing) return unreact(messageId, emoji)

    const { error: sbError } = await supabase
      .from('chat_reactions')
      .insert({ message_id: messageId, profile_id: authStore.user.id, emoji })

    if (!sbError) {
      const msg = messages.value.find(m => m.id === messageId)
      if (msg) {
        msg.reactions.push({
          message_id: messageId,
          profile_id: authStore.user.id,
          emoji,
          created_at: new Date().toISOString()
        })
      }
    }
    return !sbError
  }

  async function unreact(messageId: string, emoji: string): Promise<boolean> {
    const authStore = useAuthStore()
    if (!authStore.user) return false

    const { error: sbError } = await supabase
      .from('chat_reactions')
      .delete()
      .eq('message_id', messageId)
      .eq('profile_id', authStore.user.id)
      .eq('emoji', emoji)

    if (!sbError) {
      const msg = messages.value.find(m => m.id === messageId)
      if (msg) {
        msg.reactions = msg.reactions.filter(
          r => !(r.profile_id === authStore.user!.id && r.emoji === emoji)
        )
      }
    }
    return !sbError
  }

  // ── Realtime ────────────────────────────────────────────────────────────

  async function subscribe(tripId: string) {
    if (channel) return
    currentTripId = tripId

    channel = supabase.channel(channelName(tripId))

    channel
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'chat_messages',
          filter: `trip_id=eq.${tripId}`
        },
        payload => {
          void onMessageInsert(payload.new.id as string)
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'chat_messages',
          filter: `trip_id=eq.${tripId}`
        },
        payload => {
          void onMessageUpdate(payload.new as Record<string, unknown>)
        }
      )
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'chat_reactions' },
        payload => {
          onReactionInsert(payload.new as ChatReaction)
        }
      )
      .on(
        'postgres_changes',
        { event: 'DELETE', schema: 'public', table: 'chat_reactions' },
        payload => {
          onReactionDelete(payload.old as Partial<ChatReaction>)
        }
      )

    await channel.subscribe()
  }

  function unsubscribe() {
    if (channel) {
      void supabase.removeChannel(channel)
      channel = null
    }
    currentTripId = null
  }

  // Fetch the full row (with profile + reactions) for a newly-inserted message
  // we didn't send ourselves. The INSERT payload only contains raw columns.
  async function onMessageInsert(id: string) {
    if (messages.value.some(m => m.id === id)) return

    const { data } = await supabase
      .from('chat_messages')
      .select(`
        id, trip_id, profile_id, body, reply_to_id, attachment_url, pinned,
        created_at, edited_at, deleted_at,
        profiles!chat_messages_profile_id_fkey(display_name, avatar_url),
        chat_reactions(message_id, profile_id, emoji, created_at)
      `)
      .eq('id', id)
      .single()

    if (!data) return
    messages.value.push(mapRow(data))
  }

  function onMessageUpdate(row: Record<string, unknown>) {
    const msg = messages.value.find(m => m.id === row.id)
    if (!msg) return
    msg.body = (row.body as string) ?? msg.body
    msg.edited_at = (row.edited_at as string | null) ?? null
    msg.deleted_at = (row.deleted_at as string | null) ?? null
    if (typeof row.pinned === 'boolean') msg.pinned = row.pinned
  }

  function onReactionInsert(r: ChatReaction) {
    const msg = messages.value.find(m => m.id === r.message_id)
    if (!msg) return
    const dup = msg.reactions.some(
      x => x.profile_id === r.profile_id && x.emoji === r.emoji
    )
    if (!dup) msg.reactions.push(r)
  }

  function onReactionDelete(r: Partial<ChatReaction>) {
    if (!r.message_id) return
    const msg = messages.value.find(m => m.id === r.message_id)
    if (!msg) return
    msg.reactions = msg.reactions.filter(
      x => !(x.profile_id === r.profile_id && x.emoji === r.emoji)
    )
  }

  onUnmounted(() => {
    unsubscribe()
  })

  return {
    messages,
    loading,
    error,
    lastReadAt,
    unreadCount,
    listMessages,
    markRead,
    sendMessage,
    editMessage,
    deleteMessage,
    react,
    unreact,
    pinMessage,
    subscribe,
    unsubscribe,
    currentTripId: () => currentTripId
  }
}

// ── Internal ───────────────────────────────────────────────────────────────

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function mapRow(row: any): ChatMessage {
  const p = row.profiles
  return {
    id: row.id,
    trip_id: row.trip_id,
    profile_id: row.profile_id ?? null,
    display_name: p?.display_name ?? 'Former member',
    avatar_url: p?.avatar_url ?? null,
    body: row.body,
    reply_to_id: row.reply_to_id ?? null,
    attachment_url: row.attachment_url ?? null,
    created_at: row.created_at,
    edited_at: row.edited_at ?? null,
    deleted_at: row.deleted_at ?? null,
    pinned: !!row.pinned,
    reactions: (row.chat_reactions ?? []) as ChatReaction[]
  }
}
