<template>
  <!-- Dev-only mirror of design/screens/6r.png. Sync conflict — pick a version. -->
  <main class="s6r">
    <header class="s6r__bar">
      <button type="button" class="s6r__back" aria-label="Back">
        <span class="ms" aria-hidden="true">arrow_back</span>
      </button>
      <h1 class="s6r__title">Which one is right?</h1>
    </header>

    <p class="s6r__sub">Gas, Day 1 was edited by 2 people while offline.</p>

    <div class="s6r__pad s6r__pad--spaced">
      <div class="s6r__pair">
        <!-- Bea card (not selected) -->
        <article class="s6r__card">
          <header class="s6r__cardHead">
            <span class="s6r__avatar" style="background: #F2B21B; color: #22201C;" aria-hidden="true">BS</span>
            <span class="s6r__cardName">Bea</span>
          </header>
          <p class="s6r__cardTime">1:42 PM</p>
          <p class="s6r__cardAmt">₱1,200</p>
          <p class="s6r__cardSplit">Equal · 8</p>
          <p class="s6r__cardReceipt s6r__cardReceipt--none">No receipt</p>
        </article>

        <!-- Carlo card (selected — ink border + araw shadow) -->
        <article class="s6r__card s6r__card--selected" aria-pressed="true">
          <header class="s6r__cardHead">
            <span class="s6r__avatar" style="background: #2A6FBF; color: #fff;" aria-hidden="true">CR</span>
            <span class="s6r__cardName">Carlo</span>
          </header>
          <p class="s6r__cardTime">1:47 PM</p>
          <p class="s6r__cardAmt">₱1,250</p>
          <p class="s6r__cardSplitChip">Riders · 7</p>
          <p class="s6r__cardReceipt">
            Receipt <span class="ms s6r__receiptIcon" aria-hidden="true">check</span>
          </p>
        </article>
      </div>
    </div>

    <div class="s6r__pad s6r__pad--spaced">
      <GNote tone="warning" icon="compare_arrows">
        Different: <strong>amount</strong> and <strong>who splits</strong>. Carlo's has a receipt attached.
      </GNote>
    </div>

    <div class="s6r__footer">
      <GButton variant="outline" class="s6r__footBtn">Keep Bea's</GButton>
      <GButton variant="dark" class="s6r__footBtn">Keep Carlo's</GButton>
    </div>
  </main>
</template>

<script setup lang="ts">
import GNote from '@/components/g/GNote.vue'
import GButton from '@/components/g/GButton.vue'
</script>

<style scoped lang="scss">
.s6r {
  background: var(--gala-papel);
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  color: var(--gala-tinta);
  padding-bottom: 120px;
}

.s6r__bar {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 16px;
}
.s6r__back {
  all: unset;
  width: 44px; height: 44px;
  display: inline-flex; align-items: center; justify-content: center;
  margin-left: -8px;
  cursor: pointer;
  .ms { font-size: 22px; }
}
.s6r__title {
  margin: 0;
  font-family: var(--gala-font-ui);
  font-weight: 700;
  font-size: 1rem;
}

.s6r__sub {
  margin: 4px 20px 0;
  font-family: var(--gala-font-ui);
  font-weight: 500;
  font-size: 0.9375rem;
  color: var(--gala-muted);
}

.s6r__pad { padding: 0 20px; }
.s6r__pad--spaced { margin-top: 18px; }

.s6r__pair {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
}

.s6r__card {
  background: #fff;
  border: 1px solid #EAE2D2;
  border-radius: 16px;
  padding: 14px;
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-height: 190px;

  &--selected {
    border: 1.5px solid var(--gala-tinta);
    box-shadow: 3px 3px 0 var(--gala-araw);
  }
}

.s6r__cardHead {
  display: flex;
  align-items: center;
  gap: 8px;
}
.s6r__avatar {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  border-radius: 50%;
  font-family: var(--gala-font-ui);
  font-weight: 800;
  font-size: 0.625rem;
}
.s6r__cardName {
  font-family: var(--gala-font-ui);
  font-weight: 700;
  font-size: 1.0625rem;
}
.s6r__cardTime {
  margin: 4px 0 2px;
  font-family: var(--gala-font-ui);
  font-weight: 500;
  font-size: 0.9375rem;
  color: var(--gala-muted);
}
.s6r__cardAmt {
  margin: 4px 0 4px;
  font-family: var(--gala-font-title);
  font-weight: 800;
  font-size: 1.5rem;
  letter-spacing: -0.02em;
  color: var(--gala-tinta);
}
.s6r__cardSplit {
  margin: 0;
  font-family: var(--gala-font-ui);
  font-weight: 600;
  font-size: 0.9375rem;
  color: var(--gala-tinta);
}
.s6r__cardSplitChip {
  margin: 0;
  display: inline-block;
  padding: 3px 10px;
  border-radius: 6px;
  background: #FDF0CC;
  font-family: var(--gala-font-ui);
  font-weight: 600;
  font-size: 0.875rem;
  color: var(--gala-tinta);
  align-self: flex-start;
}
.s6r__cardReceipt {
  margin: 8px 0 0;
  font-family: var(--gala-font-ui);
  font-weight: 600;
  font-size: 0.9375rem;
  color: var(--gala-dahon-text);
  display: inline-flex;
  align-items: center;
  gap: 4px;

  &--none {
    color: var(--gala-muted);
    font-weight: 500;
  }
}
.s6r__receiptIcon { font-size: 18px; }

.s6r__footer {
  position: fixed;
  left: 0; right: 0; bottom: 0;
  padding: 10px 20px 20px;
  background: var(--gala-papel);
  display: flex;
  gap: 10px;
}
.s6r__footBtn { flex: 1; }
</style>
