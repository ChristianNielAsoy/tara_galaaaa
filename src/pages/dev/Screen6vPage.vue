<template>
  <!-- Dev-only mirror of design/screens/6v.png. Rounding rule. -->
  <main class="s6v">
    <header class="s6v__bar">
      <button type="button" class="s6v__back" aria-label="Back">
        <span class="ms" aria-hidden="true">arrow_back</span>
      </button>
      <h1 class="s6v__title">Rounding</h1>
    </header>

    <div class="s6v__pad s6v__pad--spaced">
      <GHeroCard>
        <div class="s6v__billRow">
          <span class="s6v__billName">Hapunan sa Kermit</span>
          <span class="s6v__billAmt">₱1,483.00</span>
        </div>
        <p class="s6v__billSub">8 people · ₱185.375 each before rounding</p>
      </GHeroCard>
    </div>

    <GSectionLabel label="Round every share to" />

    <div class="s6v__pad">
      <GSegment
        v-model="rule"
        :options="[
          { value: 'exact', label: 'Exact' },
          { value: 'peso', label: 'Nearest ₱1' },
          { value: 'five', label: 'Nearest ₱5' }
        ]"
        aria-label="Rounding rule"
      />
    </div>

    <div class="s6v__pad s6v__pad--spaced">
      <div class="s6v__maths">
        <div class="s6v__mLine">
          <span class="s6v__mLabel">8 × ₱185.00</span>
          <span class="s6v__mAmt">₱1,480.00</span>
        </div>
        <div class="s6v__mLine">
          <span class="s6v__mLabel">Bill</span>
          <span class="s6v__mAmt">₱1,483.00</span>
        </div>
        <hr class="s6v__divider" aria-hidden="true" />
        <div class="s6v__mLine">
          <span class="s6v__mLabel s6v__short">Short</span>
          <span class="s6v__mAmt s6v__short">₱3.00</span>
        </div>
      </div>
    </div>

    <GSectionLabel label="Sino sasalo ng ₱3?" />

    <div class="s6v__pad">
      <div class="s6v__card">
        <label class="s6v__radio">
          <input type="radio" v-model="sasalo" value="payer" />
          <span class="s6v__radioDot" aria-hidden="true" />
          <span class="s6v__radioText">
            <span class="s6v__radioTitle">Whoever paid</span>
            <span class="s6v__radioSub">Bea absorbs the ₱3</span>
          </span>
        </label>
        <label class="s6v__radio">
          <input type="radio" v-model="sasalo" value="rotate" />
          <span class="s6v__radioDot" aria-hidden="true" />
          <span class="s6v__radioText">
            <span class="s6v__radioTitle">Take turns</span>
            <span class="s6v__radioSub">Rotates each expense</span>
          </span>
        </label>
        <label class="s6v__radio s6v__radio--last">
          <input type="radio" v-model="sasalo" value="sukli" />
          <span class="s6v__radioDot" aria-hidden="true" />
          <span class="s6v__radioText">
            <span class="s6v__radioTitle">Sukli pot</span>
            <span class="s6v__radioSub">Saved for the next bill</span>
          </span>
        </label>
      </div>
    </div>

    <div class="s6v__footer">
      <GButton variant="dark" class="s6v__cta">Save rule for this trip</GButton>
    </div>
  </main>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import GHeroCard from '@/components/g/GHeroCard.vue'
import GSectionLabel from '@/components/g/GSectionLabel.vue'
import GSegment from '@/components/g/GSegment.vue'
import GButton from '@/components/g/GButton.vue'

const rule = ref<'exact' | 'peso' | 'five'>('five')
const sasalo = ref<'payer' | 'rotate' | 'sukli'>('payer')
</script>

<style scoped lang="scss">
.s6v {
  background: var(--gala-papel);
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  color: var(--gala-tinta);
  padding-bottom: 120px;
}

.s6v__bar {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 16px;
}
.s6v__back {
  all: unset;
  width: 44px; height: 44px;
  display: inline-flex; align-items: center; justify-content: center;
  margin-left: -8px;
  cursor: pointer;
  .ms { font-size: 22px; }
}
.s6v__title {
  margin: 0;
  font-family: var(--gala-font-ui);
  font-weight: 700;
  font-size: 1.125rem;
}

.s6v__pad { padding: 0 20px; }
.s6v__pad--spaced { margin-top: 12px; }

.s6v__billRow {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: 12px;
}
.s6v__billName {
  font-family: var(--gala-font-ui);
  font-weight: 700;
  font-size: 1rem;
}
.s6v__billAmt {
  font-family: var(--gala-font-money);
  font-weight: 700;
  font-size: 1rem;
  color: var(--gala-tinta);
  font-variant-numeric: tabular-nums;
}
.s6v__billSub {
  margin: 4px 0 0;
  font-family: var(--gala-font-ui);
  font-weight: 500;
  font-size: 0.875rem;
  color: var(--gala-muted);
}

.s6v__maths {
  background: #fff;
  border: 1px solid #EAE2D2;
  border-radius: 12px;
  padding: 16px 18px;
  font-family: var(--gala-font-money);
}
.s6v__mLine {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: 12px;
  font-weight: 500;
  font-size: 0.9375rem;
  color: var(--gala-tinta);
  padding: 2px 0;
}
.s6v__mAmt {
  font-variant-numeric: tabular-nums;
  text-align: right;
}
.s6v__short {
  color: var(--gala-danger-text);
  font-weight: 700;
}
.s6v__divider {
  border: 0;
  border-top: 1px dashed #D8CDB6;
  margin: 10px 0;
}

.s6v__card {
  background: #fff;
  border: 1px solid #EAE2D2;
  border-radius: 14px;
  padding: 0 16px;
}
.s6v__radio {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 14px 0;
  border-bottom: 1px solid #F1EADB;
  cursor: pointer;

  &--last { border-bottom: 0; }

  input { display: none; }
  input:checked ~ .s6v__radioDot {
    border-color: var(--gala-tinta);
    background: #fff;
    &::before {
      content: '';
      width: 10px;
      height: 10px;
      border-radius: 50%;
      background: var(--gala-tinta);
    }
  }
}
.s6v__radioDot {
  flex-shrink: 0;
  width: 22px;
  height: 22px;
  border-radius: 50%;
  border: 2px solid var(--gala-muted);
  background: transparent;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}
.s6v__radioText {
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.s6v__radioTitle {
  font-family: var(--gala-font-ui);
  font-weight: 700;
  font-size: 1rem;
}
.s6v__radioSub {
  font-family: var(--gala-font-ui);
  font-weight: 500;
  font-size: 0.875rem;
  color: var(--gala-muted);
}

.s6v__footer {
  position: fixed;
  left: 0; right: 0; bottom: 0;
  padding: 10px 20px 20px;
  background: var(--gala-papel);
}
.s6v__cta { width: 100%; }
</style>
