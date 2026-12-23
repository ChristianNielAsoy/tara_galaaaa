<template>
  <!--
    Screen 5ae. Long-press / right-click / "more" button on a chat message
    opens this bottom sheet. Top row: the 5 reactions as 44px tap targets.
    Bottom list: Reply in thread, Pin / Unpin, Make it a task, Copy, Delete
    (only when the author is the viewer).
  -->
  <q-dialog
    :model-value="modelValue"
    position="bottom"
    @update:model-value="close"
  >
    <div class="msg-sheet" role="dialog" :aria-label="t('chat.actions.title')">
      <div class="msg-sheet__handle" aria-hidden="true" />

      <!-- 5 reactions. Visible chip is ~32px; tap area 44px via padding. -->
      <div
        class="msg-sheet__reactions"
        role="group"
        :aria-label="t('chat.actions.reactAria')"
      >
        <button
          v-for="emoji in REACTIONS"
          :key="emoji"
          type="button"
          class="msg-sheet__react"
          :class="{ 'msg-sheet__react--mine': mineEmojis.includes(emoji) }"
          :aria-label="`${t('chat.react')} ${emoji}`"
          :aria-pressed="mineEmojis.includes(emoji)"
          @click="onReact(emoji)"
        >
          {{ emoji }}
        </button>
      </div>

      <!-- Action list. Each row = 48px min; icon left, label, no secondary. -->
      <div class="msg-sheet__list" role="menu">
        <button
          type="button"
          class="msg-sheet__row"
          role="menuitem"
          @click="pick('reply')"
        >
          <span class="ms msg-sheet__icon" aria-hidden="true">reply</span>
          {{ t('chat.actions.reply') }}
        </button>

        <button
          type="button"
          class="msg-sheet__row"
          role="menuitem"
          @click="pick('pin')"
        >
          <span class="ms msg-sheet__icon" aria-hidden="true">push_pin</span>
          {{ pinned ? t('chat.actions.unpin') : t('chat.actions.pin') }}
        </button>

        <button
          type="button"
          class="msg-sheet__row"
          role="menuitem"
          @click="pick('task')"
        >
          <span class="ms msg-sheet__icon" aria-hidden="true">check_box</span>
          {{ t('chat.actions.task') }}
        </button>

        <button
          type="button"
          class="msg-sheet__row"
          role="menuitem"
          @click="pick('copy')"
        >
          <span class="ms msg-sheet__icon" aria-hidden="true"
            >content_copy</span
          >
          {{ t('chat.actions.copy') }}
        </button>

        <button
          v-if="canDelete"
          type="button"
          class="msg-sheet__row msg-sheet__row--danger"
          role="menuitem"
          @click="pick('delete')"
        >
          <span class="ms msg-sheet__icon" aria-hidden="true">delete</span>
          {{ t('chat.actions.delete') }}
        </button>
      </div>
    </div>
  </q-dialog>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n'

const REACTIONS = ['👍', '❤️', '😂', '😮', '🙏'] as const

export type MessageAction = 'reply' | 'pin' | 'task' | 'copy' | 'delete'

const props = defineProps<{
  modelValue: boolean
  mineEmojis: string[]
  pinned: boolean
  canDelete: boolean
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', v: boolean): void
  (e: 'react', emoji: string): void
  (e: 'pick', action: MessageAction): void
}>()

const { t } = useI18n()

function onReact(emoji: string) {
  emit('react', emoji)
  close(false)
}

function pick(action: MessageAction) {
  emit('pick', action)
  close(false)
}

function close(v: boolean) {
  emit('update:modelValue', v)
}

// Silence unused-props warning in dev builds — props are read in the template.
void props
</script>

<style scoped lang="scss">
.msg-sheet {
  width: 100%;
  background: var(--gala-papel);
  border-radius: 22px 22px 0 0 !important;
  padding: 10px 16px calc(24px + env(safe-area-inset-bottom, 0px));
  display: flex;
  flex-direction: column;
  gap: 8px;
  max-width: 480px;
  margin: 0 auto;
}

.msg-sheet__handle {
  width: 36px;
  height: 4px;
  border-radius: 2px;
  background: var(--gala-card-border);
  align-self: center;
  margin-bottom: 4px;
  flex-shrink: 0;
}

.msg-sheet__reactions {
  display: flex;
  justify-content: space-between;
  gap: 4px;
  padding: 4px 4px 8px;
  border-bottom: 1px solid var(--gala-card-border);
}

.msg-sheet__react {
  flex: 1 1 auto;
  min-height: 44px;
  min-width: 44px;
  background: none;
  border: none;
  border-radius: 12px;
  font-size: 1.5rem;
  line-height: 1;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
  transition: background-color 0.1s;

  &:hover,
  &:focus-visible {
    background: var(--gala-card-border);
  }

  &--mine {
    background: color-mix(in srgb, var(--gala-araw) 25%, transparent);
  }

  &:focus-visible {
    outline: 2px solid var(--gala-dagat);
    outline-offset: -2px;
  }
}

.msg-sheet__list {
  display: flex;
  flex-direction: column;
  padding-top: 4px;
}

.msg-sheet__row {
  display: flex;
  align-items: center;
  gap: 14px;
  width: 100%;
  background: none;
  border: none;
  text-align: left;
  padding: 12px 8px;
  min-height: 48px;
  font-family: var(--gala-font-ui);
  font-size: 0.9375rem;
  color: var(--gala-tinta);
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;

  &:hover,
  &:focus-visible {
    background: var(--gala-card-border);
    border-radius: 10px;
  }

  &:focus-visible {
    outline: 2px solid var(--gala-dagat);
    outline-offset: -2px;
  }

  &--danger {
    color: var(--gala-danger-text);
  }
}

.msg-sheet__icon {
  color: var(--gala-muted);
  flex-shrink: 0;

  .msg-sheet__row--danger & {
    color: var(--gala-danger-text);
  }
}
</style>
