<template>
  <!-- Dev-only mirror of design/screens/5n.png. Chat thread on a stop. -->
  <main class="s5n">
    <header class="s5n__bar">
      <button type="button" class="s5n__back" aria-label="Back">
        <span class="ms" aria-hidden="true">arrow_back</span>
      </button>
      <div class="s5n__title">
        <h1 class="s5n__name">Thread · Guyam pier</h1>
        <p class="s5n__meta">Day 2 · 9:00 AM · leave by 8:40</p>
      </div>
      <button type="button" class="s5n__openStop">Open stop</button>
    </header>

    <div class="s5n__scroll">
      <div class="s5n__row">
        <span class="s5n__avatar" style="background: #267A4C" aria-hidden="true">JO</span>
        <div class="s5n__bubble">Anong oras alis papuntang pier?</div>
      </div>
      <div class="s5n__row">
        <span class="s5n__avatar" style="background: #2A6FBF" aria-hidden="true">PI</span>
        <div class="s5n__bubble">8:40 daw, nasa Today 👆</div>
      </div>
      <div class="s5n__row">
        <span class="s5n__avatar" style="background: #2A6FBF" aria-hidden="true">CR</span>
        <div class="s5n__bubble">Dala ba tayo snorkel? or rent na lang</div>
      </div>

      <div class="s5n__row s5n__row--out">
        <div class="s5n__bubble s5n__bubble--out">
          May rental sa pier ₱150. Ako na mag-log 👌
        </div>
      </div>

      <!-- Inline expense card -->
      <div class="s5n__expCard">
        <div class="s5n__expHead">
          <span class="s5n__expName">Snorkel rental ×5</span>
          <span class="s5n__expAmt">₱750</span>
        </div>
        <p class="s5n__expSub">You paid · split 5 who rented</p>
      </div>

      <p class="s5n__waiting">
        <span class="ms s5n__waitingIcon" aria-hidden="true">schedule</span>
        1 message waiting for signal
      </p>
    </div>

    <div class="s5n__composer">
      <div class="s5n__composerInput">Reply in thread…</div>
      <button type="button" class="s5n__composerSend" aria-label="Send">
        <span class="ms" aria-hidden="true">send</span>
      </button>
    </div>
  </main>
</template>

<script setup lang="ts">
</script>

<style scoped lang="scss">
.s5n {
  background: var(--gala-papel);
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  color: var(--gala-tinta);
}

.s5n__bar {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 20px 10px;
  border-bottom: 1px solid #F1EADB;
}
.s5n__back {
  all: unset;
  width: 44px; height: 44px;
  display: inline-flex; align-items: center; justify-content: center;
  margin-left: -8px;
  cursor: pointer;
  .ms { font-size: 22px; }
}
.s5n__title { flex: 1; min-width: 0; }
.s5n__name {
  margin: 0;
  font-family: var(--gala-font-ui);
  font-weight: 700;
  font-size: 1.125rem;
}
.s5n__meta {
  margin: 2px 0 0;
  font-family: var(--gala-font-ui);
  font-weight: 500;
  font-size: 0.8125rem;
  color: var(--gala-muted);
}
.s5n__openStop {
  all: unset;
  padding: 8px 14px;
  min-height: 36px;
  border-radius: 10px;
  border: 1px solid var(--gala-tinta);
  background: #fff;
  font-family: var(--gala-font-ui);
  font-weight: 700;
  font-size: 0.875rem;
  color: var(--gala-tinta);
  cursor: pointer;
}

.s5n__scroll {
  flex: 1;
  padding: 16px 20px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.s5n__row {
  display: flex;
  align-items: flex-end;
  gap: 10px;

  &--out { justify-content: flex-end; }
}
.s5n__avatar {
  flex-shrink: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  color: #fff;
  font-family: var(--gala-font-ui);
  font-weight: 800;
  font-size: 0.6875rem;
}
.s5n__bubble {
  max-width: 85%;
  padding: 12px 16px;
  font-family: var(--gala-font-ui);
  font-size: 0.9375rem;
  line-height: 1.4;
  background: #fff;
  color: var(--gala-tinta);
  border: 1px solid #EAE2D2;
  border-radius: 18px 18px 18px 4px;

  &--out {
    background: var(--gala-tinta);
    color: #fff;
    border: 0;
    border-radius: 18px 18px 4px 18px;
  }
}

.s5n__expCard {
  padding: 12px 16px;
  background: #fff;
  border: 1.5px solid var(--gala-tinta);
  border-radius: 14px;
  margin-top: 4px;
}
.s5n__expHead {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: 12px;
}
.s5n__expName {
  font-family: var(--gala-font-ui);
  font-weight: 700;
  font-size: 1rem;
}
.s5n__expAmt {
  font-family: var(--gala-font-money);
  font-weight: 700;
  font-size: 1rem;
  color: var(--gala-tinta);
  font-variant-numeric: tabular-nums;
}
.s5n__expSub {
  margin: 4px 0 0;
  font-family: var(--gala-font-ui);
  font-weight: 500;
  font-size: 0.8125rem;
  color: var(--gala-muted);
}

.s5n__waiting {
  margin: 4px 0 0;
  text-align: center;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  font-family: var(--gala-font-ui);
  font-size: 0.875rem;
  color: var(--gala-muted);
}
.s5n__waitingIcon { font-size: 16px; }

.s5n__composer {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 20px 12px;
  border-top: 1px solid #F1EADB;
  background: var(--gala-papel);
}
.s5n__composerInput {
  flex: 1;
  min-height: 44px;
  padding: 10px 16px;
  background: #fff;
  border: 1px solid #EAE2D2;
  border-radius: 22px;
  font-family: var(--gala-font-ui);
  font-size: 0.9375rem;
  color: var(--gala-muted);
  display: flex;
  align-items: center;
}
.s5n__composerSend {
  all: unset;
  width: 44px; height: 44px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  cursor: pointer;
  .ms { font-size: 24px; color: var(--gala-tinta); }
}
</style>
