<template>
  <!-- Dev-only mirror of design/screens/2g.png. Hardcoded sample.
       Paste-a-link bottom-sheet overlay. Parsed-preview card mimics the
       OG preview (striped thumb + title + location hint + price hint).
       Below: Total / Per-head auto-calculated list, then red "Add to board". -->
  <main class="s2g">
    <div class="s2g__back" aria-hidden="true">
      <h1 class="s2g__back-title">WHERE TO<br />STAY</h1>
    </div>
    <div class="s2g__dim" aria-hidden="true" />

    <section class="s2g__sheet" role="dialog" aria-labelledby="s2g-h">
      <div class="s2g__grabber" aria-hidden="true" />

      <h2 id="s2g-h" class="s2g__h">Add an option</h2>

      <div class="s2g__url">facebook.com/pinecabinbaguio/posts/…</div>

      <div class="s2g__preview">
        <div class="s2g__preview-img" aria-hidden="true">from FB post</div>
        <div class="s2g__preview-body">
          <span class="s2g__preview-title">Pine Cabin near Session Rd</span>
          <span class="s2g__preview-line">📍 Found on map · 1.2 km from Session Rd</span>
          <span class="s2g__preview-line">💬 Post mentions "₱5,800/night, good for 10"</span>
        </div>
      </div>

      <GListCard class="s2g__calc">
        <div class="s2g__calc-row">
          <span class="ms s2g__calc-icon" aria-hidden="true">payments</span>
          <div class="s2g__calc-body">
            <div class="s2g__calc-title">Total for the group</div>
            <div class="s2g__calc-sub">2 nights</div>
          </div>
          <span class="s2g__calc-amt">₱11,600</span>
        </div>
        <div class="s2g__calc-row s2g__calc-row--last">
          <span class="ms s2g__calc-icon" aria-hidden="true">groups</span>
          <div class="s2g__calc-body">
            <div class="s2g__calc-title">Per head</div>
            <div class="s2g__calc-sub">÷ 8 going</div>
          </div>
          <span class="s2g__calc-amt s2g__calc-amt--green">₱1,450</span>
        </div>
      </GListCard>

      <div class="s2g__ctas">
        <GButton variant="red" size="lg" block>Add to board</GButton>
      </div>
    </section>
  </main>
</template>

<script setup lang="ts">
import GButton from '@/components/g/GButton.vue'
import GListCard from '@/components/g/GListCard.vue'
</script>

<style scoped lang="scss">
.s2g {
  background: var(--gala-papel);
  min-height: 100vh;
  color: var(--gala-tinta);
  font-family: var(--gala-font-ui);
  position: relative;
  overflow: hidden;
}

.s2g__back {
  padding: 22px 20px 0;
  opacity: 0.5;
}
.s2g__back-title {
  margin: 0;
  font-family: var(--gala-font-title);
  font-weight: 800;
  font-size: 2.5rem;
  line-height: 0.92;
  letter-spacing: -0.03em;
}

.s2g__dim {
  position: absolute;
  inset: 0;
  background: rgba(34, 32, 28, 0.45);
}

.s2g__sheet {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  background: var(--gala-papel);
  border-radius: 22px 22px 0 0;
  padding: 10px 0 22px;
  display: flex;
  flex-direction: column;
  box-shadow: 0 -4px 16px rgba(0, 0, 0, 0.1);
}

.s2g__grabber {
  width: 36px;
  height: 4px;
  border-radius: 2px;
  background: #D8CDB6;
  margin: 0 auto 12px;
}

.s2g__h {
  margin: 0;
  padding: 0 20px;
  font-family: var(--gala-font-title);
  font-weight: 800;
  font-size: 1.375rem;
  letter-spacing: -0.02em;
}

.s2g__url {
  margin: 12px 20px 0;
  background: #fff;
  border: 1.5px solid var(--gala-tinta);
  border-radius: 12px;
  padding: 12px;
  font-family: var(--gala-font-money);
  font-weight: 500;
  font-size: 0.8125rem;
  color: #4A453D;
  word-break: break-all;
}

.s2g__preview {
  margin: 12px 20px 0;
  background: #fff;
  border: 1px solid var(--gala-card-border);
  border-radius: 14px;
  overflow: hidden;
}
.s2g__preview-img {
  height: 90px;
  background: repeating-linear-gradient(135deg, #E7DFCF 0 6px, #F1EADB 6px 12px);
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: var(--gala-font-money);
  font-weight: 500;
  font-size: 0.5625rem;
  color: var(--gala-muted);
}
.s2g__preview-body {
  padding: 12px;
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.s2g__preview-title {
  font-family: var(--gala-font-title);
  font-weight: 800;
  font-size: 1.0625rem;
  color: var(--gala-tinta);
}
.s2g__preview-line {
  font-weight: 500;
  font-size: 0.75rem;
  line-height: 1.4;
  color: var(--gala-muted);
}

.s2g__calc {
  margin: 10px 20px 0;
  padding: 0 12px;
}
.s2g__calc-row {
  display: flex;
  gap: 10px;
  align-items: center;
  padding: 10px 0;
  border-bottom: 1px solid #F1EADB;

  &--last { border-bottom: 0; }
}
.s2g__calc-icon {
  font-size: 20px;
  color: var(--gala-muted);
  flex: none;
}
.s2g__calc-body { flex: 1; min-width: 0; }
.s2g__calc-title {
  font-weight: 600;
  font-size: 0.8125rem;
  color: var(--gala-tinta);
}
.s2g__calc-sub {
  font-weight: 500;
  font-size: 0.75rem;
  line-height: 1.35;
  color: var(--gala-muted);
}
.s2g__calc-amt {
  font-family: var(--gala-font-money);
  font-weight: 600;
  font-size: 0.8125rem;
  color: var(--gala-tinta);
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
  flex: none;
}
.s2g__calc-amt--green {
  color: var(--gala-dahon-text);
}

.s2g__ctas {
  padding: 16px 20px 0;
}
</style>
