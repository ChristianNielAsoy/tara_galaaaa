<template>
  <!-- Dev-only mirror of design/screens/7c.png. Settlement board (organizer). -->
  <main class="s7c">
    <header class="s7c__bar">
      <h1 class="s7c__title">SETTLE</h1>
      <span class="s7c__orgTag">organizer view</span>
    </header>

    <div class="s7c__pad s7c__pad--spaced">
      <GHeroCard>
        <template #label>7 transfers</template>
        <template #meta>5 verified</template>
        <div class="s7c__bar3" aria-hidden="true">
          <span class="s7c__bar3Fill" style="width: 60%" />
          <span class="s7c__bar3Paid" style="width: 20%" />
        </div>
        <div class="s7c__legend">
          <span class="s7c__legendItem">
            <span class="s7c__legendDot s7c__legendDot--verified" />verified
          </span>
          <span class="s7c__legendItem">
            <span class="s7c__legendDot s7c__legendDot--paid" />marked paid
          </span>
          <span class="s7c__legendItem">
            <span class="s7c__legendDot s7c__legendDot--none" />not yet
          </span>
        </div>
      </GHeroCard>
    </div>

    <GSectionLabel label="Transfers" />

    <div class="s7c__pad">
      <div class="s7c__card">
        <div
          v-for="(xfer, i) in transfers"
          :key="i"
          class="s7c__row"
          :class="{ 's7c__row--last': i === transfers.length - 1 }"
        >
          <span class="s7c__rowStatus" :style="{ background: xfer.statusBg }" aria-hidden="true" />
          <div class="s7c__rowText">
            <p class="s7c__rowName">{{ xfer.from }} <span class="s7c__arrow">→</span> {{ xfer.to }}</p>
            <p class="s7c__rowSub">{{ xfer.sub }}</p>
          </div>
          <span class="s7c__rowAmt">{{ xfer.amount }}<span v-if="xfer.ea" class="s7c__ea"> ea</span></span>
        </div>
      </div>
    </div>

    <div class="s7c__pad s7c__pad--spaced">
      <GNote tone="info" icon="lock">
        Lock balances once all 7 are verified, or lock now and carry 2 into the barkada balance.
      </GNote>
    </div>

    <div class="s7c__footer" aria-hidden="true" />
  </main>
</template>

<script setup lang="ts">
import GHeroCard from '@/components/g/GHeroCard.vue'
import GSectionLabel from '@/components/g/GSectionLabel.vue'
import GNote from '@/components/g/GNote.vue'

const transfers = [
  { from: 'CR', to: 'BS',  sub: 'not yet · reminded Fri',      amount: '₱1,860', statusBg: '#D8CDB6' },
  { from: 'EN', to: 'PI',  sub: 'marked paid · Pia to verify', amount: '₱940',   statusBg: '#F2B21B' },
  { from: 'MG', to: 'BS',  sub: 'verified',                     amount: '₱1,240', statusBg: '#2E8B57' },
  { from: 'KT', to: 'JO',  sub: 'verified',                     amount: '₱420',   statusBg: '#267A4C' },
  { from: 'Fund', to: 'All', sub: 'leftover refund · auto',    amount: '₱300',   statusBg: '#2A6FBF', ea: true }
]
</script>

<style scoped lang="scss">
.s7c {
  background: var(--gala-papel);
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  color: var(--gala-tinta);
}

.s7c__bar {
  display: flex;
  align-items: baseline;
  gap: 10px;
  padding: 16px 20px 0;
}
.s7c__title {
  margin: 0;
  flex: 1;
  font-family: var(--gala-font-title);
  font-weight: 800;
  font-size: 2.25rem;
  letter-spacing: -0.02em;
}
.s7c__orgTag {
  font-family: var(--gala-font-ui);
  font-weight: 500;
  font-size: 0.8125rem;
  color: var(--gala-muted);
}

.s7c__pad { padding: 0 20px; }
.s7c__pad--spaced { margin-top: 14px; }

.s7c__bar3 {
  width: 100%;
  height: 10px;
  border-radius: 999px;
  background: #ECE6D8;
  display: flex;
  overflow: hidden;
}
.s7c__bar3Fill { height: 100%; background: var(--gala-dahon); }
.s7c__bar3Paid { height: 100%; background: var(--gala-araw); }

.s7c__legend {
  display: flex;
  gap: 14px;
  font-family: var(--gala-font-ui);
  font-weight: 500;
  font-size: 0.8125rem;
  color: var(--gala-tinta);
}
.s7c__legendItem { display: inline-flex; align-items: center; gap: 6px; }
.s7c__legendDot {
  display: inline-block;
  width: 10px; height: 10px;
  border-radius: 2px;
}
.s7c__legendDot--verified { background: var(--gala-dahon); }
.s7c__legendDot--paid     { background: var(--gala-araw); }
.s7c__legendDot--none     { background: #D8CDB6; }

.s7c__card {
  background: #fff;
  border: 1px solid #EAE2D2;
  border-radius: 14px;
  padding: 0 0 0 14px;
}
.s7c__row {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 14px 12px 0;
  border-bottom: 1px solid #F1EADB;
  position: relative;

  &--last { border-bottom: 0; }
}
.s7c__rowStatus {
  position: absolute;
  left: -14px;
  top: 10px;
  bottom: 10px;
  width: 4px;
  border-radius: 2px;
}
.s7c__rowText { flex: 1; min-width: 0; padding-left: 4px; }
.s7c__rowName {
  margin: 0;
  font-family: var(--gala-font-ui);
  font-weight: 700;
  font-size: 1rem;
}
.s7c__arrow { color: var(--gala-muted); font-weight: 500; margin: 0 2px; }
.s7c__rowSub {
  margin: 2px 0 0;
  font-family: var(--gala-font-ui);
  font-weight: 500;
  font-size: 0.8125rem;
  color: var(--gala-muted);
}
.s7c__rowAmt {
  font-family: var(--gala-font-money);
  font-weight: 700;
  font-size: 0.9375rem;
  color: var(--gala-tinta);
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}
.s7c__ea {
  font-weight: 500;
  color: var(--gala-muted);
  margin-left: 2px;
}

.s7c__footer { height: 80px; }
</style>
