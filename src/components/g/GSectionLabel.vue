<template>
  <div class="g-section">
    <span class="g-section__label">{{ label }}</span>
    <span v-if="meta" class="g-section__meta">{{ meta }}</span>
    <span v-if="$slots.action" class="g-section__action">
      <slot name="action" />
    </span>
  </div>
</template>

<script setup lang="ts">
defineProps<{
  label: string
  meta?: string
}>()
</script>

<style scoped lang="scss">
.g-section {
  display: flex;
  align-items: baseline;
  gap: 12px;
  padding: 16px 20px 8px;
}

.g-section__label {
  flex: 1;
  min-width: 0;
  font-family: var(--gala-font-ui);
  font-weight: 700;
  font-size: 0.75rem; // 12px per ui-kit
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--gala-muted);
}

.g-section__meta {
  font-family: var(--gala-font-ui);
  font-weight: 600;
  font-size: 0.75rem;
  color: var(--gala-muted);
  margin-left: auto;
}

.g-section__action {
  margin-left: auto;
  font-family: var(--gala-font-ui);
  font-weight: 700;
  font-size: 0.8125rem;
  color: var(--gala-dagat);
}
</style>
