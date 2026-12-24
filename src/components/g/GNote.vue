<template>
  <aside class="g-note" :class="`g-note--${tone}`" :role="role">
    <span v-if="icon" class="ms ms--sm g-note__icon" aria-hidden="true">{{ icon }}</span>
    <span class="g-note__body"><slot /></span>
  </aside>
</template>

<script setup lang="ts">
import { computed } from 'vue'

type Tone = 'info' | 'warning' | 'success'

const props = withDefaults(
  defineProps<{
    tone?: Tone
    icon?: string
  }>(),
  { tone: 'info' }
)

// Warnings announce; info is content.
const role = computed(() => (props.tone === 'warning' ? 'alert' : undefined))
</script>

<style scoped lang="scss">
.g-note {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  padding: 12px 14px;
  border-radius: 14px;
  font-family: var(--gala-font-ui);
  font-size: 0.9375rem;
  line-height: 1.4;
}

.g-note__icon {
  flex-shrink: 0;
  margin-top: 1px;
}

.g-note__body {
  flex: 1;
  min-width: 0;
}

.g-note--info {
  background: #e0efe5;
  color: var(--gala-dahon-text);
}
.g-note--warning {
  background: #fdf2cf;
  color: var(--gala-warn-text);
}
.g-note--success {
  background: #e0efe5;
  color: var(--gala-dahon-text);
}
</style>
