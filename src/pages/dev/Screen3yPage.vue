<template>
  <!-- Dev-only mirror of design/screens/3y.png. Hardcoded sample.
       Plan stage home — shares shell with 2a/4a/7a. -->
  <main class="s3y">
    <TripHeader
      name="Tropa ng UP"
      back-to="/"
      headline="SIARGAO SUMMER '27"
      meta="Apr 2–6 · 8 going · 38 araw na lang"
    />

    <div class="s3y__stepper">
      <GStageStepper current="plan" />
    </div>

    <!-- Itinerary day-strip hero -->
    <div class="s3y__pad">
      <GHeroCard label="Itinerary" meta="3 of 5 days">
        <div class="days">
          <span v-for="d in dayStrip" :key="d.n" class="day" :class="`day--${d.state}`">
            <span class="day__n">Day {{ d.n }}</span>
            <span class="day__mark" aria-hidden="true">
              <span v-if="d.state === 'done'" class="ms">check</span>
              <span v-else class="day__plus">+</span>
            </span>
          </span>
        </div>
        <div class="s3y__row">
          <span class="s3y__hint"><strong>Day 4</strong> has no stops yet</span>
          <GButton variant="dark" size="sm">Open itinerary</GButton>
        </div>
      </GHeroCard>
    </div>

    <GSectionLabel label="Kailangan ka" meta="2" />

    <div class="s3y__pad">
      <GListCard>
        <GRow
          title="Book van for Day 1 pickup"
          subtitle="Assigned to you · due Mar 20"
          to="/"
          chevron
        >
          <template #avatar>
            <span class="s3y__icon s3y__icon--red">
              <span class="ms" aria-hidden="true">task_alt</span>
            </span>
          </template>
        </GRow>
        <GRow
          title="Pick your room"
          subtitle="Kalinaw Villa · 2 beds left"
          to="/"
          chevron
        >
          <template #avatar>
            <span class="s3y__icon s3y__icon--blue">
              <span class="ms" aria-hidden="true">bed</span>
            </span>
          </template>
        </GRow>
      </GListCard>
    </div>

    <!-- Tile row: Gawain · Rooms · Rides · Docs -->
    <div class="s3y__tiles">
      <router-link
        v-for="tile in tiles"
        :key="tile.key"
        to="/"
        class="tile"
      >
        <span class="ms tile__icon" aria-hidden="true">{{ tile.icon }}</span>
        <span class="tile__label">{{ tile.label }}</span>
        <span class="tile__sub">{{ tile.sub }}</span>
      </router-link>
    </div>

    <div class="s3y__footer" aria-hidden="true" />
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

const dayStrip = [
  { n: 1, state: 'done' as const },
  { n: 2, state: 'done' as const },
  { n: 3, state: 'done' as const },
  { n: 4, state: 'empty' as const },
  { n: 5, state: 'empty' as const }
]

const tiles = [
  { key: 'gawain', icon: 'task_alt',    label: 'Gawain', sub: '2 open'  },
  { key: 'rooms',  icon: 'bed',         label: 'Rooms',  sub: '6 of 8'  },
  { key: 'rides',  icon: 'directions_car', label: 'Rides',  sub: '1 van'   },
  { key: 'docs',   icon: 'folder',      label: 'Docs',   sub: '6 files' }
]
</script>

<style scoped lang="scss">
.s3y {
  background: var(--gala-papel);
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  color: var(--gala-tinta);
}

.s3y__stepper { padding: 10px 18px 6px; }
.s3y__pad { margin: 10px 20px 0; }

// ── Day strip inside the hero ────────────────────────────────────────────
.days {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 6px;
}
.day {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 2px;
  min-height: 56px;
  border-radius: 12px;
  font-family: var(--gala-font-ui);
  font-weight: 700;
  font-size: 0.875rem;
  padding: 6px 4px;
}
.day--done {
  background: var(--gala-tinta);
  color: var(--gala-papel);
  .ms { font-size: 16px; }
}
.day--empty {
  background: transparent;
  color: var(--gala-muted);
  border: 1.5px dashed var(--gala-icon-grey);
  .day__plus {
    font-size: 1rem;
    line-height: 1;
    color: var(--gala-muted);
  }
}
.day__n { font-size: 0.75rem; letter-spacing: 0.01em; }
.day__mark { line-height: 1; }

.s3y__row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-top: 6px;
}
.s3y__hint {
  font-family: var(--gala-font-ui);
  font-weight: 500;
  font-size: 0.9375rem;
  color: var(--gala-tinta);

  strong { font-weight: 700; }
}

// Row icons
.s3y__icon {
  width: 32px;
  height: 32px;
  border-radius: 10px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: var(--gala-canvas);
  .ms { font-size: 20px; }
}
.s3y__icon--blue .ms { color: var(--gala-dagat); }
.s3y__icon--red  .ms { color: var(--gala-jeep); }

// Tile row
.s3y__tiles {
  padding: 16px 20px 0;
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 8px;
}
.tile {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4px;
  padding: 12px 6px;
  background: var(--gala-papel);
  border: 1px solid var(--gala-card-border);
  border-radius: 14px;
  color: var(--gala-tinta);
  text-decoration: none;
  min-height: 80px;

  &:focus-visible {
    outline: 2px solid var(--gala-dagat);
    outline-offset: 2px;
  }
}
.tile__icon {
  font-size: 22px;
  color: var(--gala-tinta);
}
.tile__label {
  font-family: var(--gala-font-ui);
  font-weight: 700;
  font-size: 0.8125rem;
}
.tile__sub {
  font-family: var(--gala-font-ui);
  font-size: 0.75rem;
  color: var(--gala-muted);
}

.s3y__footer { height: 80px; }
</style>
