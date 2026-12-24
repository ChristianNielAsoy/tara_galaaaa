<template>
  <!-- Dev-only mirror of design/screens/3x.png. Itinerary, empty day.
       Per UI_PLAN: leave out Mark-as-free-day and the Maybe shelf — this
       dev page shows only what the app has today + a single Add-stop CTA. -->
  <main class="s3x">
    <GTopBar title="Itinerary" back-to="/">
      <template #action>
        <GButton variant="outline" size="sm">Import</GButton>
        <GButton variant="dark" size="sm" icon-left="add">Stop</GButton>
      </template>
    </GTopBar>

    <nav class="s3x__days" aria-label="Pick a day">
      <button
        v-for="d in days"
        :key="d.n"
        type="button"
        class="dayTab"
        :class="{ 'dayTab--active': d.active }"
      >
        <span class="dayTab__n">Day {{ d.n }}</span>
        <span class="dayTab__date">{{ d.date }}</span>
      </button>
    </nav>

    <div class="s3x__pad s3x__pad--spaced">
      <div class="empty-day">
        <span class="ms empty-day__icon" aria-hidden="true">add_location_alt</span>
        <h2 class="empty-day__title">Wala pang plano sa Day 4</h2>
        <p class="empty-day__body">Add the first stop.</p>
        <GButton variant="red" icon-left="add">Add a stop</GButton>
      </div>
    </div>

    <div class="s3x__footer" aria-hidden="true" />
  </main>
</template>

<script setup lang="ts">
import GTopBar from '@/components/g/GTopBar.vue'
import GButton from '@/components/g/GButton.vue'

const days = [
  { n: 1, date: 'Apr 2', active: false },
  { n: 2, date: 'Apr 3', active: false },
  { n: 3, date: 'Apr 4', active: false },
  { n: 4, date: 'Apr 5', active: true },
  { n: 5, date: 'Apr 6', active: false }
]
</script>

<style scoped lang="scss">
.s3x {
  background: var(--gala-papel);
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  color: var(--gala-tinta);
}

:deep(.g-topbar__action) { gap: 8px; }

.s3x__days {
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
.dayTab__date { font-weight: 500; font-size: 0.8125rem; opacity: 0.75; }

.s3x__pad { margin: 0 20px; }
.s3x__pad--spaced { margin-top: 16px; }

.empty-day {
  padding: 32px 20px;
  border-radius: 20px;
  border: 1.5px dashed var(--gala-icon-grey);
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 12px;
}
.empty-day__icon {
  font-size: 44px;
  color: var(--gala-tinta);
}
.empty-day__title {
  margin: 4px 0 0;
  font-family: var(--gala-font-title);
  font-weight: 800;
  font-size: 1.375rem;
  letter-spacing: -0.01em;
  color: var(--gala-tinta);
}
.empty-day__body {
  margin: 0;
  font-family: var(--gala-font-ui);
  font-weight: 500;
  font-size: 0.9375rem;
  color: var(--gala-muted);
}
.empty-day :deep(.g-btn) { width: 100%; }

.s3x__footer { height: 80px; }
</style>
