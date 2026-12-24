<template>
  <!-- Dev-only mirror of design/screens/4a.png. Hardcoded sample.
       Reuses the shell pattern locked in 1.2 (TripHeader expanded + GStageStepper). -->
  <main class="s4a">
    <TripHeader
      name="Tropa ng UP"
      back-to="/"
      headline="SIARGAO SUMMER '27"
      meta="Apr 2–6 · 8 going · 23 araw na lang"
    />

    <div class="s4a__stepper">
      <GStageStepper current="collect" />
    </div>

    <!-- Your part · Ambagan hero -->
    <div class="s4a__pad">
      <GHeroCard label="Your part · ambagan" meta="2 of 3 verified">
        <div class="s4a__amount">
          <GMoney :centavos="350000" size="lg" />
          <span class="s4a__ofTotal">of <GMoney :centavos="500000" size="md" /></span>
        </div>
        <div class="s4a__progress" aria-hidden="true">
          <span class="s4a__bar" :style="{ width: '70%' }" />
        </div>
        <div class="s4a__dueRow">
          <span class="s4a__due">₱1,500 due Mar 15 · <a href="#" class="s4a__bakit">Bakit?</a></span>
          <GButton variant="red">Pay Bea</GButton>
        </div>
      </GHeroCard>
    </div>

    <GSectionLabel label="Kailangan ka" />

    <div class="s4a__pad">
      <GListCard>
        <GRow
          title="Vote: Dinner Day 2"
          subtitle="Closes tonight · 2 pa hindi bumoboto"
          to="/"
          chevron
        >
          <template #avatar>
            <span class="s4a__icon s4a__icon--blue">
              <span class="ms" aria-hidden="true">ballot</span>
            </span>
          </template>
        </GRow>
        <GRow
          title="Register eTravel"
          subtitle="Assigned by Bea · due Apr 1"
          to="/"
          chevron
        >
          <template #avatar>
            <span class="s4a__icon s4a__icon--red">
              <span class="ms" aria-hidden="true">badge</span>
            </span>
          </template>
        </GRow>
      </GListCard>
    </div>

    <div class="s4a__footer" aria-hidden="true" />
  </main>
</template>

<script setup lang="ts">
import TripHeader from '@/components/TripHeader.vue'
import GStageStepper from '@/components/g/GStageStepper.vue'
import GHeroCard from '@/components/g/GHeroCard.vue'
import GSectionLabel from '@/components/g/GSectionLabel.vue'
import GListCard from '@/components/g/GListCard.vue'
import GRow from '@/components/g/GRow.vue'
import GButton from '@/components/g/GButton.vue'
import GMoney from '@/components/g/GMoney.vue'
</script>

<style scoped lang="scss">
.s4a {
  background: var(--gala-papel);
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  color: var(--gala-tinta);
}

.s4a__stepper { padding: 10px 18px 6px; }
.s4a__pad { margin: 10px 20px 0; }

.s4a__amount {
  display: flex;
  align-items: baseline;
  gap: 8px;
}

.s4a__ofTotal {
  display: inline-flex;
  align-items: baseline;
  gap: 4px;
  font-family: var(--gala-font-ui);
  font-weight: 500;
  font-size: 0.8125rem;
  color: var(--gala-muted);
}

.s4a__progress {
  height: 10px;
  border-radius: 999px;
  background: var(--gala-canvas);
  overflow: hidden;
}
.s4a__bar {
  display: block;
  height: 100%;
  background: var(--gala-dahon);
  border-radius: inherit;
}

.s4a__dueRow {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-top: 4px;
}

.s4a__due {
  font-family: var(--gala-font-ui);
  font-weight: 500;
  font-size: 0.8125rem;
  color: var(--gala-muted);
}

.s4a__bakit {
  color: var(--gala-tinta);
  text-decoration: underline;
}

// Row icons
.s4a__icon {
  width: 32px;
  height: 32px;
  border-radius: 10px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: var(--gala-canvas);
  .ms { font-size: 20px; }
}
.s4a__icon--blue .ms { color: var(--gala-dagat); }
.s4a__icon--red  .ms { color: var(--gala-jeep); }

.s4a__footer { height: 80px; }
</style>
