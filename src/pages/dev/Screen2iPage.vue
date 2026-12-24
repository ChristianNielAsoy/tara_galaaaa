<template>
  <!-- Dev-only mirror of design/screens/2i.png. Hardcoded sample.
       Destination poll · open-by-default. Each row is a bar-chart card:
       a tinted fill behind the row width-% = vote-% (araw warm for picked,
       F1EADB for others). Dashed "Propose a place" row at the bottom.
       Trip-tabs footer. -->
  <main class="s2i">
    <GTopBar title="Where tayo next?">
      <template #action>
        <span class="s2i__count">6/9 voted</span>
      </template>
    </GTopBar>

    <p class="s2i__meta">Pick up to 2 · closes Sun · anyone can add</p>

    <div class="s2i__list">
      <div class="s2i__row s2i__row--picked">
        <div class="s2i__fill s2i__fill--warm" style="width: 62%" aria-hidden="true" />
        <div class="s2i__content">
          <div>
            <div class="s2i__title">La Union</div>
            <span class="s2i__sub">≈ ₱5,200/head · 5h bus · by Pia</span>
          </div>
          <div class="s2i__right">
            <span class="s2i__votes">5</span>
            <span class="ms s2i__check s2i__check--on" aria-hidden="true">check_circle</span>
          </div>
        </div>
      </div>

      <div class="s2i__row">
        <div class="s2i__fill" style="width: 38%" aria-hidden="true" />
        <div class="s2i__content">
          <div>
            <div class="s2i__title">Batanes</div>
            <span class="s2i__sub">≈ ₱22,000/head · 1.5h flight · by Carlo</span>
          </div>
          <div class="s2i__right">
            <span class="s2i__votes">3</span>
            <span class="ms s2i__check" aria-hidden="true">radio_button_unchecked</span>
          </div>
        </div>
      </div>

      <div class="s2i__row">
        <div class="s2i__fill" style="width: 25%" aria-hidden="true" />
        <div class="s2i__content">
          <div>
            <div class="s2i__title">Coron</div>
            <span class="s2i__sub">≈ ₱14,500/head · 1h flight · by You</span>
          </div>
          <div class="s2i__right">
            <span class="s2i__votes">2</span>
            <span class="ms s2i__check" aria-hidden="true">radio_button_unchecked</span>
          </div>
        </div>
      </div>

      <div class="s2i__row">
        <div class="s2i__fill" style="width: 12%" aria-hidden="true" />
        <div class="s2i__content">
          <div>
            <div class="s2i__title">Baguio (again)</div>
            <span class="s2i__sub">≈ ₱4,800/head · 5h van · by Bea</span>
          </div>
          <div class="s2i__right">
            <span class="s2i__votes">1</span>
            <span class="ms s2i__check" aria-hidden="true">radio_button_unchecked</span>
          </div>
        </div>
      </div>

      <button type="button" class="s2i__propose">
        <span class="ms" aria-hidden="true">add</span>
        <span>Propose a place or paste a link</span>
      </button>
    </div>

    <nav class="s2i__tabs" aria-label="Trip tabs">
      <a href="#" class="s2i__tab s2i__tab--active" aria-current="page">
        <span class="ms" aria-hidden="true" style="font-variation-settings: 'FILL' 1">luggage</span>
        <span>Trip</span>
      </a>
      <a href="#" class="s2i__tab">
        <span class="ms" aria-hidden="true">payments</span>
        <span>Pera</span>
      </a>
      <button type="button" class="s2i__plus" aria-label="Quick add">
        <span class="ms" aria-hidden="true">add</span>
      </button>
      <a href="#" class="s2i__tab">
        <span class="ms" aria-hidden="true">forum</span>
        <span>Chat</span>
      </a>
      <a href="#" class="s2i__tab">
        <span class="ms" aria-hidden="true">map</span>
        <span>Mapa</span>
      </a>
    </nav>
  </main>
</template>

<script setup lang="ts">
import GTopBar from '@/components/g/GTopBar.vue'
</script>

<style scoped lang="scss">
.s2i {
  background: var(--gala-papel);
  min-height: 100vh;
  padding-bottom: 96px;
  color: var(--gala-tinta);
  font-family: var(--gala-font-ui);
  position: relative;
}

.s2i__count {
  font-weight: 700;
  font-size: 0.75rem;
  color: var(--gala-muted);
  min-height: 44px;
  display: inline-flex;
  align-items: center;
  padding: 0 4px;
}

.s2i__meta {
  margin: 0;
  padding: 4px 20px 0;
  font-weight: 500;
  font-size: 0.75rem;
  line-height: 1.4;
  color: var(--gala-muted);
}

.s2i__list {
  margin: 14px 20px 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.s2i__row {
  position: relative;
  background: #fff;
  border: 1px solid var(--gala-card-border);
  border-radius: 14px;
  padding: 12px;
  overflow: hidden;
}
.s2i__row--picked {
  border: 1.5px solid var(--gala-tinta);
}

.s2i__fill {
  position: absolute;
  left: 0;
  top: 0;
  bottom: 0;
  background: #F1EADB;
}
.s2i__fill--warm {
  background: #FDF0CC;
}

.s2i__content {
  position: relative;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
}
.s2i__title {
  font-weight: 700;
  font-size: 0.9375rem;
  color: var(--gala-tinta);
}
.s2i__sub {
  font-weight: 500;
  font-size: 0.75rem;
  line-height: 1.4;
  color: var(--gala-muted);
}
.s2i__right {
  display: flex;
  align-items: center;
  gap: 8px;
  flex: none;
}
.s2i__votes {
  font-family: var(--gala-font-money);
  font-weight: 600;
  font-size: 0.8125rem;
  color: var(--gala-tinta);
  font-variant-numeric: tabular-nums;
}
.s2i__check {
  font-size: 22px;
  color: var(--gala-icon-grey);
}
.s2i__check--on {
  color: var(--gala-tinta);
  font-variation-settings: 'FILL' 1;
}

.s2i__propose {
  all: unset;
  border: 1.5px dashed #D8CDB6;
  border-radius: 14px;
  padding: 12px;
  display: flex;
  gap: 8px;
  align-items: center;
  font-weight: 700;
  font-size: 0.8125rem;
  color: var(--gala-muted);
  min-height: 44px;
  cursor: pointer;

  .ms { font-size: 20px; color: inherit; }
  &:focus-visible {
    outline: 2px solid var(--gala-dagat);
    outline-offset: 2px;
  }
}

// Trip-tabs bar (visual mirror; real app uses TripTabs.vue).
.s2i__tabs {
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
.s2i__tab {
  text-decoration: none;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 3px;
  color: inherit;

  .ms { font-size: 22px; color: inherit; }
}
.s2i__tab--active { color: var(--gala-tinta); }

.s2i__plus {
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

  &:focus-visible {
    outline: 2px solid var(--gala-dagat);
    outline-offset: 2px;
  }
}
</style>
