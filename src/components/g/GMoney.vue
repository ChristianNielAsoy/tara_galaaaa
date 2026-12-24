<template>
  <span
    class="g-money"
    :class="[`g-money--${size}`, `g-money--${tone}`]"
  ><slot>{{ formatted }}</slot></span>
</template>

<script setup lang="ts">
import { computed } from 'vue'

type Tone = 'neutral' | 'owing' | 'owed'
type Size = 'sm' | 'md' | 'lg'

const props = withDefaults(
  defineProps<{
    centavos: number
    tone?: Tone
    size?: Size
    signed?: boolean
    currency?: string
  }>(),
  { tone: 'neutral', size: 'md', signed: false, currency: 'PHP' }
)

const CURRENCY_SYMBOL: Record<string, string> = { PHP: '₱' }

// Centavos are integer. Never round the stored value.
// Display rule: hide trailing ".00" but show real centavos (e.g. 186050 → "1,860.50").
// Sign (U+2212 "−" / "+") is shown only when the `signed` prop is true; otherwise
// the amount is absolute. This matches the mock where 6d shows red amounts with
// no leading minus — the colour already says "you owe".
const formatted = computed(() => {
  const symbol = CURRENCY_SYMBOL[props.currency] ?? ''
  const c = props.centavos | 0 // force int, don't round divide
  const abs = Math.abs(c)
  const pesos = Math.trunc(abs / 100)
  const centPart = abs - pesos * 100
  const whole = pesos.toLocaleString('en-PH')
  const amount = centPart === 0
    ? whole
    : `${whole}.${centPart.toString().padStart(2, '0')}`
  let prefix = ''
  if (props.signed) {
    if (c < 0) prefix = '−' // U+2212 MINUS SIGN
    else if (c > 0) prefix = '+'
  }
  return `${prefix}${symbol}${amount}`
})
</script>

<style scoped lang="scss">
.g-money {
  font-family: var(--gala-font-money);
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
  color: var(--gala-tinta);
}

// Sizes ---------------------------------------------------------------
.g-money--sm { font-size: 0.75rem; }    // 12px
.g-money--md { font-size: 0.8125rem; }  // 13px per ui-kit
.g-money--lg {
  font-family: var(--gala-font-title); // Bricolage for hero amounts
  font-weight: 800;
  font-size: 2.375rem;                 // 38px per ui-kit
  letter-spacing: -0.03em;
  line-height: 1;
}

// Tones --------------------------------------------------------------
// Small text uses the AA-contrast "text" variants (--gala-danger-text / dahon-text);
// large owing amounts use the brand jeep red per the design.
.g-money--neutral { color: var(--gala-tinta); }
.g-money--owing   { color: var(--gala-danger-text); }     // #9E2F20
.g-money--owed    { color: var(--gala-dahon-text); }      // #1F6B43
.g-money--lg.g-money--owing { color: var(--gala-jeep); }  // #C8402F
.g-money--lg.g-money--owed  { color: var(--gala-dahon); } // #2E8B57 (large = ok)
</style>
