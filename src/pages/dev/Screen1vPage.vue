<template>
  <!-- Dev-only mirror of design/screens/1v.png. Home, empty state.
       Centered GEmptyState + three stacked action buttons below. -->
  <main class="s1v">
    <div class="s1v__hero">
      <span class="s1v__icon" aria-hidden="true">
        <span class="ms">luggage</span>
      </span>
      <h1 class="s1v__title">Wala ka pang trip</h1>
      <p class="s1v__body">
        Start one with your barkada, or join a trip someone already made.
        Free, no card.
      </p>
    </div>

    <div class="s1v__actions">
      <GButton variant="dark" icon-left="add">Gumawa ng trip</GButton>
      <GButton variant="outline" icon-left="link">May invite link ako</GButton>
      <GButton variant="outline" icon-left="bolt">Quick split, no trip</GButton>
    </div>

    <div class="s1v__footer" aria-hidden="true" />
  </main>
</template>

<script setup lang="ts">
import GButton from '@/components/g/GButton.vue'
</script>

<style scoped lang="scss">
.s1v {
  background: var(--gala-papel);
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  color: var(--gala-tinta);
}

.s1v__hero {
  margin: 80px 32px 24px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
  text-align: center;
}
.s1v__icon {
  width: 120px;
  height: 120px;
  border-radius: 50%;
  background: var(--gala-araw);
  border: 1.5px solid var(--gala-tinta);
  display: inline-flex;
  align-items: center;
  justify-content: center;

  .ms { font-size: 56px; color: var(--gala-tinta); }
}
.s1v__title {
  margin: 8px 0 0;
  font-family: var(--gala-font-title);
  font-weight: 800;
  font-size: 2rem;
  letter-spacing: -0.02em;
  color: var(--gala-tinta);
}
.s1v__body {
  margin: 0;
  max-width: 320px;
  font-family: var(--gala-font-ui);
  font-weight: 500;
  font-size: 0.9375rem;
  line-height: 1.45;
  color: var(--gala-muted);
}

.s1v__actions {
  margin: 20px 20px 0;
  display: flex;
  flex-direction: column;
  gap: 10px;

  :deep(.g-btn) { width: 100%; }
}

.s1v__footer { height: 80px; }
</style>
