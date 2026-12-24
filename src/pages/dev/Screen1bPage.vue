<template>
  <!-- Dev-only mirror of design/screens/1b.png. Hardcoded sample.
       Join-from-link preview: trip title + cover + per-head estimate card +
       avatar strip + Interested/Going segment + settle-reminder tip, fixed
       footer with two CTAs (red Sali ako sign-in / outline Join as guest). -->
  <main class="s1b">
    <div class="s1b__intro">
      <span class="s1b__by">Bea invited you to</span>
      <h1 class="s1b__title">SIARGAO<br />SUMMER '27</h1>
      <span class="s1b__meta">Apr 2–6 · General Luna, Siargao</span>
    </div>

    <div class="s1b__cover" aria-hidden="true">trip cover</div>

    <div class="s1b__card">
      <div class="s1b__card-head">
        <span class="s1b__card-eyebrow">Magkano per head?</span>
        <span class="s1b__card-hint">estimate</span>
      </div>
      <div class="s1b__card-amt">≈ ₱14,800</div>
      <div class="s1b__card-break">
        <span>✈ 6,200</span>
        <span>🛏 4,100</span>
        <span>🍽 2,800</span>
        <span>🏝 1,700</span>
      </div>
    </div>

    <div class="s1b__people">
      <div class="s1b__stack">
        <span class="s1b__avatar s1b__avatar--gold">BS</span>
        <span class="s1b__avatar s1b__avatar--green">JO</span>
        <span class="s1b__avatar s1b__avatar--blue">PI</span>
        <span class="s1b__avatar s1b__avatar--red">KT</span>
        <span class="s1b__avatar s1b__avatar--gold">RF</span>
      </div>
      <span class="s1b__people-label"><strong>5 going</strong> · 2 interested</span>
    </div>

    <div class="s1b__segment">
      <button type="button" class="s1b__chip">Interested</button>
      <button type="button" class="s1b__chip s1b__chip--active">Going</button>
      <span class="s1b__segment-tail">→ confirmed after deposit</span>
    </div>

    <GNote tone="warning" icon="info" class="s1b__note">
      From Baguio, you still owe Carlo <strong>₱620</strong>. Settle before the next trip?
    </GNote>

    <footer class="s1b__footer">
      <GButton variant="red" size="lg" block>Sali ako · sign in with Google / FB</GButton>
      <GButton variant="outline" size="lg" block>Join as guest</GButton>
    </footer>
  </main>
</template>

<script setup lang="ts">
import GButton from '@/components/g/GButton.vue'
import GNote from '@/components/g/GNote.vue'
</script>

<style scoped lang="scss">
.s1b {
  background: var(--gala-papel);
  min-height: 100vh;
  padding-bottom: 128px;
  color: var(--gala-tinta);
  font-family: var(--gala-font-ui);
  position: relative;
}

.s1b__intro {
  padding: 22px 20px 0;
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.s1b__by,
.s1b__meta {
  font-weight: 500;
  font-size: 0.75rem;
  line-height: 1.4;
  color: var(--gala-muted);
}
.s1b__title {
  margin: 0;
  font-family: var(--gala-font-title);
  font-weight: 800;
  font-size: 2.75rem; // 44px
  line-height: 0.9;
  letter-spacing: -0.03em;
  color: var(--gala-tinta);
}

.s1b__cover {
  margin: 16px 20px 0;
  height: 70px;
  border-radius: 10px;
  background: repeating-linear-gradient(135deg, #E7DFCF 0 6px, #F1EADB 6px 12px);
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: var(--gala-font-money);
  font-weight: 500;
  font-size: 0.5625rem;
  color: var(--gala-muted);
}

.s1b__card {
  margin: 16px 20px 0;
  background: #fff;
  border: 1.5px solid var(--gala-tinta);
  border-radius: 16px;
  box-shadow: 3px 3px 0 var(--gala-araw);
  padding: 14px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.s1b__card-head {
  display: flex;
  justify-content: space-between;
}
.s1b__card-eyebrow {
  font-weight: 700;
  font-size: 0.75rem;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--gala-muted);
}
.s1b__card-hint {
  font-weight: 500;
  font-size: 0.75rem;
  color: var(--gala-muted);
}
.s1b__card-amt {
  font-family: var(--gala-font-title);
  font-weight: 700;
  font-size: 1.875rem;
  font-variant-numeric: tabular-nums;
  letter-spacing: -0.02em;
  color: var(--gala-tinta);
}
.s1b__card-break {
  display: flex;
  gap: 10px;
  font-weight: 500;
  font-size: 0.75rem;
  color: var(--gala-muted);
}

.s1b__people {
  margin: 14px 20px 0;
  display: flex;
  align-items: center;
  gap: 10px;
}
.s1b__stack { display: flex; }
.s1b__avatar {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  border: 2px solid var(--gala-papel);
  margin-left: -8px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-weight: 700;
  font-size: 0.5625rem;

  &:first-child { margin-left: 0; }
}
.s1b__avatar--gold  { background: var(--gala-araw);        color: var(--gala-tinta); }
.s1b__avatar--green { background: var(--gala-dahon-badge); color: #fff; }
.s1b__avatar--blue  { background: var(--gala-dagat);       color: #fff; }
.s1b__avatar--red   { background: var(--gala-jeep);        color: #fff; }

.s1b__people-label {
  font-weight: 500;
  font-size: 0.75rem;
  color: var(--gala-muted);

  strong { color: var(--gala-tinta); font-weight: 700; }
}

.s1b__segment {
  padding: 14px 20px 0;
  display: flex;
  gap: 6px;
  align-items: center;
}
.s1b__chip {
  all: unset;
  font-weight: 600;
  font-size: 0.75rem;
  padding: 7px 12px;
  border-radius: 99px;
  white-space: nowrap;
  background: #fff;
  border: 1px solid #D8CDB6;
  color: var(--gala-tinta);
  cursor: pointer;
}
.s1b__chip--active {
  background: var(--gala-araw);
  border: 1.5px solid var(--gala-tinta);
  font-weight: 700;
}
.s1b__segment-tail {
  font-weight: 500;
  font-size: 0.75rem;
  color: var(--gala-muted);
}

.s1b__note { margin: 12px 20px 0; }

.s1b__footer {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  padding: 12px 20px 22px;
  background: linear-gradient(transparent, var(--gala-papel) 22%);
  display: flex;
  flex-direction: column;
  gap: 8px;
}
</style>
