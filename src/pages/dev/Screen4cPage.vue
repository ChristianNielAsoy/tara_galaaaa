<template>
  <!-- Dev-only mirror of design/screens/4c.png. Hardcoded sample.
       Ambagan · member view. Sticker hero with Paid/Target + green progress.
       Schedule list (verified check / verified check / 3rd due in 3 days
       with red Pay CTA). Kontri card with pledge chips (araw active). -->
  <main class="s4c">
    <GTopBar title="My ambagan" />

    <section class="s4c__hero">
      <div class="s4c__hero-head">
        <span class="s4c__eyebrow">Paid · verified</span>
        <span class="s4c__target">of ₱5,000</span>
      </div>
      <div class="s4c__amt">₱3,500</div>
      <div class="s4c__bar">
        <div class="s4c__bar-fill" style="width: 70%" />
      </div>
    </section>

    <h3 class="s4c__section">Schedule</h3>

    <GListCard class="s4c__list">
      <div class="s4c__row">
        <span class="ms s4c__tick s4c__tick--on" aria-hidden="true">check_circle</span>
        <div class="s4c__row-body">
          <div class="s4c__row-title">1st · ₱2,000</div>
          <div class="s4c__row-sub">Feb 15 · verified by Bea</div>
        </div>
        <span class="s4c__done">✓</span>
      </div>
      <div class="s4c__row">
        <span class="ms s4c__tick s4c__tick--on" aria-hidden="true">check_circle</span>
        <div class="s4c__row-body">
          <div class="s4c__row-title">2nd · ₱1,500</div>
          <div class="s4c__row-sub">Mar 1 · verified</div>
        </div>
        <span class="s4c__done">✓</span>
      </div>
      <div class="s4c__row s4c__row--last">
        <span class="s4c__pending" aria-hidden="true" />
        <div class="s4c__row-body">
          <div class="s4c__row-title">3rd · ₱1,500</div>
          <div class="s4c__row-sub">Due Mar 15 · in 3 days</div>
        </div>
        <GButton variant="red" size="sm">Pay</GButton>
      </div>
    </GListCard>

    <h3 class="s4c__section">Kontri · team shirts &amp; cake</h3>

    <div class="s4c__kontri">
      <span class="s4c__kontri-body">Voluntary, pledge what you can. ₱2,400 of ₱3,000 so far.</span>
      <div class="s4c__bar">
        <div class="s4c__bar-fill s4c__bar-fill--gold" style="width: 80%" />
      </div>
      <div class="s4c__chips">
        <button type="button" class="s4c__chip">₱100</button>
        <button type="button" class="s4c__chip s4c__chip--active">₱300</button>
        <button type="button" class="s4c__chip">₱500</button>
        <button type="button" class="s4c__chip">Other</button>
      </div>
    </div>

    <nav class="s4c__tabs" aria-label="Trip tabs">
      <a href="#" class="s4c__tab">
        <span class="ms" aria-hidden="true">luggage</span>
        <span>Trip</span>
      </a>
      <a href="#" class="s4c__tab s4c__tab--active" aria-current="page">
        <span class="ms" aria-hidden="true" style="font-variation-settings: 'FILL' 1">payments</span>
        <span>Pera</span>
      </a>
      <button type="button" class="s4c__plus" aria-label="Quick add">
        <span class="ms" aria-hidden="true">add</span>
      </button>
      <a href="#" class="s4c__tab">
        <span class="ms" aria-hidden="true">forum</span>
        <span>Chat</span>
      </a>
      <a href="#" class="s4c__tab">
        <span class="ms" aria-hidden="true">map</span>
        <span>Mapa</span>
      </a>
    </nav>
  </main>
</template>

<script setup lang="ts">
import GTopBar from '@/components/g/GTopBar.vue'
import GButton from '@/components/g/GButton.vue'
import GListCard from '@/components/g/GListCard.vue'
</script>

<style scoped lang="scss">
.s4c {
  background: var(--gala-papel);
  min-height: 100vh;
  padding-bottom: 96px;
  color: var(--gala-tinta);
  font-family: var(--gala-font-ui);
  position: relative;
}

.s4c__hero {
  margin: 14px 20px 0;
  background: #fff;
  border: 1.5px solid var(--gala-tinta);
  border-radius: 16px;
  box-shadow: 3px 3px 0 var(--gala-araw);
  padding: 14px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.s4c__hero-head {
  display: flex;
  justify-content: space-between;
}
.s4c__eyebrow {
  font-weight: 700;
  font-size: 0.75rem;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--gala-muted);
}
.s4c__target {
  font-weight: 500;
  font-size: 0.75rem;
  color: var(--gala-muted);
}
.s4c__amt {
  font-family: var(--gala-font-title);
  font-weight: 700;
  font-size: 1.875rem;
  font-variant-numeric: tabular-nums;
  letter-spacing: -0.02em;
  color: var(--gala-tinta);
}

.s4c__bar {
  height: 8px;
  border-radius: 99px;
  background: #F1EADB;
  overflow: hidden;
}
.s4c__bar-fill {
  height: 100%;
  background: var(--gala-dahon);
}
.s4c__bar-fill--gold {
  background: var(--gala-araw);
}

.s4c__section {
  margin: 0;
  padding: 16px 20px 8px;
  font-weight: 700;
  font-size: 0.75rem;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--gala-muted);
}

.s4c__list {
  margin: 0 20px;
  padding: 0 12px;
}
.s4c__row {
  display: flex;
  gap: 10px;
  align-items: center;
  padding: 10px 0;
  border-bottom: 1px solid #F1EADB;

  &--last { border-bottom: 0; }
}
.s4c__tick {
  font-size: 22px;
  color: var(--gala-icon-grey);
  flex: none;
}
.s4c__tick--on {
  color: var(--gala-dahon-text);
  font-variation-settings: 'FILL' 1;
}
.s4c__pending {
  width: 22px;
  height: 22px;
  border-radius: 50%;
  background: var(--gala-araw);
  border: 1.5px solid var(--gala-tinta);
  box-sizing: border-box;
  flex: none;
}
.s4c__row-body { flex: 1; min-width: 0; }
.s4c__row-title {
  font-weight: 600;
  font-size: 0.8125rem;
  color: var(--gala-tinta);
}
.s4c__row-sub {
  font-weight: 500;
  font-size: 0.75rem;
  line-height: 1.35;
  color: var(--gala-muted);
}
.s4c__done {
  font-family: var(--gala-font-money);
  font-weight: 600;
  font-size: 0.8125rem;
  color: var(--gala-dahon-text);
  flex: none;
}

.s4c__kontri {
  margin: 0 20px;
  background: #fff;
  border: 1px solid var(--gala-card-border);
  border-radius: 14px;
  padding: 12px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.s4c__kontri-body {
  font-weight: 500;
  font-size: 0.75rem;
  line-height: 1.4;
  color: #4A453D;
}
.s4c__chips {
  display: flex;
  gap: 6px;
}
.s4c__chip {
  all: unset;
  font-weight: 600;
  font-size: 0.75rem;
  padding: 7px 12px;
  border-radius: 99px;
  white-space: nowrap;
  background: #fff;
  border: 1px solid #D8CDB6;
  color: var(--gala-tinta);
  min-height: 32px;
  box-sizing: border-box;
  display: inline-flex;
  align-items: center;
  cursor: pointer;

  &:focus-visible {
    outline: 2px solid var(--gala-dagat);
    outline-offset: 2px;
  }
}
.s4c__chip--active {
  background: var(--gala-araw);
  border: 1.5px solid var(--gala-tinta);
  font-weight: 700;
}

// Trip-tabs bar (same as 4b)
.s4c__tabs {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  height: 74px;
  background: var(--gala-tab-bg);
  border-top: 1px solid var(--gala-card-border);
  display: flex;
  align-items: center;
  justify-content: space-around;
  color: var(--gala-muted);
  font-weight: 600;
  font-size: 0.75rem;
}
.s4c__tab {
  text-decoration: none;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 3px;
  color: inherit;

  .ms { font-size: 22px; color: inherit; }
}
.s4c__tab--active { color: var(--gala-tinta); }

.s4c__plus {
  all: unset;
  width: 50px;
  height: 50px;
  border-radius: 16px;
  background: var(--gala-jeep);
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 4px 10px rgba(200, 64, 47, 0.3);
  cursor: pointer;

  .ms { font-size: 28px; color: inherit; }
}
</style>
