<template>
  <!-- Dev-only mirror of design/screens/1i.png.
       Member card — tapped from the Members list. Shows how to pay and emergency info. -->
  <main class="s1i">
    <header class="s1i__top">
      <button type="button" class="s1i__back" aria-label="Back">
        <span class="ms" aria-hidden="true">arrow_back</span>
      </button>
    </header>

    <!-- Identity -->
    <div class="s1i__ident">
      <div class="s1i__avatar" aria-hidden="true">BS</div>
      <div class="s1i__name">Bea Santos</div>
      <div class="s1i__sub">Owner · Tropa ng UP · Office Tropa</div>
    </div>

    <!-- Between you two -->
    <div class="s1i__pad s1i__pad--spaced">
      <div class="s1i__between">
        <div class="s1i__betweenRow">
          <div>
            <div class="s1i__betweenLabel">Between you two</div>
            <div class="s1i__betweenAmt">You owe ₱1,240</div>
          </div>
          <button type="button" class="s1i__pay">Pay</button>
        </div>
        <div class="s1i__betweenSub">
          Across 2 trips + 1 hangout · <u>Bakit?</u>
        </div>
      </div>
    </div>

    <!-- How to pay Bea -->
    <div class="s1i__label">How to pay Bea</div>
    <div class="s1i__pad">
      <div class="s1i__card">
        <div class="s1i__payRow">
          <span class="ms s1i__icoInk" aria-hidden="true">qr_code_2</span>
          <div class="s1i__rowText">
            <div class="s1i__rowT">InstaPay QR</div>
            <div class="s1i__rowS">Name: BEATRIZ S. ✓</div>
          </div>
          <button type="button" class="s1i__ghost">Show</button>
        </div>
        <div class="s1i__payRow s1i__payRow--last">
          <span class="ms s1i__icoDagat" aria-hidden="true">account_balance_wallet</span>
          <div class="s1i__rowText">
            <div class="s1i__rowT">GCash</div>
            <div class="s1i__rowS">0917 ••• 4821</div>
          </div>
          <button type="button" class="s1i__ghost">Copy</button>
        </div>
      </div>
    </div>

    <!-- Good to know -->
    <div class="s1i__label">Good to know</div>
    <div class="s1i__chips">
      <span class="s1i__chip">Allergic: peanuts ⚠</span>
      <span class="s1i__chip">Aisle seat</span>
      <span class="s1i__chip">Shirt: S</span>
    </div>

    <!-- Emergency contact -->
    <div class="s1i__pad s1i__pad--spaced">
      <div class="s1i__card">
        <div class="s1i__payRow s1i__payRow--last">
          <span class="ms s1i__icoJeep" aria-hidden="true">emergency</span>
          <div class="s1i__rowText">
            <div class="s1i__rowT">Emergency contact</div>
            <div class="s1i__rowS">Shown during active trips only · Tito Ramon</div>
          </div>
          <span class="ms s1i__lock" aria-hidden="true">lock</span>
        </div>
      </div>
    </div>
  </main>
</template>

<script setup lang="ts">
</script>

<style scoped lang="scss">
.s1i {
  background: var(--gala-papel);
  min-height: 100vh;
  color: var(--gala-tinta);
  font-family: var(--gala-font-ui);
  padding-bottom: 32px;
}

.s1i__top {
  padding: 12px 20px 0;
  display: flex;
  align-items: center;
  gap: 10px;
}
.s1i__back {
  all: unset;
  min-width: 44px;
  min-height: 44px;
  display: inline-flex;
  align-items: center;
  justify-content: flex-start;
  cursor: pointer;
  color: var(--gala-tinta);
  .ms { font-size: 24px; }
  &:focus-visible { outline: 2px solid var(--gala-dagat); outline-offset: 2px; border-radius: 6px; }
}

.s1i__ident {
  padding: 8px 20px 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
}
.s1i__avatar {
  width: 72px;
  height: 72px;
  flex: none;
  border-radius: 50%;
  background: var(--gala-araw);
  color: var(--gala-tinta);
  font-weight: 700;
  font-size: 1.4375rem;
  display: flex;
  align-items: center;
  justify-content: center;
}
.s1i__name {
  font-family: var(--gala-font-title);
  font-weight: 800;
  font-size: 1.625rem;
  color: var(--gala-tinta);
}
.s1i__sub {
  font-weight: 500;
  font-size: 0.75rem;
  line-height: 1.4;
  color: #6B6458;
}

.s1i__pad { margin: 0 20px; }
.s1i__pad--spaced { margin-top: 14px; }

// Between-you-two notable card
.s1i__between {
  background: #fff;
  border: 1.5px solid var(--gala-tinta);
  border-radius: 16px;
  box-shadow: 3px 3px 0 var(--gala-araw);
  padding: 14px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.s1i__betweenRow {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
}
.s1i__betweenLabel {
  font-weight: 700;
  font-size: 0.75rem;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: #6B6458;
}
.s1i__betweenAmt {
  font-family: var(--gala-font-title);
  font-weight: 700;
  font-size: 1.375rem;
  color: var(--gala-jeep);
  font-variant-numeric: tabular-nums;
  letter-spacing: -0.02em;
}
.s1i__pay {
  all: unset;
  background: var(--gala-jeep);
  color: #fff;
  font-weight: 700;
  font-size: 0.75rem;
  padding: 8px 12px;
  border-radius: 10px;
  min-height: 44px;
  box-sizing: border-box;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  white-space: nowrap;
  &:focus-visible { outline: 2px solid var(--gala-dagat); outline-offset: 2px; }
}
.s1i__betweenSub {
  font-weight: 500;
  font-size: 0.75rem;
  line-height: 1.4;
  color: #6B6458;
}

.s1i__label {
  padding: 16px 20px 8px;
  font-weight: 700;
  font-size: 0.75rem;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: #6B6458;
}

.s1i__card {
  background: #fff;
  border: 1px solid #EAE2D2;
  border-radius: 14px;
  padding: 0 12px;
}
.s1i__payRow {
  display: flex;
  gap: 10px;
  align-items: center;
  padding: 10px 0;
  border-bottom: 1px solid #F1EADB;
}
.s1i__payRow--last { border-bottom: none; }
.s1i__rowText { flex: 1; min-width: 0; }
.s1i__rowT { font-weight: 600; font-size: 0.8125rem; }
.s1i__rowS { font-weight: 500; font-size: 0.75rem; line-height: 1.35; color: #6B6458; }

.s1i__icoInk { font-size: 22px; color: var(--gala-tinta); }
.s1i__icoDagat { font-size: 22px; color: var(--gala-dagat); }
.s1i__icoJeep { font-size: 20px; color: var(--gala-jeep); }
.s1i__lock { font-size: 16px; color: #6B6458; }

.s1i__ghost {
  all: unset;
  background: #fff;
  color: var(--gala-tinta);
  border: 1px solid #D8CDB6;
  font-weight: 700;
  font-size: 0.75rem;
  padding: 8px 12px;
  border-radius: 10px;
  min-height: 44px;
  box-sizing: border-box;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  white-space: nowrap;
  &:focus-visible { outline: 2px solid var(--gala-dagat); outline-offset: 2px; }
}

.s1i__chips {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  padding: 0 20px;
}
.s1i__chip {
  font-weight: 600;
  font-size: 0.75rem;
  padding: 7px 12px;
  border-radius: 99px;
  white-space: nowrap;
  background: #fff;
  border: 1px solid #D8CDB6;
  color: var(--gala-tinta);
}
</style>
