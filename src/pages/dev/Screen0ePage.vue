<template>
  <!-- Dev-only mirror of design/screens/0e.png. All settled — the payoff. -->
  <main class="s0e">
    <div class="s0e__body">
      <span class="s0e__icon" aria-hidden="true">
        <span class="ms">done_all</span>
      </span>
      <h1 class="s0e__headline">BAYAD<br>NA LAHAT!</h1>
      <p class="s0e__sub">
        Siargao Summer '27 is fully settled. 7 transfers, all verified.
        Walang utang, walang tampo.
      </p>

      <div class="s0e__card">
        <div class="s0e__cardRow">
          <span class="s0e__cardLabel">Total trip</span>
          <span class="s0e__cardAmt">₱48,920</span>
        </div>
        <div class="s0e__cardRow">
          <span class="s0e__cardLabel">Your share</span>
          <span class="s0e__cardAmt">₱6,210</span>
        </div>
        <div class="s0e__cardRow">
          <span class="s0e__cardLabel">Days to settle</span>
          <span class="s0e__cardAmt">4</span>
        </div>
      </div>
    </div>

    <div class="s0e__footer">
      <button type="button" class="s0e__cta">Open the recap</button>
      <a href="#" class="s0e__share">Share "Bayad na lahat!" to the GC</a>
    </div>
  </main>
</template>

<script setup lang="ts">
</script>

<style scoped lang="scss">
.s0e {
  background: var(--gala-dahon);
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  color: #fff;
  position: relative;
}

.s0e__body {
  padding: 28px 24px 0;
  flex: 1;
}

.s0e__icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 72px;
  height: 72px;
  border-radius: 50%;
  background: var(--gala-araw);
  border: 1.5px solid var(--gala-tinta);
  margin-bottom: 16px;
  .ms {
    font-size: 40px;
    color: var(--gala-tinta);
  }
}

.s0e__headline {
  margin: 0;
  font-family: var(--gala-font-title);
  font-weight: 800;
  font-size: 3.5rem;
  letter-spacing: -0.03em;
  line-height: 0.95;
  color: #fff;
}

.s0e__sub {
  margin: 16px 0 24px;
  font-family: var(--gala-font-ui);
  font-weight: 500;
  font-size: 1.0625rem;
  line-height: 1.4;
  color: rgba(255, 255, 255, 0.92);
}

.s0e__card {
  background: rgba(255, 255, 255, 0.14);
  border-radius: 16px;
  padding: 16px 20px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.s0e__cardRow {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: 12px;
  font-family: var(--gala-font-ui);
  font-weight: 500;
  font-size: 1rem;
  color: #fff;
}
.s0e__cardLabel { opacity: 0.9; }
.s0e__cardAmt {
  font-family: var(--gala-font-money);
  font-weight: 600;
  font-variant-numeric: tabular-nums;
}

.s0e__footer {
  padding: 0 24px 20px;
  background: linear-gradient(transparent, #fff 100%);
  padding-top: 32px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
}
.s0e__cta {
  all: unset;
  box-sizing: border-box;
  width: 100%;
  min-height: 52px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 14px;
  background: var(--gala-tinta);
  color: #fff;
  font-family: var(--gala-font-ui);
  font-weight: 700;
  font-size: 1rem;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
  &:focus-visible { outline: 2px solid #fff; outline-offset: 2px; }
}
.s0e__share {
  font-family: var(--gala-font-ui);
  font-weight: 500;
  font-size: 0.875rem;
  color: rgba(255,255,255,0.75);
  text-decoration: none;
}
</style>
