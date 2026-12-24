<template>
  <button
    type="button"
    class="g-chip"
    :class="[`g-chip--${size}`, { 'g-chip--active': active }]"
    :aria-pressed="active"
    @click="emit('click', $event)"
  >
    <slot>{{ label }}</slot>
  </button>
</template>

<script setup lang="ts">
withDefaults(
  defineProps<{
    label?: string
    active?: boolean
    size?: 'sm' | 'md'
  }>(),
  { size: 'md' }
)

const emit = defineEmits<{ click: [MouseEvent] }>()
</script>

<style scoped lang="scss">
.g-chip {
  all: unset;
  box-sizing: border-box;

  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 44px; // touch target even at size sm
  padding: 0 13px;
  border-radius: 999px;
  background: #fff;
  color: var(--gala-tinta);
  border: 1px solid #D8CDB6;
  font-family: var(--gala-font-ui);
  font-weight: 600;
  font-size: 0.75rem; // 12px per ui-kit
  line-height: 1;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
  text-align: center;
  white-space: nowrap;

  &:focus-visible {
    outline: 2px solid var(--gala-dagat);
    outline-offset: 2px;
  }
}

.g-chip--sm { padding: 0 10px; }

.g-chip--active {
  background: var(--gala-araw);
  color: var(--gala-tinta);
  border: 1.5px solid var(--gala-tinta);
  font-weight: 700;
}
</style>
