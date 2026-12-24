<template>
  <!-- Dev-only mirror of design/screens/1e.png. Hardcoded sample.
       Guest view · stripped-down trip for a tita/+1 with no account: balance,
       items to claim, how to pay. Fixed footer with red Pay CTA + save-history
       link. -->
  <main class="s1e">
    <header class="s1e__top">
      <span class="s1e__brand">Gala<span class="s1e__bang">!</span></span>
      <span class="s1e__guest">GUEST · Tita Lorna</span>
    </header>

    <div class="s1e__title-wrap">
      <h1 class="s1e__title">SIARGAO<br />SUMMER '27</h1>
    </div>

    <div class="s1e__card">
      <span class="s1e__card-eyebrow">Your total</span>
      <div class="s1e__card-amt">₱980</div>
      <span class="s1e__card-meta">2 expenses · 1 item to claim · <u>Bakit?</u></span>
    </div>

    <h2 class="s1e__section">Claim your items · Lunch sa Kermit</h2>

    <GListCard class="s1e__items">
      <div class="s1e__item">
        <span class="ms s1e__chk s1e__chk--on" aria-hidden="true">check_box</span>
        <div class="s1e__item-body">
          <div class="s1e__item-title">Grilled liempo (1 of 3)</div>
        </div>
        <span class="s1e__item-amt">₱350</span>
      </div>
      <div class="s1e__item">
        <span class="ms s1e__chk" aria-hidden="true">check_box_outline_blank</span>
        <div class="s1e__item-body">
          <div class="s1e__item-title">Mango shake</div>
          <div class="s1e__item-sub">Unclaimed · is this yours?</div>
        </div>
        <span class="s1e__item-amt s1e__item-amt--muted">₱140</span>
      </div>
      <div class="s1e__item s1e__item--last">
        <span class="ms s1e__chk" aria-hidden="true">check_box_outline_blank</span>
        <div class="s1e__item-body">
          <div class="s1e__item-title">Halo-halo</div>
          <div class="s1e__item-sub">Unclaimed</div>
        </div>
        <span class="s1e__item-amt s1e__item-amt--muted">₱160</span>
      </div>
    </GListCard>

    <GNote tone="info" icon="lock" class="s1e__note">
      You can only see your own share and who to pay.
    </GNote>

    <footer class="s1e__footer">
      <GButton variant="red" size="lg" block>Pay Bea ₱980</GButton>
      <button type="button" class="s1e__upgrade">Save my history · create an account</button>
    </footer>
  </main>
</template>

<script setup lang="ts">
import GButton from '@/components/g/GButton.vue'
import GListCard from '@/components/g/GListCard.vue'
import GNote from '@/components/g/GNote.vue'
</script>

<style scoped lang="scss">
.s1e {
  background: var(--gala-papel);
  min-height: 100vh;
  padding-bottom: 128px;
  color: var(--gala-tinta);
  font-family: var(--gala-font-ui);
  position: relative;
}

.s1e__top {
  padding: 18px 20px 0;
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.s1e__brand {
  font-family: var(--gala-font-title);
  font-weight: 800;
  font-size: 1.25rem;
}
.s1e__bang { color: var(--gala-jeep); }

.s1e__guest {
  font-weight: 700;
  font-size: 0.75rem;
  padding: 4px 8px;
  border-radius: 99px;
  background: #F1EADB;
  color: var(--gala-tinta);
}

.s1e__title-wrap { padding: 12px 20px 0; }
.s1e__title {
  margin: 0;
  font-family: var(--gala-font-title);
  font-weight: 800;
  font-size: 2.125rem;
  line-height: 0.92;
  letter-spacing: -0.03em;
}

.s1e__card {
  margin: 14px 20px 0;
  background: #fff;
  border: 1.5px solid var(--gala-tinta);
  border-radius: 16px;
  box-shadow: 3px 3px 0 var(--gala-araw);
  padding: 14px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.s1e__card-eyebrow {
  font-weight: 700;
  font-size: 0.75rem;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--gala-muted);
}
.s1e__card-amt {
  font-family: var(--gala-font-title);
  font-weight: 700;
  font-size: 2.25rem;
  font-variant-numeric: tabular-nums;
  letter-spacing: -0.02em;
  color: var(--gala-jeep);
}
.s1e__card-meta {
  font-weight: 500;
  font-size: 0.75rem;
  line-height: 1.4;
  color: var(--gala-muted);

  u { color: var(--gala-tinta); }
}

.s1e__section {
  margin: 0;
  padding: 16px 20px 8px;
  font-weight: 700;
  font-size: 0.75rem;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--gala-muted);
}

.s1e__items {
  margin: 0 20px;
  padding: 0 12px;
}
.s1e__item {
  display: flex;
  gap: 10px;
  align-items: center;
  padding: 10px 0;
  border-bottom: 1px solid #F1EADB;

  &--last { border-bottom: 0; }
}
.s1e__chk {
  font-size: 20px;
  color: var(--gala-icon-grey);
}
.s1e__chk--on {
  color: var(--gala-dahon-text);
  font-variation-settings: 'FILL' 1;
}
.s1e__item-body { flex: 1; min-width: 0; }
.s1e__item-title {
  font-weight: 600;
  font-size: 0.8125rem;
  color: var(--gala-tinta);
}
.s1e__item-sub {
  font-weight: 500;
  font-size: 0.75rem;
  line-height: 1.35;
  color: var(--gala-muted);
}
.s1e__item-amt {
  font-family: var(--gala-font-money);
  font-weight: 600;
  font-size: 0.8125rem;
  color: var(--gala-tinta);
  font-variant-numeric: tabular-nums;
  white-space: nowrap;

  &--muted { color: var(--gala-muted); }
}

.s1e__note { margin: 12px 20px 0; }

.s1e__footer {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  padding: 12px 20px 22px;
  background: linear-gradient(transparent, var(--gala-papel) 22%);
  display: flex;
  flex-direction: column;
  gap: 8px;
  align-items: center;
}
.s1e__upgrade {
  all: unset;
  min-height: 44px;
  text-align: center;
  font-weight: 600;
  font-size: 0.75rem;
  color: var(--gala-dagat);
  cursor: pointer;

  &:focus-visible {
    outline: 2px solid var(--gala-dagat);
    outline-offset: 2px;
    border-radius: 6px;
  }
}
</style>
