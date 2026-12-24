<template>
  <!-- Dev-only mirror of design/screens/3a.png. Hardcoded sample.
       Itinerary with legs — Day 2 of Siargao trip. Timeline lives in a
       separate ItineraryTimeline component so later stop-detail / stop-menu
       screens (3f / 3o) can reuse it. -->
  <main class="s3a">
    <!-- Top bar: back + Itinerary + Import + Stop. GTopBar pattern. -->
    <GTopBar title="Itinerary" back-to="/">
      <template #action>
        <GButton variant="outline" size="sm">Import</GButton>
        <GButton variant="dark" size="sm" icon-left="add">Stop</GButton>
      </template>
    </GTopBar>

    <!-- Day tabs: horizontally scrollable, Day 2 active. -->
    <nav class="s3a__days" aria-label="Pick a day">
      <button
        v-for="d in days"
        :key="d.n"
        type="button"
        class="dayTab"
        :class="{ 'dayTab--active': d.active }"
        :aria-current="d.active ? 'true' : undefined"
      >
        <span class="dayTab__n">Day {{ d.n }}</span>
        <span class="dayTab__date">{{ d.date }}</span>
      </button>
    </nav>

    <!-- "N changes since you last looked" banner. -->
    <div class="s3a__pad">
      <GNote tone="warning" icon="history">
        3 changes since you last looked
        <a href="#" class="s3a__changesLink">See what changed</a>
      </GNote>
    </div>

    <!-- Timeline -->
    <div class="s3a__timeline">
      <ItineraryTimeline :stops="stops" :legs="legs" />
    </div>

    <div class="s3a__footer" aria-hidden="true" />
  </main>
</template>

<script setup lang="ts">
import GTopBar from '@/components/g/GTopBar.vue'
import GButton from '@/components/g/GButton.vue'
import GNote from '@/components/g/GNote.vue'
import ItineraryTimeline, {
  type ItineraryStop,
  type ItineraryLeg
} from '@/components/plan/ItineraryTimeline.vue'

const days = [
  { n: 1, date: 'Apr 2', active: false },
  { n: 2, date: 'Apr 3', active: true },
  { n: 3, date: 'Apr 4', active: false },
  { n: 4, date: 'Apr 5', active: false },
  { n: 5, date: 'Apr 6', active: false }
]

const stops: ItineraryStop[] = [
  {
    time: '9:00',
    title: 'Guyam pier',
    subtitle: 'Island hopping · ₱1,500/boat',
    status: 'Open 6:00 AM – 4:00 PM · you arrive 9:00',
    statusTone: 'open'
  },
  {
    time: '12:30',
    title: 'Daku Island',
    subtitle: 'Lunch · menu attached'
  },
  {
    time: '3:00',
    title: 'Naked Island',
    warning: 'Rain 60% · Plan B: Magpupungko'
  },
  {
    time: '7:00',
    title: 'Kermit',
    subtitle: 'Dinner · won the vote',
    hasMenu: true
  }
]

const legs: ItineraryLeg[] = [
  { icon: 'directions_bus', text: 'Tricycle · 15 min · ~₱60 each · Ride at GL plaza' },
  { icon: 'sailing',        text: 'Bangka · 20 min · Included in boat rental' },
  { icon: 'directions_walk',text: 'Walk · 8 min · 600 m' }
]
</script>

<style scoped lang="scss">
.s3a {
  background: var(--gala-papel);
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  color: var(--gala-tinta);
}

// GTopBar action slot holds two GButtons side by side.
:deep(.g-topbar__action) { gap: 8px; }

// ── Day tabs ─────────────────────────────────────────────────────────────
.s3a__days {
  display: flex;
  gap: 8px;
  padding: 10px 16px 0;
  overflow-x: auto;
  scrollbar-width: none;
  &::-webkit-scrollbar { display: none; }
}
.dayTab {
  all: unset;
  min-width: 68px;
  min-height: 56px;
  padding: 8px 14px;
  border-radius: 14px;
  background: #fff;
  border: 1px solid var(--gala-card-border);
  display: inline-flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 2px;
  cursor: pointer;
  font-family: var(--gala-font-ui);
  -webkit-tap-highlight-color: transparent;

  &:focus-visible {
    outline: 2px solid var(--gala-dagat);
    outline-offset: 2px;
  }
}
.dayTab--active {
  background: var(--gala-tinta);
  color: var(--gala-papel);
  border-color: var(--gala-tinta);
}
.dayTab__n { font-weight: 700; font-size: 0.9375rem; }
.dayTab__date { font-weight: 500; font-size: 0.8125rem; color: inherit; opacity: 0.75; }

// ── Change banner link sits inline inside GNote ──────────────────────────
.s3a__pad { margin: 12px 20px 0; }
.s3a__changesLink {
  display: inline-block;
  margin-left: 6px;
  color: inherit;
  font-weight: 700;
  text-decoration: underline;
}

// ── Timeline wrapper ─────────────────────────────────────────────────────
.s3a__timeline { padding: 10px 16px 0; }
.s3a__footer { height: 80px; }
</style>
