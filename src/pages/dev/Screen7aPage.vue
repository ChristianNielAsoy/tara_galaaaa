<template>
  <!-- Dev-only mirror of design/screens/7a.png. Hardcoded sample.
       Settle stage — 5 of 6 steps complete, last step before Recap unlocks. -->
  <main class="s7a">
    <TripHeader
      name="Tropa ng UP"
      back-to="/"
      headline="SIARGAO SUMMER '27"
      meta="Back home · closing the books"
    />

    <div class="s7a__stepper">
      <GStageStepper current="settle" />
    </div>

    <!-- Settlement hero -->
    <div class="s7a__pad">
      <GHeroCard label="Settlement" meta="5 of 7 verified">
        <div class="s7a__progress" aria-hidden="true">
          <span class="s7a__bar" :style="{ width: '71%' }" />
        </div>
        <div class="s7a__row">
          <span class="s7a__yourPart">
            Your part: <strong>all paid</strong>
            <span class="ms" aria-hidden="true">check</span>
          </span>
          <GButton variant="outline" size="sm">See all</GButton>
        </div>
      </GHeroCard>
    </div>

    <GSectionLabel label="Closing steps" />

    <div class="s7a__pad">
      <GListCard>
        <GRow
          title="Last call for expenses"
          subtitle="Ended Apr 9 · 3 added"
        >
          <template #avatar>
            <span class="s7a__icon s7a__icon--done">
              <span class="ms" aria-hidden="true">check_circle</span>
            </span>
          </template>
        </GRow>
        <GRow
          title="Final review · until Apr 12"
          subtitle='1 flagged item: "Hindi ako uminom" · Carlo'
        >
          <template #avatar>
            <span class="s7a__icon s7a__icon--current" />
          </template>
          <template #right>
            <GButton variant="dark" size="sm">Resolve</GButton>
          </template>
        </GRow>
        <GRow
          title="Lock balances"
          subtitle="Then trip becomes read-only"
        >
          <template #avatar>
            <span class="s7a__icon s7a__icon--pending">
              <span class="ms" aria-hidden="true">lock</span>
            </span>
          </template>
        </GRow>
      </GListCard>
    </div>

    <div class="s7a__pad s7a__pad--spaced">
      <GNote tone="warning" icon="auto_awesome">
        Recap unlocks when everyone is settled. 2 transfers left.
      </GNote>
    </div>

    <div class="s7a__footer" aria-hidden="true" />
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
import GNote from '@/components/g/GNote.vue'
</script>

<style scoped lang="scss">
.s7a {
  background: var(--gala-papel);
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  color: var(--gala-tinta);
}

.s7a__stepper { padding: 10px 18px 6px; }
.s7a__pad { margin: 10px 20px 0; }
.s7a__pad--spaced { margin-top: 12px; }

.s7a__progress {
  height: 10px;
  border-radius: 999px;
  background: var(--gala-canvas);
  overflow: hidden;
}
.s7a__bar {
  display: block;
  height: 100%;
  background: var(--gala-dahon);
  border-radius: inherit;
}

.s7a__row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-top: 4px;
}

.s7a__yourPart {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-family: var(--gala-font-ui);
  font-weight: 500;
  font-size: 0.9375rem;
  color: var(--gala-tinta);

  strong { font-weight: 700; }
  .ms { font-size: 16px; color: var(--gala-dahon-text); }
}

// Row icons for each closing step
.s7a__icon {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  .ms { font-size: 22px; }
}
.s7a__icon--done {
  background: #DDF0E4;
  .ms { color: var(--gala-dahon-text); }
}
.s7a__icon--current {
  background: var(--gala-araw);
  box-shadow: inset 0 0 0 1.5px var(--gala-tinta);
}
.s7a__icon--pending {
  background: var(--gala-canvas);
  .ms { color: var(--gala-muted); }
}

.s7a__footer { height: 80px; }
</style>
