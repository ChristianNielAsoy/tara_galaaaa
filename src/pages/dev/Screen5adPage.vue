<template>
  <!-- Dev-only mirror of design/screens/5ad.png. One alert at a time. -->
  <main class="s5ad">
    <div class="s5ad__pad s5ad__pad--spaced">
      <p class="s5ad__eyebrow">DAY 3 · SAT APR 4</p>
      <h1 class="s5ad__headline">TODAY</h1>
    </div>

    <!-- Closing-soon alert (warning hero) -->
    <div class="s5ad__pad s5ad__pad--spaced">
      <GHeroCard tone="warning">
        <template #label>
          <span class="s5ad__alertLabel">
            <span class="ms s5ad__alertIcon" aria-hidden="true">hourglass_bottom</span>
            CLOSING SOON
          </span>
        </template>
        <template #meta>
          <span class="s5ad__moreChip">+2 more</span>
        </template>
        <p class="s5ad__alertBody">
          Sugba Lagoon closes in 1 hr 12 min
        </p>
        <template #action>
          <div class="s5ad__actionRow">
            <GButton variant="dark" size="sm">Go now</GButton>
          </div>
        </template>
      </GHeroCard>
    </div>

    <GSectionLabel label="Order of alerts" meta="one at a time" />

    <div class="s5ad__pad">
      <GListCard>
        <GRow title="1 Safety" subtitle="SOS, buddy silent">
          <template #avatar>
            <span class="s5ad__sosLabel" aria-hidden="true">SOS</span>
          </template>
        </GRow>
        <GRow title="2 Closing soon" subtitle="Showing now">
          <template #avatar>
            <span class="s5ad__icon s5ad__icon--warn">
              <span class="ms" aria-hidden="true">hourglass_bottom</span>
            </span>
          </template>
        </GRow>
        <GRow title="3 Rain · Plan B">
          <template #avatar>
            <span class="s5ad__icon s5ad__icon--info">
              <span class="ms" aria-hidden="true">rainy</span>
            </span>
          </template>
        </GRow>
        <GRow title="4 Running late · free time">
          <template #avatar>
            <span class="s5ad__icon">
              <span class="ms" aria-hidden="true">schedule</span>
            </span>
          </template>
        </GRow>
      </GListCard>
    </div>

    <div class="s5ad__footer" aria-hidden="true" />
  </main>
</template>

<script setup lang="ts">
import GHeroCard from '@/components/g/GHeroCard.vue'
import GSectionLabel from '@/components/g/GSectionLabel.vue'
import GListCard from '@/components/g/GListCard.vue'
import GRow from '@/components/g/GRow.vue'
import GButton from '@/components/g/GButton.vue'
</script>

<style scoped lang="scss">
.s5ad {
  background: var(--gala-papel);
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  color: var(--gala-tinta);
}

.s5ad__pad { margin: 0 20px; }
.s5ad__pad--spaced { margin-top: 18px; }

.s5ad__eyebrow {
  margin: 0;
  font-family: var(--gala-font-ui);
  font-weight: 700;
  font-size: 0.75rem;
  letter-spacing: 0.06em;
  color: var(--gala-muted);
}
.s5ad__headline {
  margin: 4px 0 0;
  font-family: var(--gala-font-title);
  font-weight: 800;
  font-size: 3rem;
  letter-spacing: -0.03em;
  line-height: 0.95;
}

.s5ad__alertLabel {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: var(--gala-warn-text);
  font-weight: 700;
}
.s5ad__alertIcon { font-size: 18px; }
.s5ad__moreChip {
  display: inline-flex;
  align-items: center;
  padding: 4px 10px;
  border-radius: 999px;
  background: #fff;
  border: 1px solid #D8CDB6;
  font-family: var(--gala-font-ui);
  font-weight: 600;
  font-size: 0.75rem;
  color: var(--gala-tinta);
}
.s5ad__alertBody {
  margin: 0;
  font-family: var(--gala-font-title);
  font-weight: 700;
  font-size: 1.375rem;
  line-height: 1.2;
  color: var(--gala-tinta);
}
.s5ad__actionRow {
  display: flex;
  justify-content: flex-start;
}

// Alert-list icons
.s5ad__icon {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: var(--gala-canvas);
  .ms { font-size: 20px; color: var(--gala-muted); }
}
.s5ad__icon--warn {
  background: #FDF0CC;
  .ms { color: var(--gala-warn-text); }
}
.s5ad__icon--info {
  background: #E4EEF8;
  .ms { color: var(--gala-dagat); }
}
.s5ad__sosLabel {
  font-family: var(--gala-font-ui);
  font-weight: 800;
  font-size: 0.8125rem;
  color: var(--gala-jeep);
  letter-spacing: 0.04em;
}

.s5ad__footer { height: 80px; }
</style>
