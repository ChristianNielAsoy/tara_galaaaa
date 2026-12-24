<template>
  <!-- Dev-only mirror of design/screens/6k.png. Pera Gastos list. -->
  <main class="s6k">
    <header class="s6k__bar">
      <h1 class="s6k__title">PERA</h1>
      <div class="s6k__actions">
        <span class="s6k__akinChip">
          <span class="ms" aria-hidden="true">account_balance_wallet</span>
          Akin
        </span>
        <button type="button" class="s6k__iconBtn" aria-label="Search">
          <span class="ms" aria-hidden="true">search</span>
        </button>
      </div>
    </header>

    <div class="s6k__pad s6k__pad--spaced">
      <GSegment
        v-model="segment"
        :options="[
          { value: 'balances', label: 'Balances' },
          { value: 'gastos', label: 'Gastos' },
          { value: 'ambagan', label: 'Ambagan' },
          { value: 'budget', label: 'Budget' }
        ]"
        aria-label="Pera view"
      />
    </div>

    <div class="s6k__pad s6k__pad--spaced">
      <div class="s6k__filterRow">
        <GChip label="All" :active="true" />
        <GChip label="Mine" />
        <GChip label="Food" />
        <GChip label="Transport" />
        <GChip label="Flagged" />
      </div>
    </div>

    <!-- Day 2 -->
    <div class="s6k__pad s6k__dayHead">
      <span class="s6k__dayLabel">Day 2 · Apr 3</span>
      <span class="s6k__dayTotal">₱9,180</span>
    </div>
    <div class="s6k__pad">
      <div class="s6k__card">
        <div class="s6k__row">
          <span class="s6k__rowIcon" aria-hidden="true"><span class="ms">restaurant</span></span>
          <div class="s6k__rowText">
            <p class="s6k__rowName">Lunch sa Kermit</p>
            <p class="s6k__rowSub">Bea · per item · <span class="s6k__flag">1 flagged</span></p>
          </div>
          <span class="s6k__rowAmt">₱2,480</span>
        </div>
        <div class="s6k__row">
          <span class="s6k__rowIcon" aria-hidden="true"><span class="ms">sailing</span></span>
          <div class="s6k__rowText">
            <p class="s6k__rowName">Boat rental ×2</p>
            <p class="s6k__rowSub">Bea · equal</p>
          </div>
          <span class="s6k__rowAmt">₱3,000</span>
        </div>
        <div class="s6k__row s6k__row--last">
          <span class="s6k__rowIcon" aria-hidden="true"><span class="ms">directions_bus</span></span>
          <div class="s6k__rowText">
            <p class="s6k__rowName">Tricycle</p>
            <p class="s6k__rowSub">You · equal 7</p>
          </div>
          <span class="s6k__rowAmt">₱500</span>
        </div>
      </div>
    </div>

    <!-- Day 1 -->
    <div class="s6k__pad s6k__dayHead">
      <span class="s6k__dayLabel">Day 1 · Apr 2</span>
      <span class="s6k__dayTotal">₱14,215</span>
    </div>
    <div class="s6k__pad">
      <div class="s6k__card">
        <div class="s6k__row">
          <span class="s6k__rowIcon" aria-hidden="true"><span class="ms">airport_shuttle</span></span>
          <div class="s6k__rowText">
            <p class="s6k__rowName">Van rental</p>
            <p class="s6k__rowSub">Carlo · riders only</p>
          </div>
          <span class="s6k__rowAmt">₱6,500</span>
        </div>
        <div class="s6k__row s6k__row--last">
          <span class="s6k__rowIcon" aria-hidden="true"><span class="ms">shopping_cart</span></span>
          <div class="s6k__rowText">
            <p class="s6k__rowName">Groceries</p>
            <p class="s6k__rowSub">Pia · <span class="s6k__warn">needs approval</span></p>
          </div>
          <span class="s6k__rowAmt">₱3,215</span>
        </div>
      </div>
    </div>

    <!-- Trash banner -->
    <div class="s6k__pad s6k__pad--spaced">
      <div class="s6k__trash">
        <span class="ms s6k__trashIcon" aria-hidden="true">restore_from_trash</span>
        <p class="s6k__trashBody">
          Recently deleted · 1 · "Buko ×8" by Carlo
          <br><a href="#" class="s6k__trashLink">Restore</a>
        </p>
      </div>
    </div>

    <div class="s6k__footer" aria-hidden="true" />
  </main>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import GSegment from '@/components/g/GSegment.vue'
import GChip from '@/components/g/GChip.vue'

const segment = ref<'balances' | 'gastos' | 'ambagan' | 'budget'>('gastos')
</script>

<style scoped lang="scss">
.s6k {
  background: var(--gala-papel);
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  color: var(--gala-tinta);
}

.s6k__bar {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 16px 20px 0;
}
.s6k__title {
  margin: 0;
  flex: 1;
  font-family: var(--gala-font-title);
  font-weight: 800;
  font-size: 2.25rem;
  letter-spacing: -0.02em;
}
.s6k__actions { display: flex; align-items: center; gap: 6px; }
.s6k__akinChip {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 8px 14px;
  min-height: 40px;
  border-radius: 999px;
  background: #fff;
  border: 1px solid var(--gala-tinta);
  font-family: var(--gala-font-ui);
  font-weight: 700;
  font-size: 0.875rem;
  color: var(--gala-tinta);
  .ms { font-size: 18px; }
}
.s6k__iconBtn {
  all: unset;
  width: 40px; height: 40px;
  display: inline-flex; align-items: center; justify-content: center;
  cursor: pointer;
  .ms { font-size: 22px; color: var(--gala-tinta); }
}

.s6k__pad { padding: 0 20px; }
.s6k__pad--spaced { margin-top: 14px; }

.s6k__filterRow {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
}

.s6k__dayHead {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  margin-top: 18px;
  margin-bottom: 8px;
}
.s6k__dayLabel {
  font-family: var(--gala-font-ui);
  font-weight: 700;
  font-size: 0.75rem;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--gala-muted);
}
.s6k__dayTotal {
  font-family: var(--gala-font-money);
  font-weight: 600;
  font-size: 0.8125rem;
  color: var(--gala-tinta);
  font-variant-numeric: tabular-nums;
}

.s6k__card {
  background: #fff;
  border: 1px solid #EAE2D2;
  border-radius: 14px;
  padding: 0 14px;
}
.s6k__row {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 11px 0;
  border-bottom: 1px solid #F1EADB;

  &--last { border-bottom: 0; }
}
.s6k__rowIcon {
  flex-shrink: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: var(--gala-canvas);
  .ms { font-size: 18px; color: var(--gala-muted); }
}
.s6k__rowText { flex: 1; min-width: 0; }
.s6k__rowName {
  margin: 0;
  font-family: var(--gala-font-ui);
  font-weight: 600;
  font-size: 0.9375rem;
}
.s6k__rowSub {
  margin: 2px 0 0;
  font-family: var(--gala-font-ui);
  font-weight: 500;
  font-size: 0.8125rem;
  color: var(--gala-muted);
}
.s6k__flag { color: var(--gala-jeep); font-weight: 600; }
.s6k__warn { color: var(--gala-warn-text); font-weight: 600; }
.s6k__rowAmt {
  font-family: var(--gala-font-money);
  font-weight: 600;
  font-size: 0.9375rem;
  color: var(--gala-tinta);
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}

.s6k__trash {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  padding: 12px 14px;
  background: #ECE6D8;
  border-radius: 12px;
}
.s6k__trashIcon { font-size: 20px; color: var(--gala-muted); margin-top: 2px; }
.s6k__trashBody {
  margin: 0;
  font-family: var(--gala-font-ui);
  font-size: 0.875rem;
  line-height: 1.4;
  color: var(--gala-tinta);
}
.s6k__trashLink {
  color: var(--gala-dagat);
  font-weight: 700;
  text-decoration: none;
}

.s6k__footer { height: 80px; }
</style>
