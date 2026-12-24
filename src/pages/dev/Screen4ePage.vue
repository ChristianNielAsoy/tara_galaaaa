<template>
  <!-- Dev-only mirror of design/screens/4e.png. Hardcoded sample.
       Set up ambagan · one form. Hero "Each person puts in" sticker card
       with huge Bricolage input + right-aligned "N people / ₱total" calc.
       How-many-payments chips (1/2/3/Custom), auto-dates list with edit
       icons, who-holds-the-money card with pay-handle, remind toggle. -->
  <main class="s4e">
    <GTopBar title="Set up ambagan" back-icon="close" back-action />

    <section class="s4e__hero">
      <label for="am-each" class="s4e__eyebrow">Each person puts in</label>
      <div class="s4e__amount-row">
        <input id="am-each" value="₱5,000" class="s4e__amount-input" />
        <span class="s4e__totals">
          8 people<br />
          <strong>₱40,000 total</strong>
        </span>
      </div>
    </section>

    <h3 class="s4e__section">How many payments</h3>
    <div class="s4e__chips">
      <button type="button" class="s4e__chip">1</button>
      <button type="button" class="s4e__chip">2</button>
      <button type="button" class="s4e__chip s4e__chip--active">3</button>
      <button type="button" class="s4e__chip">Custom</button>
    </div>

    <GListCard class="s4e__dates">
      <div class="s4e__date-row">
        <span class="s4e__date-ord">1st</span>
        <span class="s4e__date-when">Feb 15</span>
        <span class="s4e__date-amt">₱2,000</span>
        <span class="ms s4e__date-edit" aria-hidden="true">edit</span>
      </div>
      <div class="s4e__date-row">
        <span class="s4e__date-ord">2nd</span>
        <span class="s4e__date-when">Mar 1</span>
        <span class="s4e__date-amt">₱1,500</span>
        <span class="ms s4e__date-edit" aria-hidden="true">edit</span>
      </div>
      <div class="s4e__date-row s4e__date-row--last">
        <span class="s4e__date-ord">3rd</span>
        <span class="s4e__date-when">Mar 15</span>
        <span class="s4e__date-amt">₱1,500</span>
        <span class="ms s4e__date-edit" aria-hidden="true">edit</span>
      </div>
    </GListCard>

    <h3 class="s4e__section">Who holds the money</h3>
    <GListCard class="s4e__holder">
      <div class="s4e__holder-row">
        <span class="s4e__avatar">BS</span>
        <div class="s4e__holder-body">
          <div class="s4e__holder-name">Bea Santos</div>
          <div class="s4e__holder-sub">GCash · 0917 ••• 4821</div>
        </div>
        <button type="button" class="s4e__change">Change</button>
      </div>
    </GListCard>

    <GListCard class="s4e__toggle">
      <div class="s4e__toggle-row">
        <span class="ms s4e__toggle-icon" aria-hidden="true">notifications</span>
        <div class="s4e__toggle-body">
          <div class="s4e__toggle-title">Remind everyone</div>
          <div class="s4e__toggle-sub">3 days before each due date</div>
        </div>
        <span class="s4e__sw s4e__sw--on" role="switch" aria-checked="true" aria-label="Remind everyone">
          <span class="s4e__sw-dot" />
        </span>
      </div>
    </GListCard>

    <footer class="s4e__footer">
      <GButton variant="dark" size="lg" block>Start ambagan</GButton>
    </footer>
  </main>
</template>

<script setup lang="ts">
import GTopBar from '@/components/g/GTopBar.vue'
import GButton from '@/components/g/GButton.vue'
import GListCard from '@/components/g/GListCard.vue'
</script>

<style scoped lang="scss">
.s4e {
  background: var(--gala-papel);
  min-height: 100vh;
  padding-bottom: 128px;
  color: var(--gala-tinta);
  font-family: var(--gala-font-ui);
  position: relative;
}

.s4e__hero {
  margin: 6px 20px 0;
  background: #fff;
  border: 1.5px solid var(--gala-tinta);
  border-radius: 16px;
  box-shadow: 3px 3px 0 var(--gala-araw);
  padding: 14px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.s4e__eyebrow {
  font-weight: 700;
  font-size: 0.75rem;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--gala-muted);
}
.s4e__amount-row {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 8px;
}
.s4e__amount-input {
  width: 150px;
  border: 0;
  border-bottom: 2px solid var(--gala-tinta);
  background: none;
  font-family: var(--gala-font-title);
  font-weight: 800;
  font-size: 2.125rem;
  letter-spacing: -0.03em;
  color: var(--gala-tinta);
  padding: 0;
  outline: 0;
}
.s4e__totals {
  font-weight: 500;
  font-size: 0.8125rem;
  line-height: 1.35;
  color: var(--gala-muted);
  text-align: right;

  strong { color: var(--gala-tinta); font-weight: 700; }
}

.s4e__section {
  margin: 0;
  padding: 16px 20px 8px;
  font-weight: 700;
  font-size: 0.75rem;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--gala-muted);
}

.s4e__chips {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
  padding: 0 20px;
}
.s4e__chip {
  all: unset;
  background: #fff;
  border: 1px solid #D8CDB6;
  color: var(--gala-tinta);
  font-weight: 600;
  font-size: 0.75rem;
  min-height: 44px;
  padding: 0 13px;
  border-radius: 99px;
  cursor: pointer;
  white-space: nowrap;
  box-sizing: border-box;
  display: inline-flex;
  align-items: center;

  &:focus-visible {
    outline: 2px solid var(--gala-dagat);
    outline-offset: 2px;
  }
}
.s4e__chip--active {
  background: var(--gala-araw);
  border: 1.5px solid var(--gala-tinta);
  font-weight: 700;
}

.s4e__dates {
  margin: 10px 20px 0;
  padding: 0 12px;
}
.s4e__date-row {
  display: flex;
  align-items: center;
  gap: 10px;
  min-height: 46px;
  border-bottom: 1px solid #F1EADB;

  &--last { border-bottom: 0; }
}
.s4e__date-ord {
  width: 34px;
  font-weight: 700;
  font-size: 0.8125rem;
  color: var(--gala-tinta);
}
.s4e__date-when {
  flex: 1;
  font-weight: 500;
  font-size: 0.8125rem;
  color: var(--gala-tinta);
}
.s4e__date-amt {
  font-family: var(--gala-font-money);
  font-weight: 600;
  font-size: 0.8125rem;
  color: var(--gala-tinta);
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}
.s4e__date-edit {
  font-size: 18px;
  color: var(--gala-muted);
}

.s4e__holder {
  margin: 0 20px;
  padding: 0 12px;
}
.s4e__holder-row {
  display: flex;
  gap: 10px;
  align-items: center;
  padding: 8px 0;
}
.s4e__avatar {
  width: 34px;
  height: 34px;
  border-radius: 50%;
  background: var(--gala-jeep);
  color: #fff;
  font-weight: 700;
  font-size: 0.75rem;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: none;
}
.s4e__holder-body { flex: 1; min-width: 0; }
.s4e__holder-name {
  font-weight: 600;
  font-size: 0.8125rem;
  color: var(--gala-tinta);
}
.s4e__holder-sub {
  font-weight: 500;
  font-size: 0.75rem;
  line-height: 1.35;
  color: var(--gala-muted);
}
.s4e__change {
  all: unset;
  min-height: 44px;
  color: var(--gala-dagat);
  font-weight: 700;
  font-size: 0.8125rem;
  cursor: pointer;

  &:focus-visible {
    outline: 2px solid var(--gala-dagat);
    outline-offset: 2px;
    border-radius: 6px;
  }
}

.s4e__toggle {
  margin: 10px 20px 0;
  padding: 0 12px;
}
.s4e__toggle-row {
  display: flex;
  gap: 10px;
  align-items: center;
  padding: 10px 0;
}
.s4e__toggle-icon {
  font-size: 22px;
  color: var(--gala-tinta);
  flex: none;
}
.s4e__toggle-body { flex: 1; min-width: 0; }
.s4e__toggle-title {
  font-weight: 600;
  font-size: 0.8125rem;
  color: var(--gala-tinta);
}
.s4e__toggle-sub {
  font-weight: 500;
  font-size: 0.75rem;
  line-height: 1.35;
  color: var(--gala-muted);
}

.s4e__sw {
  width: 38px;
  height: 22px;
  border-radius: 99px;
  background: var(--gala-tinta);
  position: relative;
  flex: none;
  display: inline-block;
}
.s4e__sw-dot {
  position: absolute;
  right: 3px;
  top: 3px;
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background: var(--gala-araw);
}

.s4e__footer {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  padding: 12px 20px 22px;
  background: linear-gradient(transparent, var(--gala-papel) 22%);
}
</style>
