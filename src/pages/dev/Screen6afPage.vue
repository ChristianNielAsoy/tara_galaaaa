<template>
  <!-- Dev-only mirror of design/screens/6af.png. "More ways to split" bottom sheet. -->
  <main class="s6af">
    <!-- Dimmed background: minimal Bagong-gastos chrome with chips, dark scrim on top -->
    <div class="s6af__dimmed">
      <header class="s6af__bar">
        <button type="button" class="s6af__close" aria-label="Close">
          <span class="ms" aria-hidden="true">close</span>
        </button>
        <h1 class="s6af__title">Bagong gastos</h1>
      </header>
      <p class="s6af__amt">₱2,480</p>
      <p class="s6af__hatiinLabel">PAANO HATIIN?</p>
      <div class="s6af__chipRow">
        <GChip label="Pantay" />
        <GChip label="Per item" />
        <GChip label="More ways ▾" :active="true" />
      </div>
    </div>
    <div class="s6af__scrim" aria-hidden="true" />

    <!-- Bottom sheet -->
    <section class="s6af__sheet" role="dialog" aria-label="More ways to split">
      <div class="s6af__handle" aria-hidden="true" />

      <GSectionLabel label="More ways to split" />
      <div class="s6af__pad">
        <GListCard>
          <GRow title="Libre" subtitle="Someone treats" chevron>
            <template #avatar>
              <span class="ms s6af__rowIcon" aria-hidden="true">redeem</span>
            </template>
          </GRow>
          <GRow title="Shares" subtitle="2 for the couple, 1 each" chevron>
            <template #avatar>
              <span class="ms s6af__rowIcon" aria-hidden="true">balance</span>
            </template>
          </GRow>
          <GRow title="Exact" subtitle="Type each amount" chevron>
            <template #avatar>
              <span class="ms s6af__rowIcon" aria-hidden="true">pin</span>
            </template>
          </GRow>
        </GListCard>
      </div>

      <GSectionLabel label="Tools" />
      <div class="s6af__pad">
        <GListCard>
          <GRow title="Inuman counter" subtitle="Split by what each person drank" chevron>
            <template #avatar>
              <span class="ms s6af__rowIcon" aria-hidden="true">local_bar</span>
            </template>
          </GRow>
          <GRow title="Kahera mode" subtitle="One person holds the common cash" chevron>
            <template #avatar>
              <span class="ms s6af__rowIcon" aria-hidden="true">savings</span>
            </template>
          </GRow>
          <GRow title="Cash planner" subtitle="How much to withdraw" chevron>
            <template #avatar>
              <span class="ms s6af__rowIcon" aria-hidden="true">account_balance_wallet</span>
            </template>
          </GRow>
        </GListCard>
      </div>

      <div class="s6af__sheetFooter" aria-hidden="true" />
    </section>
  </main>
</template>

<script setup lang="ts">
import GSectionLabel from '@/components/g/GSectionLabel.vue'
import GListCard from '@/components/g/GListCard.vue'
import GRow from '@/components/g/GRow.vue'
import GChip from '@/components/g/GChip.vue'
</script>

<style scoped lang="scss">
.s6af {
  background: var(--gala-papel);
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  color: var(--gala-tinta);
  position: relative;
}

.s6af__dimmed {
  position: relative;
  z-index: 0;
}
.s6af__scrim {
  position: absolute;
  top: 0; left: 0; right: 0;
  height: 40vh;
  background: rgba(0, 0, 0, 0.35);
  z-index: 1;
  pointer-events: none;
}

.s6af__bar {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 16px;
}
.s6af__close {
  all: unset;
  width: 32px; height: 32px;
  display: inline-flex; align-items: center; justify-content: center;
  .ms { font-size: 22px; }
}
.s6af__title {
  margin: 0;
  flex: 1;
  font-family: var(--gala-font-ui);
  font-weight: 700;
  font-size: 1rem;
}
.s6af__amt {
  margin: 4px 20px 0;
  font-family: var(--gala-font-title);
  font-weight: 800;
  font-size: 2.25rem;
  letter-spacing: -0.02em;
}
.s6af__hatiinLabel {
  margin: 14px 20px 10px;
  font-family: var(--gala-font-ui);
  font-weight: 700;
  font-size: 0.75rem;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--gala-muted);
}
.s6af__chipRow {
  display: flex;
  gap: 10px;
  padding: 0 20px 18px;
}

.s6af__sheet {
  position: relative;
  z-index: 2;
  margin-top: auto;
  background: var(--gala-papel);
  border-radius: 20px 20px 0 0;
  padding-top: 8px;
  box-shadow: 0 -8px 24px rgba(0, 0, 0, 0.1);
}
.s6af__handle {
  width: 44px;
  height: 4px;
  border-radius: 2px;
  background: #D8CDB6;
  margin: 4px auto 6px;
}
.s6af__pad { padding: 0 20px; }
.s6af__rowIcon { font-size: 22px; color: var(--gala-tinta); }
.s6af__sheetFooter { height: 24px; }
</style>
