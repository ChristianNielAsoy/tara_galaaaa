<template>
  <!-- Dev-only mirror of design/screens/8b.png.
       Settings · notifications, shortcuts, data. -->
  <main class="s8b">
    <!-- Lightweight top row (arrow_back + "Settings") -->
    <header class="s8b__top">
      <button type="button" class="s8b__back" aria-label="Back">
        <span class="ms" aria-hidden="true">arrow_back</span>
      </button>
      <h1 class="s8b__title">Settings</h1>
    </header>

    <!-- NOTIFICATIONS -->
    <GSectionLabel label="Notifications" />
    <div class="s8b__pad">
      <GListCard>
        <GRow title="Payments due & verifications" subtitle="Push + email">
          <template #right>
            <button
              type="button"
              class="s8b__toggle s8b__toggle--on"
              :aria-pressed="true"
              aria-label="Payments due & verifications"
            >
              <span class="s8b__thumb" aria-hidden="true" />
            </button>
          </template>
        </GRow>
        <GRow title="Polls & decisions" subtitle="Push">
          <template #right>
            <button
              type="button"
              class="s8b__toggle s8b__toggle--on"
              :aria-pressed="true"
              aria-label="Polls & decisions"
            >
              <span class="s8b__thumb" aria-hidden="true" />
            </button>
          </template>
        </GRow>
        <GRow title="New expenses" subtitle="Daily digest">
          <template #right>
            <button
              type="button"
              class="s8b__toggle"
              :aria-pressed="false"
              aria-label="New expenses"
            >
              <span class="s8b__thumb" aria-hidden="true" />
            </button>
          </template>
        </GRow>
        <GRow title="Chat mentions only" subtitle="Push">
          <template #right>
            <button
              type="button"
              class="s8b__toggle s8b__toggle--on"
              :aria-pressed="true"
              aria-label="Chat mentions only"
            >
              <span class="s8b__thumb" aria-hidden="true" />
            </button>
          </template>
        </GRow>
      </GListCard>
    </div>

    <!-- HOME-SCREEN SHORTCUTS -->
    <GSectionLabel label="Home-screen shortcuts" />
    <div class="s8b__pad s8b__shortcuts">
      <div class="s8b__tile">
        <div class="s8b__tileIcon s8b__tileIcon--red">
          <span class="ms" aria-hidden="true">add_card</span>
        </div>
        <span class="s8b__tileLabel">Quick expense</span>
      </div>
      <div class="s8b__tile">
        <div class="s8b__tileIcon s8b__tileIcon--gold">
          <span class="ms" aria-hidden="true">today</span>
        </div>
        <span class="s8b__tileLabel">Today’s plan</span>
      </div>
      <div class="s8b__tile">
        <div class="s8b__tileIcon s8b__tileIcon--dark">
          <span class="ms" aria-hidden="true">sos</span>
        </div>
        <span class="s8b__tileLabel">SOS</span>
      </div>
    </div>

    <!-- DATA -->
    <GSectionLabel label="Data" />
    <div class="s8b__pad">
      <GListCard>
        <GRow title="Export all my data" subtitle="JSON + CSV">
          <template #avatar>
            <span class="ms s8b__dataIcon" aria-hidden="true">download</span>
          </template>
          <template #right>
            <span class="ms s8b__chev" aria-hidden="true">chevron_right</span>
          </template>
        </GRow>
        <GRow title="Delete account" subtitle="Past shares kept anonymous">
          <template #avatar>
            <span class="ms s8b__dataIcon s8b__dataIcon--red" aria-hidden="true">
              person_remove
            </span>
          </template>
          <template #right>
            <span class="ms s8b__chev" aria-hidden="true">chevron_right</span>
          </template>
        </GRow>
      </GListCard>
    </div>

    <div class="s8b__footer" aria-hidden="true" />
  </main>
</template>

<script setup lang="ts">
import GSectionLabel from '@/components/g/GSectionLabel.vue'
import GListCard from '@/components/g/GListCard.vue'
import GRow from '@/components/g/GRow.vue'
</script>

<style scoped lang="scss">
.s8b {
  background: var(--gala-papel);
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  color: var(--gala-tinta);
}

.s8b__top {
  padding: 12px 20px 0;
  display: flex;
  justify-content: flex-start;
  align-items: center;
  gap: 10px;
  min-height: 48px;
}
.s8b__back {
  all: unset;
  width: 32px;
  height: 32px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: var(--gala-tinta);
  cursor: pointer;

  .ms { font-size: 24px; color: inherit; }

  &:focus-visible {
    outline: 2px solid var(--gala-dagat);
    outline-offset: 2px;
    border-radius: 6px;
  }
}
.s8b__title {
  margin: 0;
  flex: 1;
  min-width: 0;
  font-family: var(--gala-font-ui);
  font-weight: 700;
  font-size: 0.9375rem; // 15px per design
  color: var(--gala-tinta);
}

.s8b__pad { margin: 0 20px; }

.s8b__chev { font-size: 18px; color: #8A8170; }

// Toggle
.s8b__toggle {
  all: unset;
  box-sizing: border-box;
  width: 38px;
  height: 22px;
  border-radius: 999px;
  background: #D8CDB6;
  position: relative;
  cursor: pointer;
  flex-shrink: 0;

  &:focus-visible {
    outline: 2px solid var(--gala-dagat);
    outline-offset: 2px;
  }
}
.s8b__thumb {
  position: absolute;
  top: 3px;
  left: 3px;
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background: #fff;
  transition: transform 150ms ease, background-color 150ms ease;

  @media (prefers-reduced-motion: reduce) { transition: none; }
}
.s8b__toggle--on {
  background: var(--gala-tinta);
  .s8b__thumb {
    transform: translateX(16px);
    background: var(--gala-araw);
  }
}

// Home-screen shortcut tiles — 3-col grid
.s8b__shortcuts {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
}
.s8b__tile {
  background: #fff;
  border: 1px solid var(--gala-card-border);
  border-radius: 14px;
  padding: 12px 6px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
}
.s8b__tileIcon {
  width: 40px;
  height: 40px;
  border-radius: 12px;
  display: inline-flex;
  align-items: center;
  justify-content: center;

  .ms { font-size: 22px; color: inherit; }
}
.s8b__tileIcon--red { background: var(--gala-jeep); color: #fff; }
.s8b__tileIcon--gold { background: var(--gala-araw); color: var(--gala-tinta); }
.s8b__tileIcon--dark { background: var(--gala-tinta); color: #fff; }

.s8b__tileLabel {
  font-family: var(--gala-font-ui);
  font-weight: 600;
  font-size: 0.75rem;
  color: var(--gala-tinta);
}

// Data row icons
.s8b__dataIcon {
  font-size: 20px;
  color: var(--gala-muted);
}
.s8b__dataIcon--red { color: var(--gala-jeep); }

.s8b__footer { height: 80px; }
</style>
