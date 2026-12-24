<template>
  <section class="g-hero">
    <div v-if="label || meta || $slots.label" class="g-hero__header">
      <span class="g-hero__label">
        <slot name="label">{{ label }}</slot>
      </span>
      <span v-if="meta || $slots.meta" class="g-hero__meta">
        <slot name="meta">{{ meta }}</slot>
      </span>
    </div>
    <div class="g-hero__body"><slot /></div>
    <div v-if="$slots.action" class="g-hero__action"><slot name="action" /></div>
  </section>
</template>

<script setup lang="ts">
defineProps<{
  label?: string
  meta?: string
}>()
</script>

<style scoped lang="scss">
.g-hero {
  background: #fff;
  border: 1.5px solid var(--gala-tinta);
  border-radius: 16px;
  // Ink border + yellow 3px offset shadow, no blur.
  box-shadow: 3px 3px 0 var(--gala-araw);
  padding: 14px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.g-hero__header {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 12px;
}

.g-hero__label {
  flex: 1;
  min-width: 0;
  font-family: var(--gala-font-ui);
  font-weight: 700;
  font-size: 0.75rem; // 12px per ui-kit
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--gala-muted);
}

.g-hero__meta {
  flex-shrink: 0;
  font-family: var(--gala-font-ui);
  font-weight: 600;
  font-size: 0.8125rem;
  color: var(--gala-muted);
}

.g-hero__body {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.g-hero__action {
  margin-top: 4px;
  display: flex;
  flex-direction: column;
}
</style>
