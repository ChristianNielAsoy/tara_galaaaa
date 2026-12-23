<template>
  <div class="amount-input">
    <span class="amount-input__symbol" aria-hidden="true">₱</span>
    <input
      ref="inputRef"
      type="tel"
      inputmode="decimal"
      :value="localValue"
      class="amount-input__field"
      :placeholder="placeholder ?? '0'"
      :disabled="disabled"
      :aria-label="ariaLabel"
      @input="onInput"
      @blur="onBlur"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'

const props = defineProps<{
  modelValue: number // centavos (integer)
  placeholder?: string
  disabled?: boolean
  ariaLabel?: string
}>()
const emit = defineEmits<{ 'update:modelValue': [v: number] }>()

const localValue = ref(
  props.modelValue > 0 ? (props.modelValue / 100).toString() : ''
)

watch(
  () => props.modelValue,
  v => {
    // Don't overwrite while user is actively typing
    const parsed = parseFloat(localValue.value) || 0
    if (Math.round(parsed * 100) !== v) {
      localValue.value = v > 0 ? (v / 100).toString() : ''
    }
  }
)

function onInput(e: Event) {
  const raw = (e.target as HTMLInputElement).value
  // Only digits and one decimal point, max 2 decimal places
  const clean = raw.replace(/[^\d.]/g, '')
  const parts = clean.split('.')
  const sanitized =
    parts.length > 2 ? `${parts[0]}.${parts.slice(1).join('')}` : clean
  const truncated = sanitized.includes('.')
    ? sanitized.slice(0, sanitized.indexOf('.') + 3)
    : sanitized

  localValue.value = truncated
  ;(e.target as HTMLInputElement).value = truncated

  const pesos = parseFloat(truncated) || 0
  emit('update:modelValue', Math.round(pesos * 100))
}

function onBlur() {
  const pesos = parseFloat(localValue.value) || 0
  if (pesos > 0) {
    localValue.value = pesos.toFixed(2)
  } else {
    localValue.value = ''
  }
}
</script>

<style scoped lang="scss">
.amount-input {
  display: flex;
  align-items: center;
  gap: 8px;
  background: #fff;
  border: 1.5px solid var(--gala-card-border);
  border-radius: 10px;
  padding: 0 14px;
  height: 64px;
  transition: border-color 0.15s;

  &:focus-within {
    border-color: var(--gala-dagat);
  }
}

.amount-input__symbol {
  font-family: var(--gala-font-money);
  font-size: 1.5rem;
  color: var(--gala-muted);
  flex-shrink: 0;
}

.amount-input__field {
  flex: 1;
  border: none;
  outline: none;
  font-family: var(--gala-font-money);
  font-size: 2rem;
  font-weight: 500;
  color: var(--gala-tinta);
  background: transparent;
  min-width: 0;

  &::placeholder {
    color: var(--gala-card-border);
    font-weight: 400;
  }
}
</style>
