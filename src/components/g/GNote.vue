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

// Warnings announce; info/success are content.
const role = computed(() => (props.tone === 'warning' ? 'alert' : undefined))
</script>

<style scoped lang="scss">
.g-note {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  padding: 10px 12px;
  border-radius: 12px;
  font-family: var(--gala-font-ui);
  font-weight: 500;
  font-size: 0.75rem; // 12px per ui-kit
  line-height: 1.45;
  color: #4A453D; // ui-kit uses one muted text colour for all three tones
}

.g-note__icon {
  flex-shrink: 0;
  margin-top: 1px;
  font-size: 18px;
}

.g-note__body { flex: 1; min-width: 0; }

.g-note--info    { background: #F1EADB; }
.g-note--warning { background: #FDF0CC; }
.g-note--success { background: #DDF0E4; }
</style>
