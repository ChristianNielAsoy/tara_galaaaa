<template>
  <!-- Word + colour, never colour alone. The visible label is the status. -->
  <span class="g-status" :class="`g-status--${variant}`">
    <slot>{{ label }}</slot>
  </span>
</template>

<script setup lang="ts">
type Variant =
  | 'verified'
  | 'marked-paid'
  | 'not-yet'
  | 'open'
  | 'closed'
  | 'warning'

defineProps<{
  variant: Variant
  label?: string
}>()
</script>

<style scoped lang="scss">
.g-status {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 4px 9px;
  border-radius: 999px;
  font-family: var(--gala-font-ui);
  font-weight: 700;
  font-size: 0.75rem; // 12px per ui-kit
  line-height: 1.1;
  white-space: nowrap;
}

// Backgrounds are soft tints; text uses the darker brand shades for AA contrast.
.g-status--verified    { background: #DDF0E4; color: var(--gala-dahon-text); }
.g-status--marked-paid { background: #FDF0CC; color: var(--gala-warn-text); }
.g-status--not-yet     { background: #F6DAD5; color: var(--gala-danger-text); }
.g-status--open        { background: #DDF0E4; color: var(--gala-dahon-text); }
.g-status--closed      { background: #ECE6D8; color: var(--gala-tinta); }
.g-status--warning     { background: #FDF0CC; color: var(--gala-warn-text); }
</style>
