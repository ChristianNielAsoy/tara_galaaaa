<template>
  <RouterLink
    v-if="to"
    :to="to"
    class="g-btn"
    :class="classes"
    :aria-label="ariaLabel"
  >
    <span v-if="iconLeft" class="ms ms--sm g-btn__icon" aria-hidden="true">{{ iconLeft }}</span>
    <slot />
  </RouterLink>
  <a
    v-else-if="href"
    :href="href"
    class="g-btn"
    :class="classes"
    :aria-label="ariaLabel"
  >
    <span v-if="iconLeft" class="ms ms--sm g-btn__icon" aria-hidden="true">{{ iconLeft }}</span>
    <slot />
  </a>
  <button
    v-else
    :type="type"
    class="g-btn"
    :class="classes"
    :aria-label="ariaLabel"
    :disabled="disabled || loading"
    @click="emit('click', $event)"
  >
    <span v-if="iconLeft && !loading" class="ms ms--sm g-btn__icon" aria-hidden="true">{{ iconLeft }}</span>
    <span v-if="loading" class="g-btn__spin" aria-hidden="true" />
    <slot />
  </button>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink, type RouteLocationRaw } from 'vue-router'

type Variant = 'dark' | 'red' | 'gold' | 'outline'
type Size = 'sm' | 'md' | 'lg'

const props = withDefaults(
  defineProps<{
    variant?: Variant
    size?: Size
    loading?: boolean
    disabled?: boolean
    block?: boolean
    to?: RouteLocationRaw
    href?: string
    type?: 'button' | 'submit' | 'reset'
    iconLeft?: string
    ariaLabel?: string
  }>(),
  { variant: 'dark', size: 'md', type: 'button' }
)

const emit = defineEmits<{ click: [MouseEvent] }>()

const classes = computed(() => [
  `g-btn--${props.variant}`,
  `g-btn--${props.size}`,
  { 'g-btn--loading': props.loading, 'g-btn--block': props.block }
])
</script>

<style scoped lang="scss">
.g-btn {
  // Reset default chrome (scoped — not global).
  all: unset;
  box-sizing: border-box;

  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  min-height: 44px;
  padding: 0 14px;
  border-radius: 12px;
  font-family: var(--gala-font-ui);
  font-weight: 700;
  font-size: 0.8125rem; // 13px per ui-kit
  line-height: 1;
  text-align: center;
  text-decoration: none;
  white-space: nowrap;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
  transition: filter 120ms ease, transform 120ms ease;

  &:focus-visible {
    outline: 2px solid var(--gala-dagat);
    outline-offset: 2px;
  }

  &[disabled],
  &.g-btn--loading {
    opacity: 0.55;
    cursor: not-allowed;
  }

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }
}

.g-btn__icon { font-size: 18px; }

.g-btn--dark {
  background: var(--gala-tinta);
  color: var(--gala-papel);
  border: 0;

  &:hover:not([disabled]):not(.g-btn--loading) { filter: brightness(1.15); }
  &:active:not([disabled]):not(.g-btn--loading) { transform: translateY(1px); }
}
.g-btn--red {
  background: var(--gala-jeep);
  color: #fff;
  border: 0;

  &:hover:not([disabled]):not(.g-btn--loading) { filter: brightness(1.08); }
  &:active:not([disabled]):not(.g-btn--loading) { transform: translateY(1px); }
}
.g-btn--gold {
  background: var(--gala-araw);
  color: var(--gala-tinta);
  border: 1.5px solid var(--gala-tinta);

  &:hover:not([disabled]):not(.g-btn--loading) { filter: brightness(0.96); }
  &:active:not([disabled]):not(.g-btn--loading) { transform: translateY(1px); }
}
.g-btn--outline {
  background: #fff;
  color: var(--gala-tinta);
  border: 1px solid #D8CDB6;

  &:hover:not([disabled]):not(.g-btn--loading) { background: #faf5e8; }
  &:active:not([disabled]):not(.g-btn--loading) { transform: translateY(1px); }
}

// Size sm shrinks font — touch target stays 44px via min-height.
.g-btn--sm {
  font-size: 0.75rem;
  padding: 0 12px;
}
// Size lg is the form-CTA height used in auth and full-page forms.
.g-btn--lg {
  min-height: 52px;
  font-size: 0.9375rem;
  border-radius: 14px;
  padding: 0 16px;
}

// Full-width block modifier — stretches across the form row.
.g-btn--block {
  display: flex;
  width: 100%;
}

.g-btn__spin {
  width: 14px;
  height: 14px;
  border-radius: 50%;
  border: 2px solid currentColor;
  border-top-color: transparent;
  animation: g-btn-spin 0.9s linear infinite;
}

@keyframes g-btn-spin { to { transform: rotate(360deg); } }
@media (prefers-reduced-motion: reduce) { .g-btn__spin { animation: none; } }
</style>
