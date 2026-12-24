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
  min-height: 44px; // touch target even at size sm (compensated via padding)
  padding: 0 16px;
  border-radius: 999px;
  background: #fff;
  color: var(--gala-tinta);
  box-shadow: inset 0 0 0 1px var(--gala-card-border);
  font-family: var(--gala-font-ui);
  font-weight: 600;
  font-size: 0.9375rem;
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

.g-chip--sm {
  font-size: 0.8125rem;
  padding: 0 12px;
}

.g-chip--active {
  background: var(--gala-araw);
  color: var(--gala-tinta);
  box-shadow: none;
  font-weight: 700;
}
</style>
