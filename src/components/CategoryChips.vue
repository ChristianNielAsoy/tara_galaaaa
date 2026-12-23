<template>
  <div
    class="category-chips"
    role="radiogroup"
    :aria-label="t('pera.addExpense.category')"
  >
    <button
      v-for="cat in CATEGORIES"
      :key="cat.value"
      type="button"
      class="cat-chip"
      :class="{ 'cat-chip--active': modelValue === cat.value }"
      :aria-pressed="modelValue === cat.value"
      :aria-label="cat.label"
      @click="emit('update:modelValue', cat.value)"
    >
      <span class="ms ms--sm" aria-hidden="true">{{ cat.icon }}</span>
      {{ cat.label }}
    </button>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'

const props = defineProps<{ modelValue: string | null }>()
const emit = defineEmits<{ 'update:modelValue': [v: string] }>()

const { t } = useI18n()

const CATEGORIES = computed(() => [
  { value: 'food', icon: 'restaurant', label: t('category.food') },
  {
    value: 'transport',
    icon: 'directions_bus',
    label: t('category.transport')
  },
  { value: 'stay', icon: 'hotel', label: t('category.stay') },
  { value: 'activities', icon: 'attractions', label: t('category.activities') },
  { value: 'other', icon: 'more_horiz', label: t('category.other') }
])
</script>

<style scoped lang="scss">
.category-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.cat-chip {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  min-height: 36px;
  padding: 0 12px;
  border-radius: 99px;
  border: 1.5px solid var(--gala-card-border);
  background: #fff;
  color: var(--gala-muted);
  font-family: var(--gala-font-ui);
  font-size: 0.8125rem;
  font-weight: 600;
  cursor: pointer;
  transition:
    border-color 0.12s,
    background 0.12s,
    color 0.12s;
  -webkit-tap-highlight-color: transparent;

  &--active {
    border-color: var(--gala-jeep);
    background: rgba(200, 64, 47, 0.07);
    color: var(--gala-jeep);
  }

  &:focus-visible {
    outline: 2px solid var(--gala-dagat);
    outline-offset: 2px;
  }
}
</style>
