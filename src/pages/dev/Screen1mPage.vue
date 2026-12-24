<template>
  <!-- Dev-only mirror of design/screens/1m.png.
       Organizer hub — one row per thing that needs you, one action each. -->
  <main class="s1m">
    <header class="s1m__top">
      <button type="button" class="s1m__back" aria-label="Back">
        <span class="ms" aria-hidden="true">arrow_back</span>
      </button>
      <h2 class="s1m__title">Organizer hub</h2>
      <span class="s1m__tripPill">Siargao ’27</span>
    </header>

    <!-- Summary note -->
    <div class="s1m__summary">
      <span class="ms s1m__summaryIcon" aria-hidden="true">assignment_late</span>
      <span><b>6 things</b> need an organizer.</span>
    </div>

    <!-- Needs you -->
    <div class="s1m__label">Needs you</div>
    <div class="s1m__pad">
      <div class="s1m__card">
        <div class="s1m__row">
          <span class="ms s1m__icoInk" aria-hidden="true">payments</span>
          <div class="s1m__rowText">
            <div class="s1m__rowT">2 payments to verify</div>
            <div class="s1m__rowS">Pia, Kat · marked paid</div>
          </div>
          <button type="button" class="s1m__act">Verify</button>
        </div>
        <div class="s1m__row">
          <span class="ms s1m__icoInk" aria-hidden="true">person_add</span>
          <div class="s1m__rowText">
            <div class="s1m__rowT">3 join requests</div>
            <div class="s1m__rowS">From the SRG27 link</div>
          </div>
          <button type="button" class="s1m__act">Review</button>
        </div>
        <div class="s1m__row">
          <span class="ms s1m__icoInk" aria-hidden="true">task_alt</span>
          <div class="s1m__rowText">
            <div class="s1m__rowT">2 tasks unassigned</div>
            <div class="s1m__rowS">Travel insurance, van</div>
          </div>
          <button type="button" class="s1m__act">Assign</button>
        </div>
        <div class="s1m__row">
          <span class="ms s1m__icoWarn" aria-hidden="true">warning</span>
          <div class="s1m__rowText">
            <div class="s1m__rowT">Sugba Lagoon closes 4:00 PM</div>
            <div class="s1m__rowS">You arrive 3:45 on Apr 4</div>
          </div>
          <button type="button" class="s1m__act">Fix</button>
        </div>
        <div class="s1m__row s1m__row--last">
          <span class="ms s1m__icoDanger" aria-hidden="true">sync_problem</span>
          <div class="s1m__rowText">
            <div class="s1m__rowT">Conflict: Gas Day 1</div>
            <div class="s1m__rowS">Two offline edits</div>
          </div>
          <button type="button" class="s1m__act">Resolve</button>
        </div>
      </div>
    </div>

    <!-- Manage -->
    <div class="s1m__label s1m__label--spaced">Manage</div>
    <div class="s1m__pad">
      <div class="s1m__tiles">
        <button type="button" class="s1m__tile">
          <span class="s1m__tileIco"><span class="ms" aria-hidden="true">groups</span></span>
          <span class="s1m__tileLabel">Members</span>
        </button>
        <button type="button" class="s1m__tile">
          <span class="s1m__tileIco"><span class="ms" aria-hidden="true">admin_panel_settings</span></span>
          <span class="s1m__tileLabel">Rules</span>
        </button>
        <button type="button" class="s1m__tile">
          <span class="s1m__tileIco"><span class="ms" aria-hidden="true">history</span></span>
          <span class="s1m__tileLabel">History</span>
        </button>
        <button type="button" class="s1m__tile">
          <span class="s1m__tileIco"><span class="ms" aria-hidden="true">inventory_2</span></span>
          <span class="s1m__tileLabel">Archive</span>
        </button>
      </div>
    </div>
  </main>
</template>

<script setup lang="ts">
</script>

<style scoped lang="scss">
.s1m {
  background: var(--gala-papel);
  min-height: 100vh;
  color: var(--gala-tinta);
  font-family: var(--gala-font-ui);
  padding-bottom: 96px;
}

.s1m__top {
  padding: 8px 14px 0 12px;
  display: flex;
  align-items: center;
  gap: 6px;
  min-height: 48px;
}
.s1m__back {
  all: unset;
  width: 44px;
  height: 44px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  color: var(--gala-tinta);
  .ms { font-size: 24px; }
  &:focus-visible { outline: 2px solid var(--gala-dagat); outline-offset: 2px; border-radius: 6px; }
}
.s1m__title {
  margin: 0;
  flex: 1;
  font-weight: 700;
  font-size: 1rem;
}
.s1m__tripPill {
  font-weight: 600;
  font-size: 0.75rem;
  padding: 5px 9px;
  border-radius: 99px;
  border: 1px solid #D8CDB6;
  white-space: nowrap;
  color: var(--gala-tinta);
}

.s1m__summary {
  margin: 6px 20px 0;
  padding: 10px 12px;
  border-radius: 12px;
  background: #FDF0CC;
  display: flex;
  gap: 8px;
  align-items: flex-start;
  font-weight: 500;
  font-size: 0.75rem;
  line-height: 1.45;
  color: #4A453D;
}
.s1m__summaryIcon {
  flex: none;
  margin-top: 1px;
  font-size: 18px;
  color: inherit;
}

.s1m__label {
  padding: 16px 20px 8px;
  font-weight: 700;
  font-size: 0.75rem;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: #6B6458;
}
.s1m__label--spaced { padding-top: 16px; }

.s1m__pad { margin: 0 20px; }

.s1m__card {
  background: #fff;
  border: 1px solid #EAE2D2;
  border-radius: 14px;
  padding: 0 12px;
}
.s1m__row {
  display: flex;
  gap: 10px;
  align-items: center;
  padding: 10px 0;
  border-bottom: 1px solid #F1EADB;
}
.s1m__row--last { border-bottom: none; }

.s1m__icoInk {
  font-size: 22px;
  color: var(--gala-tinta);
  font-variation-settings: 'FILL' 1;
}
.s1m__icoWarn {
  font-size: 22px;
  color: #7A5600;
  font-variation-settings: 'FILL' 1;
}
.s1m__icoDanger {
  font-size: 22px;
  color: #9E2F20;
  font-variation-settings: 'FILL' 1;
}

.s1m__rowText { flex: 1; min-width: 0; }
.s1m__rowT {
  font-weight: 600;
  font-size: 0.8125rem;
}
.s1m__rowS {
  font-weight: 500;
  font-size: 0.75rem;
  line-height: 1.35;
  color: #6B6458;
}

.s1m__act {
  all: unset;
  box-sizing: border-box;
  background: #fff;
  color: var(--gala-tinta);
  border: 1px solid #D8CDB6;
  font-weight: 700;
  font-size: 0.75rem;
  min-height: 44px;
  padding: 0 12px;
  border-radius: 12px;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  &:focus-visible { outline: 2px solid var(--gala-dagat); outline-offset: 2px; }
}

.s1m__tiles {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 8px;
}
.s1m__tile {
  all: unset;
  box-sizing: border-box;
  background: #fff;
  border: 1px solid #EAE2D2;
  border-radius: 14px;
  padding: 12px 6px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  cursor: pointer;
  &:focus-visible { outline: 2px solid var(--gala-dagat); outline-offset: 2px; }
}
.s1m__tileIco {
  width: 40px;
  height: 40px;
  border-radius: 12px;
  background: var(--gala-tinta);
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  .ms { font-size: 22px; color: #fff; }
}
.s1m__tileLabel {
  font-weight: 600;
  font-size: 0.75rem;
  color: var(--gala-tinta);
}
</style>
