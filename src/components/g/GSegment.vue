<template>
  <div
    class="g-segment"
    :class="`g-segment--${variant}`"
    role="tablist"
    :aria-label="ariaLabel"
  >
    <button
      v-for="opt in options"
      :key="String(opt.value)"
      type="button"
      role="tab"
      class="g-segment__btn"
      :class="{ 'g-segment__btn--active': opt.value === modelValue }"
      :aria-selected="opt.value === modelValue"
      :tabindex="opt.value === modelValue ? 0 : -1"
      @click="emit('update:modelValue', opt.value)"
    >
      {{ opt.label }}
    </button>
  </div>
</template>

<script setup lang="ts">
type Value = string | number

const props = withDefaults(
  defineProps<{
    modelValue: Value
    options: { value: Value; label: string }[]
    ariaLabel: string
    variant?: 'dark' | 'light'
  }>(),
  { variant: 'dark' }
)

const emit = defineEmits<{ 'update:modelValue': [Value] }>()

// 2–4 options supported per ui-kit; log in dev if exceeded.
if (import.meta.env.DEV) {
  if (props.options.length < 2 || props.options.length > 4) {
    // eslint-disable-next-line no-console
    console.warn('[GSegment] expects 2–4 options, got', props.options.length)
  }
}
</script>

<style scoped lang="scss">
.g-segment {
  display: flex;
  gap: 3px;
  padding: 3px;
  border-radius: 13px;
  background: #F1EADB;
}

.g-segment__btn {
  all: unset;
  box-sizing: border-box;
  flex: 1;
  min-height: 44px; // design shows 36px, but 44px is our touch floor
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 10px;
  font-family: var(--gala-font-ui);
  font-weight: 700;
  font-size: 0.8125rem; // 13px per ui-kit
  color: var(--gala-tinta);
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
  text-align: center;

  &:focus-visible {
    outline: 2px solid var(--gala-dagat);
    outline-offset: 2px;
  }
}

.g-segment--dark .g-segment__btn--active {
  background: var(--gala-tinta);
  color: var(--gala-papel);
}

// Light variant: used on 8a Ako language picker.
// Active tab is white with a soft shadow; inactive labels stay muted.
.g-segment--light {
  .g-segment__btn {
    color: var(--gala-muted);
    font-weight: 600;
  }
  .g-segment__btn--active {
    background: #fff;
    color: var(--gala-tinta);
    font-weight: 800;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  }
}
</style>
