<template>
  <!-- Dev-only mirror of design/screens/3z.png. Trip home, Plan stage,
       nothing planned. Same shell as 3y but every surface is empty. -->
  <main class="s3z">
    <TripHeader
      name="Tropa ng UP"
      back-to="/"
      headline="SIARGAO SUMMER '27"
      meta="Apr 2–6 · 8 going · 38 araw na lang"
    />

    <div class="s3z__stepper">
      <GStageStepper current="plan" />
    </div>

    <!-- Itinerary hero (nothing planned yet) -->
    <div class="s3z__pad">
      <GHeroCard label="Itinerary" meta="0 of 5 days">
        <div class="days">
          <span v-for="n in 5" :key="n" class="day day--empty">
            <span class="day__n">Day {{ n }}</span>
            <span class="day__plus">+</span>
          </span>
        </div>
        <p class="s3z__hint">
          Locked na ang dates. Start with one stop, kahit lunch lang.
        </p>
        <GButton variant="red" icon-left="add">Add the first stop</GButton>
      </GHeroCard>
    </div>

    <GSectionLabel label="Kailangan ka" meta="1" />

    <div class="s3z__pad">
      <GListCard>
        <GRow
          title="Set up ambagan"
          subtitle="How much each person puts in"
          to="/"
          chevron
        >
          <template #avatar>
            <span class="s3z__icon">
              <span class="ms" aria-hidden="true">savings</span>
            </span>
          </template>
        </GRow>
      </GListCard>
    </div>

    <!-- Tile row with Add instead of counts -->
    <div class="s3z__tiles">
      <button v-for="tile in tiles" :key="tile.key" type="button" class="tile">
        <span class="ms tile__icon" aria-hidden="true">{{ tile.icon }}</span>
        <span class="tile__label">{{ tile.label }}</span>
        <span class="tile__sub">Add</span>
      </button>
    </div>

    <div class="s3z__footer" aria-hidden="true" />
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

const tiles = [
  { key: 'gawain', icon: 'task_alt',       label: 'Gawain' },
  { key: 'rooms',  icon: 'bed',            label: 'Rooms'  },
  { key: 'rides',  icon: 'directions_car', label: 'Rides'  },
  { key: 'docs',   icon: 'folder',         label: 'Docs'   }
]
</script>

<style scoped lang="scss">
.s3z {
  background: var(--gala-papel);
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  color: var(--gala-tinta);
}

.s3z__stepper { padding: 10px 18px 6px; }
.s3z__pad { margin: 10px 20px 0; }

// Day strip — all empty variant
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
  padding: 6px 4px;
  font-family: var(--gala-font-ui);
  font-weight: 700;
  font-size: 0.875rem;
}
.day--empty {
  background: transparent;
  color: var(--gala-muted);
  border: 1.5px dashed var(--gala-icon-grey);
}
.day__plus { font-size: 1rem; line-height: 1; }
.day__n { font-size: 0.75rem; letter-spacing: 0.01em; }

.s3z__hint {
  margin: 8px 0 4px;
  font-family: var(--gala-font-ui);
  font-weight: 500;
  font-size: 0.9375rem;
  line-height: 1.4;
  color: var(--gala-tinta);
}
.s3z :deep(.g-hero .g-btn) { width: 100%; }

.s3z__icon {
  width: 32px;
  height: 32px;
  border-radius: 10px;
  background: var(--gala-canvas);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  .ms { font-size: 20px; color: var(--gala-dahon-text); }
}

.s3z__tiles {
  padding: 16px 20px 0;
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 8px;
}
.tile {
  all: unset;
  min-height: 80px;
  padding: 12px 6px;
  background: var(--gala-papel);
  border: 1px solid var(--gala-card-border);
  border-radius: 14px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4px;
  cursor: pointer;
  color: var(--gala-tinta);

  &:focus-visible {
    outline: 2px solid var(--gala-dagat);
    outline-offset: 2px;
  }
}
.tile__icon { font-size: 22px; color: var(--gala-tinta); }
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

.s3z__footer { height: 80px; }
</style>
