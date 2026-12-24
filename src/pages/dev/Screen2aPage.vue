<template>
  <!-- Dev-only mirror of design/screens/2a.png. Hardcoded sample.
       Sets the shell pattern (TripHeader expanded + GStageStepper) that
       1.3 (4a Collect) and 1.4 (7a Settle) will reuse. -->
  <main class="s2a">
    <TripHeader
      name="Office Tropa"
      back-to="/"
      headline="BAGUIO WEEKEND"
      meta="Office Tropa · 9 invited · dates TBD"
    />

    <div class="s2a__stepper">
      <GStageStepper current="decide" />
    </div>

    <!-- Voting hero — PICK DATES. Custom calendar grid lives inside a
         slotted GHeroCard so the ink border + yellow offset shadow still
         frame the main action for the screen. -->
    <div class="s2a__pad">
      <GHeroCard label="Pick dates · closes Fri" meta="7/9 answered">
        <div class="cal">
          <div class="cal__row cal__row--head" aria-hidden="true">
            <span v-for="d in ['M','T','W','T','F','S','S']" :key="d">{{ d }}</span>
          </div>
          <div class="cal__row">
            <span v-for="day in [10,11,12,13]" :key="day" class="cal__cell">{{ day }}</span>
            <span class="cal__cell cal__cell--picked">14</span>
            <span class="cal__cell cal__cell--picked">15</span>
            <span class="cal__cell cal__cell--picked">16</span>
          </div>
          <div class="cal__row">
            <span v-for="day in [17,18,19,20]" :key="day" class="cal__cell">{{ day }}</span>
            <span class="cal__cell cal__cell--locked">21</span>
            <span class="cal__cell cal__cell--locked">22</span>
            <span class="cal__cell cal__cell--locked">23</span>
          </div>
        </div>
        <div class="s2a__calFoot">
          <span class="s2a__calCaption">
            <strong>May 22–24</strong> works for 9/9
          </span>
          <GButton variant="dark" size="sm">Lock dates</GButton>
        </div>
      </GHeroCard>
    </div>

    <GSectionLabel label="Kailangan ka" />

    <div class="s2a__pad">
      <GListCard>
        <GRow
          title="Vote: Where to stay"
          subtitle="4 options · ranked vote"
          to="/"
          chevron
        >
          <template #avatar>
            <span class="s2a__icon s2a__icon--blue">
              <span class="ms" aria-hidden="true">ballot</span>
            </span>
          </template>
        </GRow>
        <GRow
          title="Private budget check"
          subtitle="Only the range is shown, never names"
        >
          <template #avatar>
            <span class="s2a__icon s2a__icon--green">
              <span class="ms" aria-hidden="true">lock</span>
            </span>
          </template>
          <template #right>
            <GButton variant="outline" size="sm">Answer</GButton>
          </template>
        </GRow>
      </GListCard>
    </div>

    <div class="s2a__pad s2a__pad--spaced">
      <GNote tone="info" icon="savings">
        Group comfort range: <strong>₱4k–6k per head</strong> (7 answered)
      </GNote>
    </div>

    <div class="s2a__footer" aria-hidden="true" />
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
.s2a {
  background: var(--gala-papel);
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  color: var(--gala-tinta);
}

.s2a__stepper { padding: 10px 18px 6px; }
.s2a__pad { margin: 10px 20px 0; }
.s2a__pad--spaced { margin-top: 12px; }

// ── Date-picker grid inside the hero card ────────────────────────────────
.cal {
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin-top: 4px;
}
.cal__row {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 6px;
}
.cal__row--head span {
  text-align: center;
  font-family: var(--gala-font-ui);
  font-weight: 600;
  font-size: 0.75rem;
  color: var(--gala-muted);
}
.cal__cell {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 44px;
  border-radius: 10px;
  background: #ECE6D8;
  color: var(--gala-tinta);
  font-family: var(--gala-font-ui);
  font-weight: 700;
  font-size: 0.9375rem;
  line-height: 1;
}
// days pre-picked by members (muted gold-brown tint)
.cal__cell--picked {
  background: #8A8170;
  color: var(--gala-papel);
}
// the locked winner row (ink pill)
.cal__cell--locked {
  background: var(--gala-tinta);
  color: var(--gala-papel);
}

.s2a__calFoot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-top: 8px;
}
.s2a__calCaption {
  font-family: var(--gala-font-ui);
  font-size: 0.9375rem;
  color: var(--gala-tinta);

  strong { font-weight: 700; }
}

// ── List row icons ───────────────────────────────────────────────────────
.s2a__icon {
  width: 32px;
  height: 32px;
  border-radius: 10px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: var(--gala-canvas);

  .ms { font-size: 20px; }
}
.s2a__icon--blue  { .ms { color: var(--gala-dagat); } }
.s2a__icon--green { .ms { color: var(--gala-dahon-text); } }

.s2a__footer { height: 80px; }
</style>
