<template>
  <RouterLink v-if="to" :to="to" class="g-row g-row--link" :aria-label="ariaLabel">
    <span v-if="$slots.avatar" class="g-row__avatar"><slot name="avatar" /></span>
    <span class="g-row__text">
      <span class="g-row__title">{{ title }}</span>
      <span v-if="subtitle" class="g-row__sub">{{ subtitle }}</span>
    </span>
    <span v-if="$slots.right" class="g-row__right"><slot name="right" /></span>
    <span v-if="chevron" class="ms g-row__chevron" aria-hidden="true">chevron_right</span>
  </RouterLink>
  <a v-else-if="href" :href="href" class="g-row g-row--link" :aria-label="ariaLabel">
    <span v-if="$slots.avatar" class="g-row__avatar"><slot name="avatar" /></span>
    <span class="g-row__text">
      <span class="g-row__title">{{ title }}</span>
      <span v-if="subtitle" class="g-row__sub">{{ subtitle }}</span>
    </span>
    <span v-if="$slots.right" class="g-row__right"><slot name="right" /></span>
    <span v-if="chevron" class="ms g-row__chevron" aria-hidden="true">chevron_right</span>
  </a>
  <div v-else class="g-row">
    <span v-if="$slots.avatar" class="g-row__avatar"><slot name="avatar" /></span>
    <span class="g-row__text">
      <span class="g-row__title">{{ title }}</span>
      <span v-if="subtitle" class="g-row__sub">{{ subtitle }}</span>
    </span>
    <span v-if="$slots.right" class="g-row__right"><slot name="right" /></span>
  </div>
</template>

<script setup lang="ts">
import { RouterLink, type RouteLocationRaw } from 'vue-router'

defineProps<{
  title: string
  subtitle?: string
  to?: RouteLocationRaw
  href?: string
  ariaLabel?: string
  chevron?: boolean
}>()
</script>

<style scoped lang="scss">
.g-row {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 0;
  color: var(--gala-tinta);
  text-decoration: none;
}

.g-row--link {
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;

  &:focus-visible {
    outline: 2px solid var(--gala-dagat);
    outline-offset: 2px;
    border-radius: 6px;
  }
}

.g-row__avatar {
  flex-shrink: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
}

.g-row__text {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.g-row__title {
  font-family: var(--gala-font-ui);
  font-weight: 600;
  font-size: 0.8125rem; // 13px per ui-kit
  color: var(--gala-tinta);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.g-row__sub {
  font-family: var(--gala-font-ui);
  font-weight: 500;
  font-size: 0.75rem; // 12px per ui-kit
  line-height: 1.35;
  color: var(--gala-muted);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.g-row__right {
  flex-shrink: 0;
  display: inline-flex;
  align-items: center;
  gap: 8px;
}

.g-row__chevron {
  flex-shrink: 0;
  font-size: 20px;
  color: var(--gala-icon-grey);
}
</style>
