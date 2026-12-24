<template>
  <!-- Dev-only mirror of design/screens/1d.png.
       Everyday split — quick splits that roll into a barkada balance without a trip. -->
  <main class="s1d">
    <header class="s1d__top">
      <button type="button" class="s1d__ico s1d__ico--btn" aria-label="Back">
        <span class="ms" aria-hidden="true">arrow_back</span>
      </button>
      <span class="s1d__title">Office Tropa</span>
      <button type="button" class="s1d__ico s1d__ico--btn" aria-label="Barkada settings">
        <span class="ms s1d__icoMuted" aria-hidden="true">settings</span>
      </button>
    </header>
    <p class="s1d__meta">9 members · 1 trip · 14 splits</p>

    <!-- Barkada balance notable card -->
    <div class="s1d__pad s1d__pad--top">
      <div class="s1d__balance">
        <div class="s1d__balanceHead">
          <span class="s1d__balanceLabel">Barkada balance</span>
          <span class="s1d__balanceMeta">all trips + hangouts</span>
        </div>
        <div class="s1d__balanceAmtRow">
          <span class="s1d__balanceAmt">+₱450</span>
          <span class="s1d__balanceSub">owed to you</span>
        </div>
      </div>
    </div>

    <!-- Quick split / New trip actions -->
    <div class="s1d__actions">
      <button type="button" class="s1d__cta s1d__cta--primary">＋ Quick split</button>
      <button type="button" class="s1d__cta s1d__cta--ghost">＋ New trip</button>
    </div>

    <!-- Recent -->
    <div class="s1d__label">Recent</div>
    <div class="s1d__pad">
      <div class="s1d__card">
        <div class="s1d__row">
          <span class="s1d__chip" aria-hidden="true">
            <span class="ms" aria-hidden="true">sports_bar</span>
          </span>
          <div class="s1d__rowText">
            <div class="s1d__rowT">Inuman sa Poblacion</div>
            <div class="s1d__rowS">Fri · 6 people · you paid</div>
          </div>
          <span class="s1d__amt s1d__amt--pos">+₱1,050</span>
        </div>
        <div class="s1d__row">
          <span class="s1d__chip" aria-hidden="true">
            <span class="ms" aria-hidden="true">local_taxi</span>
          </span>
          <div class="s1d__rowText">
            <div class="s1d__rowT">Grab pauwi</div>
            <div class="s1d__rowS">Fri · split 3</div>
          </div>
          <span class="s1d__amt s1d__amt--neg">−₱180</span>
        </div>
        <div class="s1d__row">
          <span class="s1d__chip" aria-hidden="true">
            <span class="ms" aria-hidden="true">redeem</span>
          </span>
          <div class="s1d__rowText">
            <div class="s1d__rowT">Gift for Kat 🎂</div>
            <div class="s1d__rowS">Surprise · Kat can’t see this</div>
          </div>
          <span class="s1d__amt s1d__amt--neg">−₱420</span>
        </div>
        <div class="s1d__row s1d__row--last">
          <span class="s1d__tripBadge" aria-hidden="true">B</span>
          <div class="s1d__rowText">
            <div class="s1d__rowT">Baguio Weekend</div>
            <div class="s1d__rowS">Trip · deciding</div>
          </div>
          <span class="ms s1d__chev" aria-hidden="true">chevron_right</span>
        </div>
      </div>
    </div>
  </main>
</template>

<script setup lang="ts">
</script>

<style scoped lang="scss">
.s1d {
  background: var(--gala-papel);
  min-height: 100vh;
  color: var(--gala-tinta);
  font-family: var(--gala-font-ui);
  padding-bottom: 96px;
}

.s1d__top {
  padding: 12px 20px 0;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
}
.s1d__ico--btn {
  all: unset;
  min-width: 44px;
  min-height: 44px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  color: var(--gala-tinta);
  .ms { font-size: 24px; }
  &:focus-visible { outline: 2px solid var(--gala-dagat); outline-offset: 2px; border-radius: 6px; }
}
.s1d__title {
  flex: 1;
  font-weight: 700;
  font-size: 0.9375rem;
  color: var(--gala-tinta);
}
.s1d__icoMuted { font-size: 22px; color: #6B6458; }

.s1d__meta {
  padding: 4px 20px 0;
  margin: 0;
  font-weight: 500;
  font-size: 0.75rem;
  line-height: 1.4;
  color: #6B6458;
}

.s1d__pad { margin: 0 20px; }
.s1d__pad--top { margin-top: 14px; }

// Balance notable card
.s1d__balance {
  background: #fff;
  border: 1.5px solid var(--gala-tinta);
  border-radius: 16px;
  box-shadow: 3px 3px 0 var(--gala-araw);
  padding: 14px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.s1d__balanceHead {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
}
.s1d__balanceLabel {
  font-weight: 700;
  font-size: 0.75rem;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: #6B6458;
}
.s1d__balanceMeta {
  font-weight: 500;
  font-size: 0.75rem;
  line-height: 1.4;
  color: #6B6458;
}
.s1d__balanceAmtRow {
  display: flex;
  align-items: baseline;
  gap: 8px;
}
.s1d__balanceAmt {
  font-family: var(--gala-font-title);
  font-weight: 700;
  font-size: 2rem;
  color: #1F6B43;
  font-variant-numeric: tabular-nums;
  letter-spacing: -0.02em;
}
.s1d__balanceSub {
  font-weight: 500;
  font-size: 0.75rem;
  color: #6B6458;
}

.s1d__actions {
  display: flex;
  gap: 8px;
  margin: 14px 20px 0;
}
.s1d__cta {
  all: unset;
  box-sizing: border-box;
  flex: 1;
  text-align: center;
  font-weight: 700;
  font-size: 0.75rem;
  padding: 12px 0;
  border-radius: 10px;
  min-height: 44px;
  cursor: pointer;
  &:focus-visible { outline: 2px solid var(--gala-dagat); outline-offset: 2px; }
}
.s1d__cta--primary {
  background: var(--gala-jeep);
  color: #fff;
}
.s1d__cta--ghost {
  background: #fff;
  border: 1px solid #D8CDB6;
  color: var(--gala-tinta);
}

.s1d__label {
  padding: 16px 20px 8px;
  font-weight: 700;
  font-size: 0.75rem;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: #6B6458;
}

.s1d__card {
  background: #fff;
  border: 1px solid #EAE2D2;
  border-radius: 14px;
  padding: 0 12px;
}
.s1d__row {
  display: flex;
  gap: 10px;
  align-items: center;
  padding: 10px 0;
  border-bottom: 1px solid #F1EADB;
}
.s1d__row--last { border-bottom: none; }

.s1d__chip {
  width: 34px;
  height: 34px;
  flex: none;
  border-radius: 50%;
  background: #F1EADB;
  color: var(--gala-tinta);
  display: flex;
  align-items: center;
  justify-content: center;
  .ms { font-size: 16px; color: inherit; }
}
.s1d__tripBadge {
  width: 34px;
  height: 34px;
  flex: none;
  border-radius: 10px;
  background: var(--gala-dagat);
  color: #fff;
  font-weight: 700;
  font-size: 0.75rem;
  display: flex;
  align-items: center;
  justify-content: center;
}

.s1d__rowText { flex: 1; min-width: 0; }
.s1d__rowT {
  font-weight: 600;
  font-size: 0.8125rem;
}
.s1d__rowS {
  font-weight: 500;
  font-size: 0.75rem;
  line-height: 1.35;
  color: #6B6458;
}
.s1d__amt {
  font-family: var(--gala-font-mono);
  font-weight: 600;
  font-size: 0.8125rem;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}
.s1d__amt--pos { color: #1F6B43; }
.s1d__amt--neg { color: var(--gala-jeep); }
.s1d__chev { font-size: 18px; color: #6B6458; }
</style>
