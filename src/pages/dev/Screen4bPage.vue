<template>
  <!-- Dev-only mirror of design/screens/4b.png. Hardcoded sample.
       Ambagan fund · organizer view. Sticker hero with big collected amount +
       two-segment progress (verified green / to-verify araw). "Needs your
       check" list with Verify CTAs. Members list with status pills (fully
       paid check, overdue Gala-reminded jeep text, kontri amount). -->
  <main class="s4b">
    <GTopBar title="Ambagan fund">
      <template #action>
        <button type="button" class="s4b__settings">Settings</button>
      </template>
    </GTopBar>

    <section class="s4b__hero">
      <div class="s4b__hero-head">
        <span class="s4b__hero-eyebrow">Collected · verified</span>
        <span class="s4b__hero-target">target ₱40,000</span>
      </div>
      <div class="s4b__hero-amt">₱24,800</div>
      <div class="s4b__bar">
        <div class="s4b__bar-fill s4b__bar-fill--verified" style="width: 62%" />
        <div class="s4b__bar-fill s4b__bar-fill--pending" style="width: 8%" />
      </div>
      <div class="s4b__legend">
        <span><span class="s4b__sq s4b__sq--green" aria-hidden="true" />verified 24,800</span>
        <span><span class="s4b__sq s4b__sq--gold" aria-hidden="true" />to verify 3,000</span>
      </div>
    </section>

    <h3 class="s4b__section">Needs your check · 2</h3>

    <GListCard class="s4b__list">
      <div class="s4b__row">
        <span class="s4b__avatar s4b__avatar--blue">PI</span>
        <div class="s4b__row-body">
          <div class="s4b__row-title">Pia sent ₱1,500</div>
          <div class="s4b__row-sub">GCash · ref 7741 · proof attached</div>
        </div>
        <GButton variant="dark" size="sm">Verify</GButton>
      </div>
      <div class="s4b__row s4b__row--last">
        <span class="s4b__avatar s4b__avatar--red">KT</span>
        <div class="s4b__row-body">
          <div class="s4b__row-title">Kat sent ₱1,500</div>
          <div class="s4b__row-sub">InstaPay · 2 min ago</div>
        </div>
        <GButton variant="dark" size="sm">Verify</GButton>
      </div>
    </GListCard>

    <h3 class="s4b__section">Members</h3>

    <GListCard class="s4b__list">
      <div class="s4b__row">
        <span class="s4b__avatar s4b__avatar--green">JO</span>
        <div class="s4b__row-body">
          <div class="s4b__row-title">Joanna</div>
          <div class="s4b__row-sub">₱5,000 · fully paid</div>
        </div>
        <span class="ms s4b__paid" aria-hidden="true">check_circle</span>
      </div>
      <div class="s4b__row">
        <span class="s4b__avatar s4b__avatar--blue">CR</span>
        <div class="s4b__row-body">
          <div class="s4b__row-title">Carlo</div>
          <div class="s4b__row-sub">₱2,000 · 2nd due Mar 15 · overdue 3d</div>
        </div>
        <span class="s4b__reminded">Gala reminded</span>
      </div>
      <div class="s4b__row s4b__row--last">
        <span class="s4b__avatar s4b__avatar--green">EN</span>
        <div class="s4b__row-body">
          <div class="s4b__row-title">Enzo · kontri</div>
          <div class="s4b__row-sub">Pledged ₱3,000 · joins Day 3</div>
        </div>
        <span class="s4b__amt">₱1,000</span>
      </div>
    </GListCard>

    <nav class="s4b__tabs" aria-label="Trip tabs">
      <a href="#" class="s4b__tab">
        <span class="ms" aria-hidden="true">luggage</span>
        <span>Trip</span>
      </a>
      <a href="#" class="s4b__tab s4b__tab--active" aria-current="page">
        <span class="ms" aria-hidden="true" style="font-variation-settings: 'FILL' 1">payments</span>
        <span>Pera</span>
      </a>
      <button type="button" class="s4b__plus" aria-label="Quick add">
        <span class="ms" aria-hidden="true">add</span>
      </button>
      <a href="#" class="s4b__tab">
        <span class="ms" aria-hidden="true">forum</span>
        <span>Chat</span>
      </a>
      <a href="#" class="s4b__tab">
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
.s4b {
  background: var(--gala-papel);
  min-height: 100vh;
  padding-bottom: 96px;
  color: var(--gala-tinta);
  font-family: var(--gala-font-ui);
  position: relative;
}

.s4b__settings {
  all: unset;
  font-weight: 700;
  font-size: 0.75rem;
  padding: 8px 12px;
  border-radius: 10px;
  background: #fff;
  border: 1px solid #D8CDB6;
  color: var(--gala-tinta);
  min-height: 44px;
  box-sizing: border-box;
  display: inline-flex;
  align-items: center;
  cursor: pointer;

  &:focus-visible {
    outline: 2px solid var(--gala-dagat);
    outline-offset: 2px;
  }
}

.s4b__hero {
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
.s4b__hero-head {
  display: flex;
  justify-content: space-between;
}
.s4b__hero-eyebrow {
  font-weight: 700;
  font-size: 0.75rem;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--gala-muted);
}
.s4b__hero-target {
  font-weight: 500;
  font-size: 0.75rem;
  color: var(--gala-muted);
}
.s4b__hero-amt {
  font-family: var(--gala-font-title);
  font-weight: 700;
  font-size: 2rem;
  font-variant-numeric: tabular-nums;
  letter-spacing: -0.02em;
  color: var(--gala-tinta);
}

.s4b__bar {
  height: 10px;
  border-radius: 99px;
  background: #F1EADB;
  overflow: hidden;
  display: flex;
}
.s4b__bar-fill--verified { background: var(--gala-dahon); }
.s4b__bar-fill--pending  { background: var(--gala-araw); }

.s4b__legend {
  display: flex;
  gap: 12px;
  font-weight: 500;
  font-size: 0.75rem;
  color: var(--gala-muted);

  span {
    display: inline-flex;
    align-items: center;
    gap: 6px;
  }
}
.s4b__sq {
  width: 10px;
  height: 10px;
  border-radius: 2px;
  flex: none;
}
.s4b__sq--green { background: var(--gala-dahon-text); }
.s4b__sq--gold  { background: var(--gala-araw); }

.s4b__section {
  margin: 0;
  padding: 18px 20px 8px;
  font-weight: 700;
  font-size: 0.75rem;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--gala-muted);
}

.s4b__list {
  margin: 0 20px;
  padding: 0 12px;
}
.s4b__row {
  display: flex;
  gap: 10px;
  align-items: center;
  padding: 11px 0;
  border-bottom: 1px solid #F1EADB;

  &--last { border-bottom: 0; }
}
.s4b__avatar {
  width: 30px;
  height: 30px;
  border-radius: 50%;
  color: #fff;
  font-weight: 700;
  font-size: 0.5625rem;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: none;
}
.s4b__avatar--blue  { background: var(--gala-dagat); }
.s4b__avatar--red   { background: var(--gala-jeep); }
.s4b__avatar--green { background: var(--gala-dahon-badge); }

.s4b__row-body { flex: 1; min-width: 0; }
.s4b__row-title {
  font-weight: 600;
  font-size: 0.8125rem;
  color: var(--gala-tinta);
}
.s4b__row-sub {
  font-weight: 500;
  font-size: 0.75rem;
  line-height: 1.35;
  color: var(--gala-muted);
}
.s4b__paid {
  font-size: 20px;
  color: var(--gala-dahon-text);
  font-variation-settings: 'FILL' 1;
  flex: none;
}
.s4b__reminded {
  font-weight: 700;
  font-size: 0.75rem;
  color: var(--gala-jeep);
  flex: none;
}
.s4b__amt {
  font-family: var(--gala-font-money);
  font-weight: 600;
  font-size: 0.8125rem;
  color: var(--gala-tinta);
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
  flex: none;
}

// Trip-tabs bar
.s4b__tabs {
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
.s4b__tab {
  text-decoration: none;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 3px;
  color: inherit;

  .ms { font-size: 22px; color: inherit; }
}
.s4b__tab--active { color: var(--gala-tinta); }

.s4b__plus {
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
