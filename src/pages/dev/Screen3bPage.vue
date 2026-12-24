<template>
  <!-- Dev-only mirror of design/screens/3b.png.
       Tasks, docs, packing (organizer view) — Gawain tab. -->
  <main class="s3b">
    <header class="s3b__top">
      <span class="ms" aria-hidden="true">arrow_back</span>
      <h1 class="s3b__title">Gawain</h1>
      <span class="s3b__role">Organizer</span>
    </header>

    <!-- Tabs: Tasks / Docs / Packing -->
    <div class="s3b__pad s3b__pad--tabs">
      <GSegment
        v-model="tab"
        :options="tabs"
        aria-label="Gawain view"
        variant="light"
      />
    </div>

    <!-- Unassigned -->
    <GSectionLabel label="Unassigned · 2" />
    <div class="s3b__pad">
      <GListCard>
        <GRow title="Book van for Day 1 pickup" subtitle="Due Mar 20">
          <template #avatar>
            <span class="ms s3b__check" aria-hidden="true">radio_button_unchecked</span>
          </template>
          <template #right>
            <button type="button" class="s3b__assign">Assign</button>
          </template>
        </GRow>
        <GRow title="Buy sunblock + dry bags" subtitle="Linked to shopping list">
          <template #avatar>
            <span class="ms s3b__check" aria-hidden="true">radio_button_unchecked</span>
          </template>
          <template #right>
            <button type="button" class="s3b__assign">Assign</button>
          </template>
        </GRow>
      </GListCard>
    </div>

    <!-- In progress -->
    <GSectionLabel label="In progress" />
    <div class="s3b__pad">
      <GListCard>
        <GRow title="Book Kermit dinner, 8 pax" subtitle="Joanna · due Mar 28">
          <template #avatar>
            <span class="s3b__av s3b__av--green">JO</span>
          </template>
          <template #right>
            <span class="s3b__mono">2d</span>
          </template>
        </GRow>
        <GRow title="Island hopping operator" subtitle="Pia · comparing 3 options">
          <template #avatar>
            <span class="s3b__av s3b__av--blue">PI</span>
          </template>
          <template #right>
            <span class="s3b__mono">5d</span>
          </template>
        </GRow>
        <GRow title="Book ferry Dapa → Surigao" subtitle="Bea · done">
          <template #avatar>
            <span class="s3b__av s3b__av--gold">BS</span>
          </template>
          <template #right>
            <span class="ms s3b__done" aria-hidden="true">check_circle</span>
          </template>
        </GRow>
      </GListCard>
    </div>

    <!-- Docs · eTravel -->
    <GSectionLabel label="Docs · eTravel" />
    <div class="s3b__pad">
      <GListCard>
        <GRow title="3 members not registered" subtitle="Gala reminds them Mar 30 and Apr 1">
          <template #avatar>
            <span class="ms s3b__badge" aria-hidden="true">badge</span>
          </template>
          <template #right>
            <button type="button" class="s3b__view">View</button>
          </template>
        </GRow>
      </GListCard>
    </div>

    <div class="s3b__footer" aria-hidden="true" />
  </main>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import GSegment from '@/components/g/GSegment.vue'
import GSectionLabel from '@/components/g/GSectionLabel.vue'
import GListCard from '@/components/g/GListCard.vue'
import GRow from '@/components/g/GRow.vue'

const tab = ref<'tasks' | 'docs' | 'packing'>('tasks')
const tabs = [
  { value: 'tasks', label: 'Tasks' },
  { value: 'docs', label: 'Docs' },
  { value: 'packing', label: 'Packing' }
]
</script>

<style scoped lang="scss">
.s3b {
  background: var(--gala-papel);
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  color: var(--gala-tinta);
}

.s3b__top {
  padding: 12px 20px 0;
  display: flex;
  align-items: center;
  gap: 10px;

  .ms { font-size: 24px; color: var(--gala-tinta); }
}
.s3b__title {
  margin: 0;
  flex: 1;
  min-width: 0;
  font-family: var(--gala-font-ui);
  font-weight: 700;
  font-size: 0.9375rem;
  color: var(--gala-tinta);
}
.s3b__role {
  font-family: var(--gala-font-ui);
  font-weight: 600;
  font-size: 0.75rem;
  color: var(--gala-muted);
}

.s3b__pad { padding: 0 20px; }
.s3b__pad--tabs { margin-top: 14px; }

.s3b__check { font-size: 20px; color: #8A8170; }
.s3b__done {
  font-size: 20px;
  color: #1F6B43;
  font-variation-settings: 'FILL' 1;
}
.s3b__badge { font-size: 20px; color: var(--gala-jeep); }

.s3b__assign {
  all: unset;
  box-sizing: border-box;
  font-family: var(--gala-font-ui);
  font-weight: 700;
  font-size: 0.75rem;
  padding: 8px 12px;
  border-radius: 10px;
  background: var(--gala-araw);
  border: 1.5px solid var(--gala-tinta);
  color: var(--gala-tinta);
  min-height: 36px;
  display: inline-flex;
  align-items: center;
  cursor: pointer;
  white-space: nowrap;

  &:focus-visible {
    outline: 2px solid var(--gala-dagat);
    outline-offset: 2px;
  }
}
.s3b__view {
  all: unset;
  box-sizing: border-box;
  font-family: var(--gala-font-ui);
  font-weight: 700;
  font-size: 0.75rem;
  padding: 8px 12px;
  border-radius: 10px;
  background: #fff;
  border: 1px solid #D8CDB6;
  color: var(--gala-tinta);
  min-height: 36px;
  display: inline-flex;
  align-items: center;
  cursor: pointer;
  white-space: nowrap;

  &:focus-visible {
    outline: 2px solid var(--gala-dagat);
    outline-offset: 2px;
  }
}

.s3b__av {
  width: 28px;
  height: 28px;
  flex: none;
  border-radius: 50%;
  color: #fff;
  font-family: var(--gala-font-ui);
  font-weight: 700;
  font-size: 9px;
  display: flex;
  align-items: center;
  justify-content: center;
}
.s3b__av--green { background: #267A4C; }
.s3b__av--blue { background: var(--gala-dagat); }
.s3b__av--gold { background: var(--gala-araw); color: var(--gala-tinta); }

.s3b__mono {
  font-family: var(--gala-font-mono);
  font-weight: 600;
  font-size: 0.8125rem;
  color: var(--gala-tinta);
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}

.s3b__footer { height: 80px; }
</style>
