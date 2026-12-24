<template>
  <!-- Dev-only mirror of design/screens/6c.png. Bakit? (explain this amount). -->
  <main class="s6c">
    <header class="s6c__bar">
      <button type="button" class="s6c__back" aria-label="Back">
        <span class="ms" aria-hidden="true">arrow_back</span>
      </button>
      <h1 class="s6c__title">Bakit ₱622?</h1>
      <button type="button" class="s6c__iconBtn" aria-label="More">
        <span class="ms" aria-hidden="true">more_horiz</span>
      </button>
    </header>

    <div class="s6c__pad s6c__pad--spaced">
      <div class="s6c__receipt">
        <h2 class="s6c__receiptTitle">Lunch sa Kermit</h2>
        <p class="s6c__receiptMeta">Paid by Bea · GCash · Apr 3, 12:58 PM</p>

        <ul class="s6c__lines" role="list">
          <li class="s6c__line">
            <span class="s6c__lineLabel">Tuna kinilaw (yours)</span>
            <span class="s6c__lineAmt">280.00</span>
          </li>
          <li class="s6c__line">
            <span class="s6c__lineLabel">Mango shake (yours)</span>
            <span class="s6c__lineAmt">140.00</span>
          </li>
          <li class="s6c__line">
            <span class="s6c__lineLabel">Pizza 580 ÷ 4 who claimed</span>
            <span class="s6c__lineAmt">145.00</span>
          </li>
          <li class="s6c__line">
            <span class="s6c__lineLabel">Service 10% of your 565</span>
            <span class="s6c__lineAmt">56.50</span>
          </li>
          <li class="s6c__line">
            <span class="s6c__lineLabel">Rounded to ₱1</span>
            <span class="s6c__lineAmt s6c__lineAmt--credit">+0.50</span>
          </li>
        </ul>

        <hr class="s6c__divider" aria-hidden="true" />

        <div class="s6c__total">
          <span class="s6c__totalLabel">Your share</span>
          <span class="s6c__totalAmt">₱622.00</span>
        </div>
      </div>
    </div>

    <GSectionLabel label="History" />

    <div class="s6c__pad">
      <ul class="s6c__history" role="list">
        <li class="s6c__hItem">
          <span class="s6c__hDot s6c__hDot--active" aria-hidden="true" />
          <span class="s6c__hBody">
            <strong>Bea</strong> changed total ₱2,400 → ₱2,480 · 1:42 PM
          </span>
        </li>
        <li class="s6c__hItem">
          <span class="s6c__hDot" aria-hidden="true" />
          <span class="s6c__hBody">
            <strong>Joanna</strong> claimed 2 of 3 San Mig Light · 1:20 PM
          </span>
        </li>
        <li class="s6c__hItem">
          <span class="s6c__hDot" aria-hidden="true" />
          <span class="s6c__hBody">
            <strong>Bea</strong> scanned receipt · 1:05 PM
          </span>
        </li>
      </ul>
    </div>

    <div class="s6c__footer">
      <GButton variant="outline" class="s6c__footBtn">Flag an item</GButton>
      <GButton variant="dark" class="s6c__footBtn">Looks right</GButton>
    </div>
  </main>
</template>

<script setup lang="ts">
import GSectionLabel from '@/components/g/GSectionLabel.vue'
import GButton from '@/components/g/GButton.vue'
</script>

<style scoped lang="scss">
.s6c {
  background: var(--gala-papel);
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  color: var(--gala-tinta);
  padding-bottom: 120px;
}

.s6c__bar {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 16px;
}
.s6c__back {
  all: unset;
  width: 44px; height: 44px;
  display: inline-flex; align-items: center; justify-content: center;
  margin-left: -8px;
  cursor: pointer;
  .ms { font-size: 22px; }
}
.s6c__title {
  margin: 0;
  flex: 1;
  font-family: var(--gala-font-ui);
  font-weight: 700;
  font-size: 1rem;
}
.s6c__iconBtn {
  all: unset;
  width: 44px; height: 44px;
  display: inline-flex; align-items: center; justify-content: center;
  margin-right: -8px;
  cursor: pointer;
  .ms { font-size: 22px; }
}

.s6c__pad { padding: 0 20px; }
.s6c__pad--spaced { margin-top: 4px; }

.s6c__receipt {
  background: #fff;
  border: 1px solid #EAE2D2;
  border-radius: 12px;
  padding: 20px 22px 18px;
}
.s6c__receiptTitle {
  margin: 0;
  font-family: var(--gala-font-title);
  font-weight: 800;
  font-size: 1.5rem;
  letter-spacing: -0.01em;
}
.s6c__receiptMeta {
  margin: 4px 0 14px;
  font-family: var(--gala-font-money);
  font-weight: 500;
  font-size: 0.8125rem;
  color: var(--gala-muted);
}

.s6c__lines {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.s6c__line {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: 12px;
  font-family: var(--gala-font-money);
  font-weight: 500;
  font-size: 0.9375rem;
  color: var(--gala-tinta);
}
.s6c__lineLabel { flex: 1; min-width: 0; }
.s6c__lineAmt {
  font-variant-numeric: tabular-nums;
  text-align: right;

  &--credit { color: var(--gala-dahon-text); font-weight: 600; }
}

.s6c__divider {
  border: 0;
  border-top: 1px dashed #D8CDB6;
  margin: 12px 0;
}

.s6c__total {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  font-family: var(--gala-font-money);
}
.s6c__totalLabel {
  font-weight: 700;
  font-size: 1.0625rem;
  color: var(--gala-tinta);
}
.s6c__totalAmt {
  font-weight: 700;
  font-size: 1.0625rem;
  color: var(--gala-tinta);
  font-variant-numeric: tabular-nums;
}

.s6c__history {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.s6c__hItem {
  display: flex;
  align-items: flex-start;
  gap: 10px;
}
.s6c__hDot {
  flex-shrink: 0;
  display: inline-block;
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: #D8CDB6;
  margin-top: 6px;

  &--active { background: var(--gala-tinta); }
}
.s6c__hBody {
  font-family: var(--gala-font-ui);
  font-size: 0.9375rem;
  line-height: 1.4;
  color: var(--gala-tinta);
  strong { font-weight: 700; }
}

.s6c__footer {
  position: fixed;
  left: 0; right: 0; bottom: 0;
  padding: 10px 20px 16px;
  background: var(--gala-papel);
  display: flex;
  gap: 10px;
}
.s6c__footBtn { flex: 1; }
</style>
