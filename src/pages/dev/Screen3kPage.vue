<template>
  <!-- Dev-only mirror of design/screens/3k.png.
       Attendance · who's there which days — gantt-style day grid. -->
  <main class="s3k">
    <header class="s3k__top">
      <span class="ms" aria-hidden="true">arrow_back</span>
      <h1 class="s3k__title">Who’s there when</h1>
    </header>

    <!-- Day grid -->
    <div class="s3k__pad s3k__pad--grid">
      <div class="s3k__grid">
        <span class="s3k__corner" aria-hidden="true" />
        <span class="s3k__dh">Apr 2</span>
        <span class="s3k__dh">3</span>
        <span class="s3k__dh">4</span>
        <span class="s3k__dh">5</span>
        <span class="s3k__dh">6</span>

        <template v-for="row in rows" :key="row.name">
          <span class="s3k__name">{{ row.name }}</span>
          <span
            v-for="(cell, i) in row.cells"
            :key="`${row.name}-${i}`"
            class="s3k__cell"
            :class="[`s3k__cell--${cell.tone}`, cell.radius]"
            aria-hidden="true"
          />
        </template>
      </div>
    </div>

    <!-- Legend -->
    <div class="s3k__pad s3k__legend">
      <span class="s3k__lg">
        <span class="s3k__dot s3k__dot--full" aria-hidden="true" />
        Full trip
      </span>
      <span class="s3k__lg">
        <span class="s3k__dot s3k__dot--partial" aria-hidden="true" />
        Partial
      </span>
    </div>

    <!-- What this changes -->
    <GSectionLabel label="What this changes" />
    <div class="s3k__pad">
      <GListCard>
        <GRow title="Enzo pays 3 of 4 nights" subtitle="Villa split by nights">
          <template #avatar>
            <span class="ms s3k__icon" aria-hidden="true">bed</span>
          </template>
          <template #right>
            <span class="s3k__mono">₱2,105</span>
          </template>
        </GRow>
        <GRow title="Day 1–2 meals skip Enzo" subtitle="Present defaults from dates">
          <template #avatar>
            <span class="ms s3k__icon" aria-hidden="true">restaurant</span>
          </template>
        </GRow>
        <GRow title="Kat leaves Apr 4" subtitle="Own ferry ticket, not shared">
          <template #avatar>
            <span class="ms s3k__icon" aria-hidden="true">directions_boat</span>
          </template>
        </GRow>
      </GListCard>
    </div>

    <div class="s3k__footer" aria-hidden="true" />
  </main>
</template>

<script setup lang="ts">
import GSectionLabel from '@/components/g/GSectionLabel.vue'
import GListCard from '@/components/g/GListCard.vue'
import GRow from '@/components/g/GRow.vue'

type Tone = 'full' | 'partial' | 'absent'
type Radius = 'start' | 'middle' | 'end' | 'solo' | ''

type Row = { name: string; cells: { tone: Tone; radius: Radius }[] }

// Each row is 5 days (Apr 2–6). Radius controls corner rounding so a
// contiguous band shows as one continuous pill.
const rows: Row[] = [
  { name: 'Bea', cells: fullSpan() },
  { name: 'Migs', cells: fullSpan() },
  { name: 'Joanna', cells: fullSpan() },
  {
    name: 'Enzo',
    cells: [
      { tone: 'absent', radius: 'solo' },
      { tone: 'absent', radius: 'start' },
      { tone: 'partial', radius: 'start' },
      { tone: 'partial', radius: 'middle' },
      { tone: 'partial', radius: 'end' }
    ]
  },
  {
    name: 'Carlo',
    cells: [
      { tone: 'partial', radius: 'start' },
      { tone: 'partial', radius: 'middle' },
      { tone: 'partial', radius: 'middle' },
      { tone: 'partial', radius: 'end' },
      { tone: 'absent', radius: 'end' }
    ]
  },
  {
    name: 'Kat',
    cells: [
      { tone: 'partial', radius: 'start' },
      { tone: 'partial', radius: 'middle' },
      { tone: 'partial', radius: 'end' },
      { tone: 'absent', radius: 'end' },
      { tone: 'absent', radius: 'solo' }
    ]
  }
]

function fullSpan(): { tone: Tone; radius: Radius }[] {
  return [
    { tone: 'full', radius: 'start' },
    { tone: 'full', radius: 'middle' },
    { tone: 'full', radius: 'middle' },
    { tone: 'full', radius: 'middle' },
    { tone: 'full', radius: 'end' }
  ]
}
</script>

<style scoped lang="scss">
.s3k {
  background: var(--gala-papel);
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  color: var(--gala-tinta);
}

.s3k__top {
  padding: 12px 20px 0;
  display: flex;
  align-items: center;
  gap: 10px;

  .ms { font-size: 24px; color: var(--gala-tinta); }
}
.s3k__title {
  margin: 0;
  flex: 1;
  min-width: 0;
  font-family: var(--gala-font-ui);
  font-weight: 700;
  font-size: 0.9375rem;
  color: var(--gala-tinta);
}

.s3k__pad { padding: 0 20px; }
.s3k__pad--grid { margin-top: 14px; }

// Day grid
.s3k__grid {
  display: grid;
  grid-template-columns: 90px repeat(5, 1fr);
  gap: 4px;
  align-items: center;
}
.s3k__corner { height: 20px; }
.s3k__dh {
  text-align: center;
  font-family: var(--gala-font-ui);
  font-weight: 700;
  font-size: 0.75rem;
  color: var(--gala-muted);
}
.s3k__name {
  font-family: var(--gala-font-ui);
  font-weight: 600;
  font-size: 0.8125rem;
  color: var(--gala-tinta);
}

.s3k__cell {
  height: 30px;
  border-radius: 0;
}
.s3k__cell--full { background: var(--gala-tinta); }
.s3k__cell--partial { background: var(--gala-araw); }
.s3k__cell--absent { background: #F1EADB; }

.start { border-radius: 8px 0 0 8px; }
.middle { border-radius: 0; }
.end { border-radius: 0 8px 8px 0; }
.solo { border-radius: 8px; }

// Legend
.s3k__legend {
  display: flex;
  gap: 14px;
  padding-top: 12px;
  font-family: var(--gala-font-ui);
  font-weight: 600;
  font-size: 0.75rem;
}
.s3k__lg {
  display: flex;
  gap: 6px;
  align-items: center;
}
.s3k__dot {
  width: 14px;
  height: 14px;
  border-radius: 4px;
  display: inline-block;
}
.s3k__dot--full { background: var(--gala-tinta); }
.s3k__dot--partial { background: var(--gala-araw); }

.s3k__icon { font-size: 20px; color: var(--gala-muted); }
.s3k__mono {
  font-family: var(--gala-font-mono);
  font-weight: 600;
  font-size: 0.8125rem;
  color: var(--gala-tinta);
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}

.s3k__footer { height: 80px; }
</style>
