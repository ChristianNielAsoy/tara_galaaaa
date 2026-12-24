<template>
  <!-- The yellow "featured trip" card shown on Home (1a). One per screen:
       the trip that most needs your attention. Design: solid araw background,
       huge Bricolage destination title, meta line, optional "Your next step"
       line, stage chip in the top-right corner. -->
  <RouterLink
    :to="to"
    class="ftc"
    :aria-label="ariaLabel ?? name"
  >
    <div class="ftc__topRow">
      <h2 class="ftc__title">{{ title }}</h2>
      <span v-if="stageLabel" class="ftc__stage">{{ stageLabel }}</span>
    </div>
    <p v-if="meta" class="ftc__meta">{{ meta }}</p>
    <p v-if="nextStep" class="ftc__next">{{ nextStep }}</p>
  </RouterLink>
</template>

<script setup lang="ts">
import { RouterLink, type RouteLocationRaw } from 'vue-router'

defineProps<{
  to: RouteLocationRaw
  title: string
  name?: string         // used only for aria-label fallback
  meta?: string         // "Apr 2–6 · Tropa ng UP · 23 araw na lang"
  nextStep?: string     // "Your next step: pay ₱1,500 ambagan"
  stageLabel?: string   // "COLLECT", "DECIDE", etc.
  ariaLabel?: string
}>()
</script>

<style scoped lang="scss">
.ftc {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 16px 18px 18px;
  background: var(--gala-araw);
  color: var(--gala-tinta);
  border-radius: 20px;
  text-decoration: none;
  -webkit-tap-highlight-color: transparent;

  &:focus-visible {
    outline: 2px solid var(--gala-tinta);
    outline-offset: 2px;
  }
}

.ftc__topRow {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 10px;
}

.ftc__title {
  flex: 1;
  min-width: 0;
  margin: 0;
  font-family: var(--gala-font-title);
  font-weight: 800;
  // Fluid: scales from the 390px phone to tablet widths without overflow.
  font-size: clamp(2.25rem, 10vw, 3rem);
  line-height: 0.95;
  letter-spacing: -0.03em;
  color: var(--gala-tinta);
  overflow-wrap: break-word;
}

.ftc__stage {
  flex-shrink: 0;
  margin-top: 6px;
  display: inline-flex;
  align-items: center;
  padding: 5px 12px;
  border-radius: 999px;
  background: var(--gala-tinta);
  color: var(--gala-papel);
  font-family: var(--gala-font-ui);
  font-weight: 700;
  font-size: 0.6875rem; // 11px
  letter-spacing: 0.08em;
  text-transform: uppercase;
  white-space: nowrap;
}

.ftc__meta {
  margin: 0;
  font-family: var(--gala-font-ui);
  font-weight: 600;
  font-size: 0.9375rem;
  line-height: 1.3;
  color: var(--gala-tinta);
}

.ftc__next {
  margin: 0;
  font-family: var(--gala-font-ui);
  font-weight: 500;
  font-size: 0.875rem;
  line-height: 1.35;
  color: #5a4e2b; // darker warm tone on araw background, AA contrast
}
</style>
