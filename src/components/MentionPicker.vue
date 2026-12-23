<template>
  <!--
    Floating picker that appears above the chat composer when the user types
    @. Caller controls position via `top` + `left` CSS vars on the parent,
    passes the filtered list, and listens for @pick. Keyboard: ↑/↓ moves
    highlight, Enter picks, Esc cancels. The composer handles the key events
    and forwards them via the `highlightIndex` + `pickActive` methods.
  -->
  <div
    v-if="members.length > 0"
    class="mention-picker"
    role="listbox"
    :aria-label="t('chat.mentionPicker')"
  >
    <button
      v-for="(m, i) in members"
      :key="m.profileId"
      type="button"
      role="option"
      class="mention-picker__row"
      :class="{ 'mention-picker__row--active': i === active }"
      :aria-selected="i === active"
      @mousedown.prevent="$emit('pick', m)"
      @mouseenter="$emit('hover', i)"
    >
      <span class="mention-picker__handle">@{{ m.handle }}</span>
      <span v-if="isSpecial(m)" class="mention-picker__hint">
        {{
          m.handle === 'everyone'
            ? t('chat.mentionEveryoneHint')
            : t('chat.mentionOrgsHint')
        }}
      </span>
    </button>
  </div>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import type { MentionMember } from '@/engine/mentions'

defineProps<{
  members: MentionMember[]
  active: number
}>()

defineEmits<{
  (e: 'pick', member: MentionMember): void
  (e: 'hover', index: number): void
}>()

const { t } = useI18n()

function isSpecial(m: MentionMember): boolean {
  return m.profileId === '__everyone__' || m.profileId === '__organizers__'
}
</script>

<style scoped lang="scss">
.mention-picker {
  background: #fff;
  border: 1px solid var(--gala-card-border);
  border-radius: 12px;
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.14);
  padding: 4px 0;
  overflow: hidden;
  min-width: 200px;
  max-width: 320px;
}

.mention-picker__row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  width: 100%;
  background: none;
  border: none;
  text-align: left;
  padding: 10px 14px;
  min-height: 44px;
  cursor: pointer;
  font-family: var(--gala-font-ui);
  color: var(--gala-tinta);
  -webkit-tap-highlight-color: transparent;

  &:hover,
  &--active {
    background: var(--gala-papel);
  }

  &:focus-visible {
    outline: 2px solid var(--gala-dagat);
    outline-offset: -2px;
  }
}

.mention-picker__handle {
  font-size: 0.9375rem;
  font-weight: 600;
}

.mention-picker__hint {
  font-size: 0.75rem;
  color: var(--gala-muted);
}
</style>
