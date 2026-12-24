<template>
  <!-- Dev-only mirror of design/screens/6n.png. Payee view — verify payment. -->
  <main class="s6n">
    <header class="s6n__bar">
      <button type="button" class="s6n__back" aria-label="Back">
        <span class="ms" aria-hidden="true">arrow_back</span>
      </button>
      <h1 class="s6n__title">Verify payment</h1>
    </header>

    <div class="s6n__pad s6n__pad--spaced">
      <GHeroCard>
        <div class="s6n__sender">
          <span class="s6n__avatar" aria-hidden="true">MG</span>
          <div class="s6n__senderText">
            <p class="s6n__senderName">Migs sent you</p>
            <p class="s6n__senderMeta">Siargao '27 · 7:12 PM</p>
          </div>
        </div>
        <p class="s6n__amt">₱1,240</p>
        <div class="s6n__methodRow">
          <span class="s6n__method">via GCash</span>
          <span class="s6n__ref">ref 7741 0923</span>
        </div>
      </GHeroCard>
    </div>

    <GSectionLabel label="Proof" />

    <div class="s6n__pad">
      <div class="s6n__proof">
        <div class="s6n__thumb" aria-hidden="true">
          <span class="s6n__thumbLabel">GCash<br>receipt</span>
        </div>
        <div class="s6n__proofText">
          <p class="s6n__proofName">Screenshot uploaded by Migs</p>
          <p class="s6n__proofMatch">
            Amount on screenshot matches
            <span class="ms s6n__matchIcon" aria-hidden="true">check</span>
          </p>
        </div>
      </div>
    </div>

    <div class="s6n__pad s6n__pad--spaced">
      <GNote tone="info" icon="lightbulb">
        Check your GCash history for <strong>ref 7741 0923</strong> before confirming.
      </GNote>
    </div>

    <div class="s6n__footer">
      <GButton variant="outline" class="s6n__footBtnSmall">Not yet</GButton>
      <button type="button" class="s6n__accept">
        Natanggap ko
        <span class="ms" aria-hidden="true">check</span>
      </button>
    </div>
  </main>
</template>

<script setup lang="ts">
import GHeroCard from '@/components/g/GHeroCard.vue'
import GSectionLabel from '@/components/g/GSectionLabel.vue'
import GNote from '@/components/g/GNote.vue'
import GButton from '@/components/g/GButton.vue'
</script>

<style scoped lang="scss">
.s6n {
  background: var(--gala-papel);
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  color: var(--gala-tinta);
  padding-bottom: 120px;
}

.s6n__bar {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 16px;
}
.s6n__back {
  all: unset;
  width: 44px; height: 44px;
  display: inline-flex; align-items: center; justify-content: center;
  margin-left: -8px;
  cursor: pointer;
  .ms { font-size: 22px; }
}
.s6n__title {
  margin: 0;
  font-family: var(--gala-font-ui);
  font-weight: 700;
  font-size: 1rem;
}

.s6n__pad { padding: 0 20px; }
.s6n__pad--spaced { margin-top: 12px; }

.s6n__sender {
  display: flex;
  align-items: center;
  gap: 12px;
}
.s6n__avatar {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 48px;
  height: 48px;
  border-radius: 50%;
  background: var(--gala-tinta);
  color: #fff;
  font-family: var(--gala-font-ui);
  font-weight: 800;
  font-size: 0.9375rem;
}
.s6n__senderText { flex: 1; min-width: 0; }
.s6n__senderName {
  margin: 0;
  font-family: var(--gala-font-ui);
  font-weight: 700;
  font-size: 1.0625rem;
}
.s6n__senderMeta {
  margin: 2px 0 0;
  font-family: var(--gala-font-ui);
  font-weight: 500;
  font-size: 0.9375rem;
  color: var(--gala-muted);
}

.s6n__amt {
  margin: 10px 0 2px;
  font-family: var(--gala-font-title);
  font-weight: 800;
  font-size: 3.25rem;
  letter-spacing: -0.03em;
  color: var(--gala-dahon-text);
  line-height: 1;
}

.s6n__methodRow {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  margin-top: 8px;
}
.s6n__method {
  font-family: var(--gala-font-ui);
  font-weight: 500;
  font-size: 0.9375rem;
  color: var(--gala-muted);
}
.s6n__ref {
  font-family: var(--gala-font-money);
  font-weight: 500;
  font-size: 0.875rem;
  color: var(--gala-muted);
  font-variant-numeric: tabular-nums;
}

.s6n__proof {
  display: flex;
  gap: 12px;
  padding: 12px;
  background: #fff;
  border: 1px solid #EAE2D2;
  border-radius: 14px;
}
.s6n__thumb {
  flex-shrink: 0;
  width: 108px;
  height: 108px;
  border-radius: 10px;
  background:
    repeating-linear-gradient(135deg, #D8CDB6 0 6px, #ECE6D8 6px 12px);
  display: inline-flex;
  align-items: center;
  justify-content: center;
}
.s6n__thumbLabel {
  font-family: var(--gala-font-money);
  font-size: 0.75rem;
  text-align: center;
  color: var(--gala-muted);
  line-height: 1.2;
}
.s6n__proofText {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 4px;
}
.s6n__proofName {
  margin: 0;
  font-family: var(--gala-font-ui);
  font-weight: 600;
  font-size: 0.9375rem;
}
.s6n__proofMatch {
  margin: 0;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-family: var(--gala-font-ui);
  font-weight: 600;
  font-size: 0.9375rem;
  color: var(--gala-dahon-text);
}
.s6n__matchIcon { font-size: 18px; }

.s6n__footer {
  position: fixed;
  left: 0; right: 0; bottom: 0;
  padding: 10px 20px 20px;
  background: var(--gala-papel);
  display: flex;
  gap: 10px;
}
.s6n__footBtnSmall { min-width: 100px; }
.s6n__accept {
  all: unset;
  box-sizing: border-box;
  flex: 1;
  min-height: 56px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  border-radius: 14px;
  background: var(--gala-dahon);
  color: #fff;
  font-family: var(--gala-font-ui);
  font-weight: 700;
  font-size: 1rem;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;

  &:focus-visible { outline: 2px solid var(--gala-dagat); outline-offset: 2px; }
  .ms { font-size: 20px; }
}
</style>
