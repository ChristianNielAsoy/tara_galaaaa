<template>
  <!-- Dev-only mirror of design/screens/2c.png. Hardcoded sample.
       Cost estimator "Magkano per head?" — hero sticker card with big peso
       amount + progress bar vs group budget range, then breakdown GListCard
       (Transport / Stay / Food / Activities), then Compare grid (Van rental
       active sticker vs Bus + taxi flat). -->
  <main class="s2c">
    <GTopBar title="Magkano per head?" />

    <section class="s2c__hero">
      <span class="s2c__eyebrow">Baguio · 9 people · 2 nights</span>
      <div class="s2c__amt-row">
        <span class="s2c__amt">₱4,870</span>
        <span class="s2c__amt-sub">per head</span>
      </div>
      <div class="s2c__bar" role="img" aria-label="Within budget range 4,000 to 6,000 pesos">
        <div class="s2c__bar-fill" style="width: 70%" />
      </div>
      <span class="s2c__bar-caption">Within the group range ₱4k–6k</span>
    </section>

    <h3 class="s2c__section">Breakdown</h3>

    <GListCard class="s2c__break">
      <div class="s2c__row">
        <span class="ms s2c__row-icon" aria-hidden="true">directions_bus</span>
        <div class="s2c__row-body">
          <div class="s2c__row-title">Transport</div>
          <div class="s2c__row-sub">Van, split 9</div>
        </div>
        <span class="s2c__row-amt">₱1,100</span>
      </div>
      <div class="s2c__row">
        <span class="ms s2c__row-icon" aria-hidden="true">bed</span>
        <div class="s2c__row-body">
          <div class="s2c__row-title">Stay</div>
          <div class="s2c__row-sub">Pine Cabin, 2 nights</div>
        </div>
        <span class="s2c__row-amt">₱1,450</span>
      </div>
      <div class="s2c__row">
        <span class="ms s2c__row-icon" aria-hidden="true">restaurant</span>
        <div class="s2c__row-body">
          <div class="s2c__row-title">Food</div>
          <div class="s2c__row-sub">₱600/day estimate</div>
        </div>
        <span class="s2c__row-amt">₱1,800</span>
      </div>
      <div class="s2c__row s2c__row--last">
        <span class="ms s2c__row-icon" aria-hidden="true">hiking</span>
        <div class="s2c__row-body">
          <div class="s2c__row-title">Activities</div>
          <div class="s2c__row-sub">Strawberry farm, Tam-awan</div>
        </div>
        <span class="s2c__row-amt">₱520</span>
      </div>
    </GListCard>

    <h3 class="s2c__section">Compare · transport</h3>

    <div class="s2c__compare">
      <article class="s2c__opt s2c__opt--picked">
        <span class="s2c__opt-eyebrow">Van rental</span>
        <span class="s2c__opt-amt">₱1,100</span>
        <span class="s2c__opt-sub">Door to door · 5h</span>
      </article>
      <article class="s2c__opt">
        <span class="s2c__opt-eyebrow s2c__opt-eyebrow--muted">Bus + taxi</span>
        <span class="s2c__opt-amt s2c__opt-amt--muted">₱820</span>
        <span class="s2c__opt-sub">Victory · 6.5h</span>
      </article>
    </div>
  </main>
</template>

<script setup lang="ts">
import GTopBar from '@/components/g/GTopBar.vue'
import GListCard from '@/components/g/GListCard.vue'
</script>

<style scoped lang="scss">
.s2c {
  background: var(--gala-papel);
  min-height: 100vh;
  padding-bottom: 32px;
  color: var(--gala-tinta);
  font-family: var(--gala-font-ui);
}

.s2c__hero {
  margin: 16px 20px 0;
  background: #fff;
  border: 1.5px solid var(--gala-tinta);
  border-radius: 16px;
  box-shadow: 3px 3px 0 var(--gala-araw);
  padding: 14px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.s2c__eyebrow {
  font-weight: 700;
  font-size: 0.75rem;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--gala-muted);
}
.s2c__amt-row {
  display: flex;
  align-items: baseline;
  gap: 8px;
}
.s2c__amt {
  font-family: var(--gala-font-title);
  font-weight: 700;
  font-size: 2.25rem;
  font-variant-numeric: tabular-nums;
  letter-spacing: -0.02em;
  color: var(--gala-tinta);
}
.s2c__amt-sub {
  font-weight: 500;
  font-size: 0.75rem;
  line-height: 1.4;
  color: var(--gala-muted);
}

.s2c__bar {
  height: 10px;
  border-radius: 99px;
  background: #F1EADB;
  overflow: hidden;
}
.s2c__bar-fill {
  height: 100%;
  background: var(--gala-araw);
}
.s2c__bar-caption {
  font-weight: 500;
  font-size: 0.75rem;
  line-height: 1.4;
  color: var(--gala-muted);
}

.s2c__section {
  margin: 0;
  padding: 18px 20px 8px;
  font-weight: 700;
  font-size: 0.75rem;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--gala-muted);
}

.s2c__break {
  margin: 0 20px;
  padding: 0 12px;
}
.s2c__row {
  display: flex;
  gap: 10px;
  align-items: center;
  padding: 11px 0;
  border-bottom: 1px solid #F1EADB;

  &--last { border-bottom: 0; }
}
.s2c__row-icon {
  font-size: 20px;
  color: var(--gala-muted);
  flex: none;
}
.s2c__row-body { flex: 1; min-width: 0; }
.s2c__row-title {
  font-weight: 600;
  font-size: 0.8125rem;
  color: var(--gala-tinta);
}
.s2c__row-sub {
  font-weight: 500;
  font-size: 0.75rem;
  line-height: 1.35;
  color: var(--gala-muted);
}
.s2c__row-amt {
  font-family: var(--gala-font-money);
  font-weight: 600;
  font-size: 0.8125rem;
  color: var(--gala-tinta);
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
  flex: none;
}

.s2c__compare {
  margin: 0 20px;
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
}
.s2c__opt {
  background: #fff;
  border: 1px solid var(--gala-card-border);
  border-radius: 14px;
  padding: 12px;
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.s2c__opt--picked {
  border: 1.5px solid var(--gala-tinta);
}
.s2c__opt-eyebrow {
  font-weight: 700;
  font-size: 0.75rem;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--gala-tinta);

  &--muted { color: var(--gala-muted); }
}
.s2c__opt-amt {
  font-family: var(--gala-font-title);
  font-weight: 700;
  font-size: 1.375rem;
  letter-spacing: -0.02em;
  color: var(--gala-tinta);
  font-variant-numeric: tabular-nums;

  &--muted { color: var(--gala-muted); }
}
.s2c__opt-sub {
  font-weight: 500;
  font-size: 0.75rem;
  line-height: 1.4;
  color: var(--gala-muted);
}
</style>
