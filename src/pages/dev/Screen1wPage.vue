<template>
  <!-- Dev-only mirror of design/screens/1w.png. Trip home, loading state.
       Offline banner + skeleton placeholders in the real page's layout. -->
  <main class="s1w">
    <div class="s1w__pad">
      <GNote tone="info" icon="sync">
        Syncing. Showing what's saved on this phone.
      </GNote>
    </div>

    <!-- Skeleton for headline + meta -->
    <div class="s1w__pad s1w__pad--spaced">
      <div class="sk sk--h1" />
      <div class="sk sk--h2" />
      <div class="sk sk--meta" />
    </div>

    <!-- Skeleton for hero card -->
    <div class="s1w__pad s1w__pad--spaced">
      <div class="sk-card">
        <div class="sk sk--label" />
        <div class="sk sk--line" />
        <div class="sk sk--line" />
        <div class="sk sk--btn" />
      </div>
    </div>

    <div class="s1w__pad s1w__pad--spaced">
      <p class="s1w__sectionLabel">Kailangan ka</p>
    </div>

    <div class="s1w__pad">
      <div class="sk sk--row" />
      <div class="sk sk--row" />
    </div>

    <div class="s1w__footer" aria-hidden="true" />
  </main>
</template>

<script setup lang="ts">
import GNote from '@/components/g/GNote.vue'
</script>

<style scoped lang="scss">
.s1w {
  background: var(--gala-papel);
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  color: var(--gala-tinta);
  padding-top: 20px;
}

.s1w__pad { margin: 0 20px; }
.s1w__pad--spaced { margin-top: 18px; }

.s1w__sectionLabel {
  margin: 0;
  font-family: var(--gala-font-ui);
  font-weight: 700;
  font-size: 0.75rem;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--gala-muted);
}

// ── Shimmer skeleton blocks ──────────────────────────────────────────────
.sk {
  background: #F3ECDC;
  border-radius: 10px;
  overflow: hidden;
  position: relative;

  &::before {
    content: '';
    position: absolute;
    inset: 0;
    background: linear-gradient(
      90deg,
      transparent 25%,
      rgba(255, 255, 255, 0.55) 50%,
      transparent 75%
    );
    background-size: 200% 100%;
    animation: shimmer 1.4s infinite;
  }
}

@keyframes shimmer {
  0%   { background-position: 200% 0; }
  100% { background-position: -200% 0; }
}

@media (prefers-reduced-motion: reduce) {
  .sk::before { animation: none; background: none; }
}

.sk--h1    { width: 48%; height: 14px; margin-bottom: 10px; }
.sk--h2    { width: 80%; height: 32px; margin-bottom: 10px; }
.sk--meta  { width: 62%; height: 12px; }
.sk--label { width: 28%; height: 12px; }
.sk--line  { width: 100%; height: 14px; }
.sk--btn   { width: 100%; height: 44px; border-radius: 10px; }
.sk--row   { width: 100%; height: 60px; margin-top: 10px; border-radius: 14px; }

.sk-card {
  background: #fff;
  border: 1px solid var(--gala-card-border);
  border-radius: 14px;
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.s1w__footer { height: 80px; }
</style>
