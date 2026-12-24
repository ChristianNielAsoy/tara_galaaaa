<template>
  <!-- Dev-only mirror of design/screens/0d.png. Offline Today. -->
  <main class="s0d">
    <!-- Offline banner at top (dark) -->
    <div class="s0d__banner">
      <span class="ms s0d__offIcon" aria-hidden="true">cloud_off</span>
      <span class="s0d__banner-text">Offline · last synced 1:15 PM</span>
      <span class="s0d__banner-chip">3 waiting</span>
    </div>

    <!-- Eyebrow + "saved plan" meta -->
    <div class="s0d__pad s0d__pad--spaced">
      <div class="s0d__eyebrowRow">
        <span class="s0d__eyebrow">Day 2 · Sat Apr 3</span>
        <span class="s0d__savedMeta">saved plan</span>
      </div>
      <h1 class="s0d__headline">NAKED<br />ISLAND</h1>
      <p class="s0d__meta">3:00 PM · then Kermit 7:00</p>
    </div>

    <!-- Last bangka hero -->
    <div class="s0d__pad s0d__pad--spaced">
      <GHeroCard>
        <template #label>
          <span class="s0d__alertLabel">Last bangka back</span>
        </template>
        <template #meta>
          <span class="s0d__cached">from cached schedule</span>
        </template>
        <div class="s0d__big">5:30 PM</div>
      </GHeroCard>
    </div>

    <GSectionLabel label="Waiting to send" />

    <div class="s0d__pad">
      <GListCard>
        <GRow
          title="Expense: Buko ×8"
          subtitle="₱400 · you paid · split equal"
        >
          <template #avatar>
            <span class="s0d__qIcon">
              <span class="ms" aria-hidden="true">schedule</span>
            </span>
          </template>
          <template #right>
            <span class="s0d__queued">queued</span>
          </template>
        </GRow>
        <GRow
          title="Check-in: Naked Island"
          subtitle="2:40 PM"
        >
          <template #avatar>
            <span class="s0d__qIcon">
              <span class="ms" aria-hidden="true">schedule</span>
            </span>
          </template>
          <template #right>
            <span class="s0d__queued">queued</span>
          </template>
        </GRow>
        <GRow
          title='Chat: "Dito na kami sa…"'
        >
          <template #avatar>
            <span class="s0d__qIcon">
              <span class="ms" aria-hidden="true">schedule</span>
            </span>
          </template>
          <template #right>
            <span class="s0d__queued">queued</span>
          </template>
        </GRow>
      </GListCard>
    </div>

    <div class="s0d__pad s0d__pad--spaced">
      <GNote tone="info" icon="offline_pin">
        Map area, IDs, bookings and emergency numbers are saved on this phone.
      </GNote>
    </div>

    <div class="s0d__footer" aria-hidden="true" />
  </main>
</template>

<script setup lang="ts">
import GHeroCard from '@/components/g/GHeroCard.vue'
import GSectionLabel from '@/components/g/GSectionLabel.vue'
import GListCard from '@/components/g/GListCard.vue'
import GRow from '@/components/g/GRow.vue'
import GNote from '@/components/g/GNote.vue'
</script>

<style scoped lang="scss">
.s0d {
  background: var(--gala-papel);
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  color: var(--gala-tinta);
}

.s0d__banner {
  margin: 10px 16px 0;
  padding: 12px 14px;
  background: var(--gala-tinta);
  color: var(--gala-papel);
  border-radius: 12px;
  display: flex;
  align-items: center;
  gap: 10px;
  font-family: var(--gala-font-ui);
  font-weight: 600;
  font-size: 0.9375rem;
}
.s0d__offIcon { font-size: 20px; color: var(--gala-araw); }
.s0d__banner-text { flex: 1; min-width: 0; }
.s0d__banner-chip {
  flex-shrink: 0;
  font-family: var(--gala-font-ui);
  font-weight: 700;
  font-size: 0.8125rem;
  color: var(--gala-araw);
}

.s0d__pad { margin: 0 20px; }
.s0d__pad--spaced { margin-top: 18px; }

.s0d__eyebrowRow {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: 10px;
}
.s0d__eyebrow {
  font-family: var(--gala-font-ui);
  font-weight: 700;
  font-size: 0.75rem;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--gala-muted);
}
.s0d__savedMeta {
  font-family: var(--gala-font-ui);
  font-weight: 500;
  font-size: 0.8125rem;
  color: var(--gala-muted);
}
.s0d__headline {
  margin: 4px 0 0;
  font-family: var(--gala-font-title);
  font-weight: 800;
  font-size: clamp(2.5rem, 12vw, 3.5rem);
  line-height: 0.95;
  letter-spacing: -0.03em;
  color: var(--gala-tinta);
}
.s0d__meta {
  margin: 4px 0 0;
  font-family: var(--gala-font-ui);
  font-weight: 500;
  font-size: 0.9375rem;
  color: var(--gala-muted);
}

.s0d__alertLabel {
  font-family: var(--gala-font-ui);
  font-weight: 700;
  font-size: 0.75rem;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--gala-jeep);
}
.s0d__cached {
  font-family: var(--gala-font-ui);
  font-weight: 500;
  font-size: 0.8125rem;
  color: var(--gala-muted);
}
.s0d__big {
  font-family: var(--gala-font-title);
  font-weight: 800;
  font-size: 2.25rem;
  letter-spacing: -0.02em;
  color: var(--gala-tinta);
  line-height: 1;
}

.s0d__qIcon {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: var(--gala-canvas);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  .ms { font-size: 20px; color: var(--gala-muted); }
}
.s0d__queued {
  font-family: var(--gala-font-ui);
  font-weight: 500;
  font-size: 0.875rem;
  color: var(--gala-muted);
}

.s0d__footer { height: 80px; }
</style>
