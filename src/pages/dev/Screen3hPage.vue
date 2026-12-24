<template>
  <!-- Dev-only mirror of design/screens/3h.png.
       Stay & rides — Rides tab. -->
  <main class="s3h">
    <header class="s3h__top">
      <span class="ms" aria-hidden="true">arrow_back</span>
      <h1 class="s3h__title">Stay & rides</h1>
    </header>

    <!-- Tabs: Rooms / Rides -->
    <div class="s3h__pad s3h__pad--tabs">
      <GSegment
        v-model="tab"
        :options="tabs"
        aria-label="Stay type"
        variant="light"
      />
    </div>

    <!-- Vehicle notable card with seat grid -->
    <div class="s3h__pad s3h__pad--spaced">
      <div class="s3h__van">
        <div class="s3h__vanHead">
          <span class="s3h__vanLabel">Van 1 · Kuya Jun</span>
          <span class="s3h__vanSeats">7/10 seats</span>
        </div>
        <div class="s3h__grid">
          <div class="s3h__seat s3h__seat--driver">
            <span class="ms" aria-hidden="true">airline_seat_recline_normal</span>
          </div>
          <span class="s3h__seat s3h__seat--on">BS</span>
          <span class="s3h__seat s3h__seat--on">JO</span>
          <span class="s3h__seat s3h__seat--on">PI</span>
          <span class="s3h__seat s3h__seat--on">KT</span>
          <span class="s3h__seat s3h__seat--on">MG</span>
          <span class="s3h__seat s3h__seat--on">CR</span>
          <span class="s3h__seat s3h__seat--empty" aria-hidden="true" />
          <span class="s3h__seat s3h__seat--empty" aria-hidden="true" />
          <span class="s3h__seat s3h__seat--empty" aria-hidden="true" />
        </div>
        <p class="s3h__vanSub">Bags in back · 1 surfboard</p>
      </div>
    </div>

    <!-- Pickup order -->
    <GSectionLabel label="Pickup order · Apr 2" />
    <div class="s3h__pad">
      <GListCard>
        <GRow title="IAO Airport" subtitle="All 7 · 8:30 AM">
          <template #avatar>
            <span class="s3h__num">1</span>
          </template>
          <template #right>
            <span class="s3h__mono">8:30</span>
          </template>
        </GRow>
        <GRow title="Palengke stop" subtitle="Groceries · 20 min">
          <template #avatar>
            <span class="s3h__num">2</span>
          </template>
          <template #right>
            <span class="s3h__mono">9:40</span>
          </template>
        </GRow>
        <GRow title="Kalinaw Villa" subtitle="Check-in 2 PM, early drop OK">
          <template #avatar>
            <span class="s3h__num s3h__num--pending">3</span>
          </template>
          <template #right>
            <span class="s3h__mono">10:30</span>
          </template>
        </GRow>
      </GListCard>
    </div>

    <!-- Gas & toll note -->
    <div class="s3h__pad s3h__pad--spaced">
      <div class="s3h__gas">
        <span class="ms s3h__gasIcon" aria-hidden="true">local_gas_station</span>
        <span class="s3h__gasText">
          Gas & toll on Van 1 split among its 7 riders only.
        </span>
      </div>
    </div>

    <div class="s3h__footer" aria-hidden="true" />
  </main>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import GSegment from '@/components/g/GSegment.vue'
import GSectionLabel from '@/components/g/GSectionLabel.vue'
import GListCard from '@/components/g/GListCard.vue'
import GRow from '@/components/g/GRow.vue'

const tab = ref<'rooms' | 'rides'>('rides')
const tabs = [
  { value: 'rooms', label: 'Rooms' },
  { value: 'rides', label: 'Rides' }
]
</script>

<style scoped lang="scss">
.s3h {
  background: var(--gala-papel);
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  color: var(--gala-tinta);
}

.s3h__top {
  padding: 12px 20px 0;
  display: flex;
  align-items: center;
  gap: 10px;

  .ms { font-size: 24px; color: var(--gala-tinta); }
}
.s3h__title {
  margin: 0;
  flex: 1;
  min-width: 0;
  font-family: var(--gala-font-ui);
  font-weight: 700;
  font-size: 0.9375rem;
  color: var(--gala-tinta);
}

.s3h__pad { padding: 0 20px; }
.s3h__pad--tabs { margin-top: 14px; }
.s3h__pad--spaced { margin-top: 12px; }

// Van notable card
.s3h__van {
  background: #fff;
  border: 1.5px solid var(--gala-tinta);
  border-radius: 16px;
  box-shadow: 3px 3px 0 var(--gala-araw);
  padding: 14px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.s3h__vanHead {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: 8px;
}
.s3h__vanLabel {
  font-family: var(--gala-font-ui);
  font-weight: 700;
  font-size: 0.75rem;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--gala-muted);
}
.s3h__vanSeats {
  font-family: var(--gala-font-mono);
  font-weight: 600;
  font-size: 0.8125rem;
  color: var(--gala-tinta);
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}
.s3h__vanSub {
  margin: 0;
  font-family: var(--gala-font-ui);
  font-weight: 500;
  font-size: 0.75rem;
  line-height: 1.4;
  color: var(--gala-muted);
}

// Seat grid
.s3h__grid {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 6px;
}
.s3h__seat {
  height: 34px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: var(--gala-font-ui);
  font-weight: 700;
  font-size: 0.75rem;
  box-sizing: border-box;

  .ms { font-size: 18px; color: inherit; }
}
.s3h__seat--driver {
  background: var(--gala-tinta);
  color: var(--gala-papel);
}
.s3h__seat--on {
  background: #FDF0CC;
  border: 1px solid var(--gala-araw);
  color: var(--gala-tinta);
}
.s3h__seat--empty { border: 1.5px dashed #D8CDB6; }

// Pickup number badges
.s3h__num {
  width: 22px;
  height: 22px;
  border-radius: 50%;
  background: var(--gala-tinta);
  color: var(--gala-papel);
  font-family: var(--gala-font-ui);
  font-weight: 800;
  font-size: 0.75rem;
  display: flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
}
.s3h__num--pending {
  background: #fff;
  border: 1.5px solid var(--gala-tinta);
  color: var(--gala-tinta);
}

.s3h__mono {
  font-family: var(--gala-font-mono);
  font-weight: 600;
  font-size: 0.8125rem;
  color: var(--gala-tinta);
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}

// Gas note
.s3h__gas {
  padding: 10px 12px;
  border-radius: 12px;
  background: #F1EADB;
  display: flex;
  gap: 8px;
  align-items: center;
  font-family: var(--gala-font-ui);
  font-weight: 500;
  font-size: 0.75rem;
  line-height: 1.4;
  color: #4A453D;
}
.s3h__gasIcon { font-size: 18px; color: inherit; flex: none; }
.s3h__gasText { flex: 1; min-width: 0; }

.s3h__footer { height: 80px; }
</style>
