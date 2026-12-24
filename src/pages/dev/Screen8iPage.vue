<template>
  <!-- Dev-only mirror of design/screens/8i.png.
       Privacy & location — per-trip, auto-stops at trip end. -->
  <main class="s8i">
    <GTopBar title="Privacy & location" back-action back-icon="arrow_back" back-label="Back" />

    <!-- Reassurance note (dahon green tint) -->
    <div class="s8i__pad s8i__pad--spaced">
      <div class="s8i__note">
        <span class="ms s8i__noteIcon" aria-hidden="true">shield</span>
        <span class="s8i__noteText">
          Location is <strong>off</strong> unless you turn it on for a trip.
          It stops by itself when the trip ends.
        </span>
      </div>
    </div>

    <!-- Siargao Summer '27 -->
    <GSectionLabel label="Siargao Summer ’27" />
    <div class="s8i__pad">
      <GListCard>
        <GRow title="Share my live location" subtitle="Only while the trip is on">
          <template #right>
            <button
              type="button"
              class="s8i__toggle s8i__toggle--on"
              :aria-pressed="true"
              aria-label="Share my live location"
            >
              <span class="s8i__thumb" aria-hidden="true" />
            </button>
          </template>
        </GRow>
        <GRow title="Only during meetups" subtitle="Auto-pauses between stops">
          <template #right>
            <button
              type="button"
              class="s8i__toggle s8i__toggle--on"
              :aria-pressed="true"
              aria-label="Only during meetups"
            >
              <span class="s8i__thumb" aria-hidden="true" />
            </button>
          </template>
        </GRow>
        <GRow title="Visible to" subtitle="Barkada · change to Buddy only">
          <template #right>
            <span class="ms s8i__chev" aria-hidden="true">chevron_right</span>
          </template>
        </GRow>
      </GListCard>
    </div>

    <!-- Pause / Stop sharing buttons -->
    <div class="s8i__pad s8i__pad--spaced s8i__actions">
      <button type="button" class="s8i__action">
        <span class="ms" aria-hidden="true">pause</span>
        Pause for 1 hour
      </button>
      <button type="button" class="s8i__action">
        <span class="ms" aria-hidden="true">location_off</span>
        Stop sharing
      </button>
    </div>

    <!-- Other trips -->
    <GSectionLabel label="Other trips" />
    <div class="s8i__pad">
      <GListCard>
        <GRow title="Palawan Dec ’26" subtitle="Ended · location history deleted">
          <template #right>
            <span class="s8i__offChip">Off</span>
          </template>
        </GRow>
        <GRow title="Baguio Weekend" subtitle="Not shared">
          <template #right>
            <span class="s8i__offChip">Off</span>
          </template>
        </GRow>
      </GListCard>
    </div>

    <!-- Contact info -->
    <GSectionLabel label="Contact info" />
    <div class="s8i__pad">
      <GListCard>
        <GRow title="Hide my contact from guests" subtitle="Guests see your nickname only">
          <template #right>
            <button
              type="button"
              class="s8i__toggle s8i__toggle--on"
              :aria-pressed="true"
              aria-label="Hide my contact from guests"
            >
              <span class="s8i__thumb" aria-hidden="true" />
            </button>
          </template>
        </GRow>
      </GListCard>
    </div>

    <div class="s8i__footer" aria-hidden="true" />
  </main>
</template>

<script setup lang="ts">
import GTopBar from '@/components/g/GTopBar.vue'
import GSectionLabel from '@/components/g/GSectionLabel.vue'
import GListCard from '@/components/g/GListCard.vue'
import GRow from '@/components/g/GRow.vue'
</script>

<style scoped lang="scss">
.s8i {
  background: var(--gala-papel);
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  color: var(--gala-tinta);
}

.s8i__pad { margin: 0 20px; }
.s8i__pad--spaced { margin-top: 6px; }

// Dahon-tinted reassurance note
.s8i__note {
  padding: 10px 12px;
  border-radius: 12px;
  background: #DDF0E4;
  display: flex;
  gap: 8px;
  align-items: flex-start;
  font-family: var(--gala-font-ui);
  font-weight: 500;
  font-size: 0.75rem;
  line-height: 1.45;
  color: #0F3D24;
}
.s8i__noteIcon {
  flex: none;
  margin-top: 1px;
  font-size: 18px;
  color: #1F6B43;
  font-variation-settings: 'FILL' 1;
}
.s8i__noteText { flex: 1; min-width: 0; strong { font-weight: 700; } }

.s8i__chev { font-size: 20px; color: var(--gala-muted); }

// Toggle
.s8i__toggle {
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
.s8i__thumb {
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
.s8i__toggle--on {
  background: var(--gala-tinta);
  .s8i__thumb {
    transform: translateX(16px);
    background: var(--gala-araw);
  }
}

// Pause / Stop sharing row
.s8i__actions {
  display: flex;
  gap: 8px;
  margin-top: 12px;
}
.s8i__action {
  all: unset;
  box-sizing: border-box;
  flex: 1;
  min-height: 44px;
  padding: 0 14px;
  border-radius: 12px;
  background: #fff;
  color: var(--gala-tinta);
  border: 1px solid #D8CDB6;
  font-family: var(--gala-font-ui);
  font-weight: 700;
  font-size: 0.8125rem; // 13px
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  cursor: pointer;
  text-align: center;

  .ms { font-size: 18px; color: inherit; }

  &:focus-visible {
    outline: 2px solid var(--gala-dagat);
    outline-offset: 2px;
  }
}

// Off chip
.s8i__offChip {
  font-family: var(--gala-font-ui);
  font-weight: 700;
  font-size: 0.75rem;
  padding: 3px 8px;
  border-radius: 99px;
  background: #F1EADB;
  color: #4A453D;
  white-space: nowrap;
}

.s8i__footer { height: 40px; }
</style>
