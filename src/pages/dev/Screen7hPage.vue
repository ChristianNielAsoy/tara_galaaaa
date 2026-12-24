<template>
  <!-- Dev-only mirror of design/screens/7h.png. Partial payment. -->
  <main class="s7h">
    <header class="s7h__bar">
      <button type="button" class="s7h__back" aria-label="Back">
        <span class="ms" aria-hidden="true">arrow_back</span>
      </button>
      <h1 class="s7h__title">Bayad kay Bea</h1>
    </header>

    <div class="s7h__pad s7h__pad--spaced">
      <GHeroCard>
        <div class="s7h__receiverRow">
          <span class="s7h__avatar" aria-hidden="true">BS</span>
          <div class="s7h__receiverText">
            <p class="s7h__receiverName">Bea Santos</p>
            <p class="s7h__receiverSub">GCash · 0917 ••• 4821</p>
          </div>
        </div>
        <hr class="s7h__hr" aria-hidden="true" />
        <div class="s7h__oweRow">
          <span class="s7h__oweLabel">You owe</span>
          <span class="s7h__oweAmt">₱1,860</span>
        </div>
      </GHeroCard>
    </div>

    <GSectionLabel label="Magkano ang ibabayad ngayon?" />

    <div class="s7h__pad">
      <p class="s7h__bigAmt">₱1,000</p>
      <div class="s7h__chipRow">
        <GChip label="Half ₱930" />
        <GChip label="₱1,000" :active="true" />
        <GChip label="Buo ₱1,860" />
      </div>

      <div class="s7h__progress" role="progressbar" aria-valuemin="0" aria-valuemax="1860" aria-valuenow="1000">
        <div class="s7h__progressFill" :style="{ width: '53.76%' }" aria-hidden="true" />
      </div>
      <div class="s7h__legendRow">
        <span class="s7h__legendLeft">Now <strong>₱1,000</strong></span>
        <span class="s7h__legendRight">Still open <strong>₱860</strong> · due Apr 12</span>
      </div>
    </div>

    <div class="s7h__pad s7h__pad--spaced">
      <div class="s7h__match">
        <span class="s7h__matchIcon" aria-hidden="true">
          <span class="ms">verified</span>
        </span>
        <span class="s7h__matchText">Name on QR matches</span>
        <span class="s7h__matchName">BEATRIZ&nbsp;S.</span>
      </div>
    </div>

    <div class="s7h__pad s7h__pad--spaced">
      <GNote tone="info" icon="notifications_active">
        Bea verifies the ₱1,000. Gala reminds you about the other ₱860 on Apr 11,
        not your friends.
      </GNote>
    </div>

    <div class="s7h__footer">
      <GButton variant="dark" class="s7h__cta">Nagbayad na ako ₱1,000 · add proof</GButton>
    </div>
  </main>
</template>

<script setup lang="ts">
import GHeroCard from '@/components/g/GHeroCard.vue'
import GSectionLabel from '@/components/g/GSectionLabel.vue'
import GChip from '@/components/g/GChip.vue'
import GNote from '@/components/g/GNote.vue'
import GButton from '@/components/g/GButton.vue'
</script>

<style scoped lang="scss">
.s7h {
  background: var(--gala-papel);
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  color: var(--gala-tinta);
  padding-bottom: 120px;
}

.s7h__bar {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 16px;
}
.s7h__back {
  all: unset;
  width: 44px; height: 44px;
  display: inline-flex; align-items: center; justify-content: center;
  margin-left: -8px;
  cursor: pointer;
  .ms { font-size: 22px; }
}
.s7h__title {
  margin: 0;
  font-family: var(--gala-font-ui);
  font-weight: 700;
  font-size: 1rem;
}

.s7h__pad { padding: 0 20px; }
.s7h__pad--spaced { margin-top: 12px; }

.s7h__receiverRow {
  display: flex;
  align-items: center;
  gap: 12px;
}
.s7h__avatar {
  width: 48px; height: 48px;
  border-radius: 50%;
  background: var(--gala-araw);
  color: var(--gala-tinta);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-family: var(--gala-font-ui);
  font-weight: 800;
  font-size: 0.9375rem;
}
.s7h__receiverText { flex: 1; min-width: 0; }
.s7h__receiverName {
  margin: 0;
  font-family: var(--gala-font-ui);
  font-weight: 700;
  font-size: 1rem;
  color: var(--gala-tinta);
}
.s7h__receiverSub {
  margin: 2px 0 0;
  font-family: var(--gala-font-money);
  font-size: 0.875rem;
  color: var(--gala-muted);
}

.s7h__hr {
  border: 0;
  border-top: 1px solid #F1EADB;
  margin: 8px 0;
}
.s7h__oweRow {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
}
.s7h__oweLabel {
  font-family: var(--gala-font-ui);
  font-size: 0.9375rem;
  color: var(--gala-muted);
}
.s7h__oweAmt {
  font-family: var(--gala-font-money);
  font-weight: 700;
  font-size: 1.125rem;
  color: var(--gala-tinta);
}

.s7h__bigAmt {
  margin: 8px 0 10px;
  font-family: var(--gala-font-title);
  font-weight: 800;
  font-size: 3rem;
  letter-spacing: -0.03em;
  color: var(--gala-tinta);
  line-height: 1;
}
.s7h__chipRow { display: flex; gap: 10px; margin-bottom: 14px; }

.s7h__progress {
  height: 8px;
  border-radius: 999px;
  background: #ECE2CD;
  overflow: hidden;
}
.s7h__progressFill {
  height: 100%;
  background: var(--gala-tinta);
  border-radius: 999px;
}
.s7h__legendRow {
  display: flex;
  justify-content: space-between;
  margin-top: 6px;
  font-family: var(--gala-font-ui);
  font-size: 0.875rem;
  color: var(--gala-muted);
  strong { color: var(--gala-tinta); font-weight: 700; }
}

.s7h__match {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 14px;
  background: #fff;
  border-radius: 12px;
  border: 1px solid #ECE2CD;
}
.s7h__matchIcon .ms { color: var(--gala-dahon-text); font-size: 20px; }
.s7h__matchText {
  flex: 1;
  font-family: var(--gala-font-ui);
  font-weight: 700;
  font-size: 0.9375rem;
  color: var(--gala-dahon-text);
}
.s7h__matchName {
  font-family: var(--gala-font-money);
  font-weight: 700;
  font-size: 0.875rem;
  color: var(--gala-tinta);
  letter-spacing: 0.04em;
}

.s7h__footer {
  position: fixed;
  left: 0; right: 0; bottom: 0;
  padding: 10px 20px 16px;
  background: var(--gala-papel);
}
.s7h__cta { width: 100%; }
</style>
