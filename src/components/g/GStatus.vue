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
  padding: 4px 10px;
  border-radius: 999px;
  font-family: var(--gala-font-ui);
  font-weight: 600;
  font-size: 0.8125rem;
  line-height: 1.1;
  white-space: nowrap;
}

// Backgrounds are soft tints; text uses the darker variant for AA contrast.
.g-status--verified {
  background: #e0efe5;
  color: var(--gala-dahon-text); // #1F6B43
}
.g-status--marked-paid {
  background: #fdf2cf;
  color: var(--gala-warn-text); // #7A5600
}
.g-status--not-yet {
  background: #fde8e4;
  color: var(--gala-danger-text); // #9E2F20
}
.g-status--open {
  background: #e0efe5;
  color: var(--gala-dahon-text);
}
.g-status--closed {
  background: #ece6d8;
  color: var(--gala-tinta);
}
.g-status--warning {
  background: #fdf2cf;
  color: var(--gala-warn-text);
}
</style>
