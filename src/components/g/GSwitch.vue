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

// Silence unused prop warning in strict mode
void props
</script>

<style scoped lang="scss">
.g-switch {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 12px 16px;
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
  font-weight: 700;
  font-size: 0.9375rem;
  color: var(--gala-tinta);
}

.g-switch__sub {
  font-size: 0.8125rem;
  color: var(--gala-muted);
}

// Hide the native input visually but keep it in the a11y tree.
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
  width: 44px;
  height: 24px;
  border-radius: 999px;
  background: var(--gala-card-border);
  position: relative;
  transition: background-color 150ms ease;

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }
}

.g-switch__thumb {
  position: absolute;
  top: 2px;
  left: 2px;
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background: #fff;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.18);
  transition: transform 150ms ease;

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }
}

.g-switch__input:checked ~ .g-switch__track {
  background: var(--gala-araw);

  .g-switch__thumb {
    transform: translateX(20px);
    background: var(--gala-tinta);
  }
}
</style>
