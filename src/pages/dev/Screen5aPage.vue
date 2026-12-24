<template>
  <!-- Dev-only mirror of design/screens/5a.png. Hardcoded sample.
       Today ("Go" stage) home — the page people use all day on the trip.
       Headline is the next stop ("Island hopping"), not the destination. -->
  <main class="s5a">
    <TripHeader
      name="Tropa ng UP"
      back-to="/"
      eyebrow="Day 2 of 5 · Sat Apr 3 · 29° · sunset 6:02"
      headline="Island hopping"
      meta="9:00 AM · Guyam pier"
    />

    <!-- Leave-by countdown hero -->
    <div class="s5a__pad">
      <GHeroCard>
        <template #label>
          <span class="s5a__leaveLabel">Leave by 8:40</span>
        </template>
        <template #meta>
          <span class="s5a__mode" aria-hidden="true">
            <span class="ms">directions_bus</span>
          </span>
        </template>
        <div class="s5a__leaveRow">
          <span class="s5a__countdown">12 min</span>
          <div class="s5a__modeText">
            <span>Tricycle · 15 min</span>
            <span class="s5a__modeFare">~₱60 each</span>
          </div>
        </div>
      </GHeroCard>
    </div>

    <!-- Kumpleto na ba? roll-call -->
    <div class="s5a__pad s5a__pad--spaced">
      <GListCard>
        <div class="roll">
          <div class="roll__head">
            <h3 class="roll__title">Kumpleto na ba?</h3>
            <span class="roll__count">6/8 here</span>
          </div>
          <div class="roll__avatars" aria-hidden="true">
            <span
              v-for="m in members"
              :key="m.id"
              class="roll__dot"
              :class="`roll__dot--${m.state}`"
            >{{ m.id }}</span>
          </div>
          <p class="roll__status">Carlo +10 min · Enzo on the way, 6 min</p>
        </div>
      </GListCard>
    </div>

    <!-- My own status segment -->
    <div class="s5a__pad s5a__pad--spaced">
      <GSegment
        v-model="myStatus"
        :options="[
          { value: 'omw',   label: 'On my way' },
          { value: 'late',  label: '+15 late' },
          { value: 'here',  label: 'Check in' }
        ]"
        :ariaLabel="'My status'"
      />
    </div>

    <GSectionLabel label="Later today" />

    <div class="s5a__pad">
      <GListCard>
        <GRow
          title="Lunch · Daku Island"
          subtitle="Pre-order locks 11:00 · 5/8 picked"
        >
          <template #avatar>
            <span class="s5a__time">12:30</span>
          </template>
        </GRow>
        <GRow title="Naked Island">
          <template #avatar>
            <span class="s5a__time">3:00</span>
          </template>
          <template #right>
            <span class="s5a__warn">Rain 60% · Plan B ready</span>
          </template>
        </GRow>
      </GListCard>
    </div>

    <div class="s5a__footer" aria-hidden="true" />
  </main>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import TripHeader from '@/components/TripHeader.vue'
import GHeroCard from '@/components/g/GHeroCard.vue'
import GSegment from '@/components/g/GSegment.vue'
import GSectionLabel from '@/components/g/GSectionLabel.vue'
import GListCard from '@/components/g/GListCard.vue'
import GRow from '@/components/g/GRow.vue'

const myStatus = ref<string>('omw')

// state='here' → solid green badge, state='late' → dashed outline in jeep red.
const members = [
  { id: 'BS', state: 'here' as const },
  { id: 'MG', state: 'here' as const },
  { id: 'JO', state: 'here' as const },
  { id: 'PI', state: 'here' as const },
  { id: 'KT', state: 'here' as const },
  { id: 'RF', state: 'here' as const },
  { id: 'CR', state: 'late' as const },
  { id: 'EN', state: 'late' as const }
]
</script>

<style scoped lang="scss">
.s5a {
  background: var(--gala-papel);
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  color: var(--gala-tinta);
}

.s5a__pad { margin: 10px 20px 0; }
.s5a__pad--spaced { margin-top: 12px; }

// ── Leave-by hero ─────────────────────────────────────────────────────────
.s5a__leaveLabel {
  font-family: var(--gala-font-ui);
  font-weight: 700;
  font-size: 0.75rem;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--gala-jeep);
}
.s5a__leaveRow {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
}
.s5a__countdown {
  font-family: var(--gala-font-title);
  font-weight: 800;
  font-size: 2.375rem;
  letter-spacing: -0.03em;
  line-height: 1;
  color: var(--gala-tinta);
}
.s5a__mode {
  display: inline-flex;
  align-items: center;
  .ms { font-size: 24px; color: var(--gala-tinta); }
}
.s5a__modeText {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 2px;
  font-family: var(--gala-font-ui);
  font-weight: 600;
  font-size: 0.9375rem;
  color: var(--gala-tinta);
}
.s5a__modeFare {
  font-weight: 500;
  color: var(--gala-muted);
}

// ── Roll-call ────────────────────────────────────────────────────────────
.roll {
  padding: 12px 2px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.roll__head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 10px;
}
.roll__title {
  margin: 0;
  font-family: var(--gala-font-ui);
  font-weight: 700;
  font-size: 1rem;
  color: var(--gala-tinta);
}
.roll__count {
  font-family: var(--gala-font-ui);
  font-weight: 700;
  font-size: 0.9375rem;
  color: var(--gala-tinta);
}
.roll__avatars {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}
.roll__dot {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-family: var(--gala-font-ui);
  font-weight: 700;
  font-size: 0.75rem;
}
.roll__dot--here {
  background: var(--gala-dahon);
  color: #fff;
}
.roll__dot--late {
  background: transparent;
  color: var(--gala-jeep);
  border: 1.5px dashed var(--gala-jeep);
}
.roll__status {
  margin: 0;
  font-family: var(--gala-font-ui);
  font-weight: 500;
  font-size: 0.875rem;
  color: var(--gala-muted);
}

// ── Later today rows ─────────────────────────────────────────────────────
.s5a__time {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-family: var(--gala-font-money); // Plex Mono for time
  font-weight: 600;
  font-size: 0.9375rem;
  color: var(--gala-muted);
  min-width: 42px;
}
.s5a__warn {
  font-family: var(--gala-font-ui);
  font-weight: 500;
  font-size: 0.8125rem;
  color: var(--gala-danger-text);
  text-align: right;
}

.s5a__footer { height: 80px; }
</style>
