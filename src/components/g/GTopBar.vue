<template>
  <header class="g-topbar">
    <RouterLink
      v-if="backTo"
      :to="backTo"
      class="g-topbar__back"
      :aria-label="backLabel ?? (backTo ? 'Back' : undefined)"
    >
      <span class="ms" aria-hidden="true">arrow_back</span>
    </RouterLink>
    <button
      v-else-if="backAction"
      type="button"
      class="g-topbar__back"
      :aria-label="backLabel ?? 'Close'"
      @click="emit('back')"
    >
      <span class="ms" aria-hidden="true">{{ backIcon }}</span>
    </button>

    <h2 class="g-topbar__title">
      <slot name="title">{{ title }}</slot>
    </h2>

    <div v-if="$slots.action" class="g-topbar__action">
      <slot name="action" />
    </div>
  </header>
</template>

<script setup lang="ts">
import { RouterLink, type RouteLocationRaw } from 'vue-router'

withDefaults(
  defineProps<{
    title?: string
    backTo?: RouteLocationRaw
    backAction?: boolean
    backLabel?: string
    backIcon?: string
  }>(),
  { backIcon: 'arrow_back' }
)

const emit = defineEmits<{ back: [] }>()
</script>

<style scoped lang="scss">
.g-topbar {
  display: flex;
  align-items: center;
  gap: 6px;
  min-height: 48px;
  padding: 8px 14px 0 12px;
  background: var(--gala-papel);
}

.g-topbar__back {
  width: 44px;
  height: 44px;
  flex-shrink: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: var(--gala-tinta);
  background: none;
  border: 0;
  border-radius: 10px;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
  text-decoration: none;

  .ms {
    color: inherit;
    font-size: 24px;
  }

  &:focus-visible {
    outline: 2px solid var(--gala-dagat);
    outline-offset: 2px;
  }
}

.g-topbar__title {
  flex: 1;
  min-width: 0;
  margin: 0;
  font-family: var(--gala-font-ui);
  font-weight: 700;
  font-size: 1rem; // 16px per ui-kit
  color: var(--gala-tinta);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.g-topbar__action {
  flex-shrink: 0;
  display: inline-flex;
  align-items: center;
  gap: 6px;
}
</style>
