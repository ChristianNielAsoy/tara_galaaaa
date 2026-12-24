<template>
  <!-- Dev-only mirror of design/screens/8g.png. Pay screen after a change. -->
  <main class="s8g">
    <header class="s8g__bar">
      <button type="button" class="s8g__back" aria-label="Back">
        <span class="ms" aria-hidden="true">arrow_back</span>
      </button>
      <h1 class="s8g__title">Bayad kay Bea</h1>
    </header>

    <div class="s8g__pad s8g__pad--spaced">
      <div class="s8g__warn" role="alert">
        <span class="ms s8g__warnIcon" aria-hidden="true">warning</span>
        <p class="s8g__warnBody">
          Bea updated her GCash number on Dec 15. Check with her before you pay.
        </p>
        <div class="s8g__warnActions">
          <GButton variant="outline" icon-left="forum" class="s8g__warnBtn">Ask Bea in chat</GButton>
          <GButton variant="dark" class="s8g__warnBtn">Yes, it's her</GButton>
        </div>
      </div>
    </div>

    <div class="s8g__pad s8g__pad--spaced">
      <GHeroCard>
        <div class="s8g__receiverRow">
          <span class="s8g__avatar" aria-hidden="true">BS</span>
          <div class="s8g__receiverText">
            <p class="s8g__receiverName">Bea Santos</p>
            <p class="s8g__receiverSub">GCash · 0917 ••• 0192</p>
          </div>
        </div>
        <p class="s8g__bigAmt">₱1,860</p>
        <div class="s8g__lockRow">
          <button type="button" class="s8g__lockBtn" disabled>
            <span class="ms" aria-hidden="true">lock</span>
            Copy number
          </button>
          <button type="button" class="s8g__lockBtn" disabled>
            <span class="ms" aria-hidden="true">lock</span>
            Copy amount
          </button>
        </div>
      </GHeroCard>
    </div>

    <div class="s8g__pad s8g__pad--spaced">
      <div class="s8g__match">
        <span class="s8g__matchIcon" aria-hidden="true">
          <span class="ms">verified</span>
        </span>
        <span class="s8g__matchText">Name on QR matches</span>
        <span class="s8g__matchName">BEATRIZ&nbsp;S.</span>
      </div>
    </div>

    <div class="s8g__pad s8g__pad--spaced">
      <GNote tone="info" icon="shield">
        The number and amount unlock once you confirm. This only appears for 7
        days after a change.
      </GNote>
    </div>
  </main>
</template>

<script setup lang="ts">
import GHeroCard from '@/components/g/GHeroCard.vue'
import GNote from '@/components/g/GNote.vue'
import GButton from '@/components/g/GButton.vue'
</script>

<style scoped lang="scss">
.s8g {
  background: var(--gala-papel);
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  color: var(--gala-tinta);
  padding-bottom: 60px;
}

.s8g__bar {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 16px;
}
.s8g__back {
  all: unset;
  width: 44px; height: 44px;
  display: inline-flex; align-items: center; justify-content: center;
  margin-left: -8px;
  cursor: pointer;
  .ms { font-size: 22px; }
}
.s8g__title {
  margin: 0;
  font-family: var(--gala-font-ui);
  font-weight: 700;
  font-size: 1rem;
}

.s8g__pad { padding: 0 20px; }
.s8g__pad--spaced { margin-top: 12px; }

.s8g__warn {
  background: #FDF0CC;
  border: 1.5px solid #E0B74A;
  border-radius: 14px;
  padding: 14px;
  display: grid;
  grid-template-columns: auto 1fr;
  gap: 10px 12px;
}
.s8g__warnIcon {
  font-size: 22px;
  color: var(--gala-warn-text);
  margin-top: 2px;
  grid-row: 1;
}
.s8g__warnBody {
  margin: 0;
  grid-column: 2;
  grid-row: 1;
  font-family: var(--gala-font-ui);
  font-size: 0.9375rem;
  line-height: 1.4;
  color: var(--gala-tinta);
}
.s8g__warnActions {
  grid-column: 1 / -1;
  display: flex;
  gap: 10px;
}
.s8g__warnBtn { flex: 1; }

.s8g__receiverRow {
  display: flex;
  align-items: center;
  gap: 12px;
}
.s8g__avatar {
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
.s8g__receiverText { flex: 1; min-width: 0; }
.s8g__receiverName {
  margin: 0;
  font-family: var(--gala-font-ui);
  font-weight: 700;
  font-size: 1rem;
  color: var(--gala-tinta);
}
.s8g__receiverSub {
  margin: 2px 0 0;
  font-family: var(--gala-font-money);
  font-size: 0.875rem;
  color: var(--gala-muted);
}

.s8g__bigAmt {
  margin: 10px 0 0;
  font-family: var(--gala-font-title);
  font-weight: 800;
  font-size: 3rem;
  letter-spacing: -0.03em;
  color: var(--gala-tinta);
  line-height: 1;
}

.s8g__lockRow {
  display: flex;
  gap: 10px;
  margin-top: 10px;
}
.s8g__lockBtn {
  all: unset;
  box-sizing: border-box;
  flex: 1;
  min-height: 44px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 0 14px;
  border-radius: 12px;
  background: #ECE2CD;
  color: var(--gala-muted);
  font-family: var(--gala-font-ui);
  font-weight: 700;
  font-size: 0.8125rem;
  cursor: not-allowed;
  opacity: 0.85;

  .ms { font-size: 16px; }
}

.s8g__match {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 14px;
  background: #fff;
  border-radius: 12px;
  border: 1px solid #ECE2CD;
}
.s8g__matchIcon .ms { color: var(--gala-dahon-text); font-size: 20px; }
.s8g__matchText {
  flex: 1;
  font-family: var(--gala-font-ui);
  font-weight: 700;
  font-size: 0.9375rem;
  color: var(--gala-dahon-text);
}
.s8g__matchName {
  font-family: var(--gala-font-money);
  font-weight: 700;
  font-size: 0.875rem;
  color: var(--gala-tinta);
  letter-spacing: 0.04em;
}
</style>
