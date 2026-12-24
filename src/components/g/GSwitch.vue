<template>
  <label class="g-switch" :class="{ 'g-switch--disabled': disabled }">
    <span class="g-switch__text">
      <span class="g-switch__label">{{ label }}</span>
      <span v-if="subtitle" class="g-switch__sub">{{ subtitle }}</span>
    </span>
    <input
      type="checkbox"
      class="g-switch__input"
      :checked="modelValue"
      :disabled="disabled"
      :aria-label="ariaLabel ?? label"
      @change="onChange"
    />
    <span class="g-switch__track" aria-hidden="true">
      <span class="g-switch__thumb" />
    </span>
  </label>
</template>

<script setup lang="ts">
const props = defineProps<{
  modelValue: boolean
  label: string
  subtitle?: string
  disabled?: boolean
  ariaLabel?: string
}>()

const emit = defineEmits<{ 'update:modelValue': [boolean] }>()

function onChange(e: Event) {
  emit('update:modelValue', (e.target as HTMLInputElement).checked)
}

void props
</script>

<style scoped lang="scss">
.g-switch {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 0;
  min-height: 44px;
  cursor: pointer;
  position: relative;
  -webkit-tap-highlight-color: transparent;

  &--disabled {
    opacity: 0.55;
    cursor: not-allowed;
  }
}

.g-switch__text {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
  font-family: var(--gala-font-ui);
}

.g-switch__label {
  font-weight: 600;
  font-size: 0.8125rem; // 13px
  color: var(--gala-tinta);
}

.g-switch__sub {
  font-weight: 500;
  font-size: 0.75rem; // 12px
  line-height: 1.35;
  color: var(--gala-muted);
}

// Hide native input visually; keep in a11y tree.
.g-switch__input {
  position: absolute;
  inset: 0;
  opacity: 0;
  cursor: inherit;
  margin: 0;

  &:focus-visible ~ .g-switch__track {
    outline: 2px solid var(--gala-dagat);
    outline-offset: 2px;
  }
}

.g-switch__track {
  flex-shrink: 0;
  width: 38px;
  height: 22px;
  border-radius: 999px;
  background: #D8CDB6;
  position: relative;
  transition: background-color 150ms ease;

  @media (prefers-reduced-motion: reduce) { transition: none; }
}

.g-switch__thumb {
  position: absolute;
  top: 3px;
  left: 3px;
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background: #fff;
  transition: transform 150ms ease, background-color 150ms ease;

  @media (prefers-reduced-motion: reduce) { transition: none; }
}

.g-switch__input:checked ~ .g-switch__track {
  background: var(--gala-tinta);

  .g-switch__thumb {
    transform: translateX(16px);
    background: var(--gala-araw);
  }
}
</style>
