<template>
  <div
    class="member-avatar"
    :class="`member-avatar--${size}`"
    :style="{ background: colour }"
    :aria-label="name"
    role="img"
  >
    {{ initials }}
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(
  defineProps<{
    name: string
    size?: 'sm' | 'md' | 'lg'
  }>(),
  { size: 'md' }
)

const COLOURS = [
  '#C8402F', // Jeep
  '#2A6FBF', // Dagat
  '#2E8B57', // Dahon
  '#7C3AED', // Purple
  '#B45309', // Amber-dark
  '#0F766E', // Teal
  '#BE185D', // Pink
  '#1D4ED8' // Blue
]

const initials = computed(() => {
  const parts = props.name.trim().split(/\s+/)
  if (parts.length === 1) return (parts[0]?.[0] ?? '?').toUpperCase()
  return (
    (parts[0]?.[0] ?? '') + (parts[parts.length - 1]?.[0] ?? '')
  ).toUpperCase()
})

const colour = computed(() => {
  let hash = 0
  for (let i = 0; i < props.name.length; i++) {
    hash = props.name.charCodeAt(i) + ((hash << 5) - hash)
  }
  return COLOURS[Math.abs(hash) % COLOURS.length]
})
</script>

<style scoped lang="scss">
.member-avatar {
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  color: #fff;
  font-family: var(--gala-font-ui);
  font-weight: 700;
  flex-shrink: 0;
  user-select: none;

  &--sm {
    width: 28px;
    height: 28px;
    font-size: 0.6875rem; // 11px
  }

  &--md {
    width: 40px;
    height: 40px;
    font-size: 0.875rem; // 14px
  }

  &--lg {
    width: 72px;
    height: 72px;
    font-size: 1.5rem; // 24px
  }
}
</style>
