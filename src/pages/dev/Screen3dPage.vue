<template>
  <!-- Dev-only mirror of design/screens/3d.png.
       Members · RSVP & back-out with replacement swap. -->
  <main class="s3d">
    <header class="s3d__top">
      <span class="ms" aria-hidden="true">arrow_back</span>
      <h1 class="s3d__title">Members · 8 slots</h1>
      <button type="button" class="s3d__invite">Invite</button>
    </header>

    <!-- RSVP 3-tile summary -->
    <div class="s3d__pad s3d__summary">
      <div class="s3d__tile">
        <span class="s3d__swatch s3d__swatch--green" aria-hidden="true" />
        <span class="s3d__big">5</span>
        <span class="s3d__sub">Confirmed</span>
      </div>
      <div class="s3d__tile">
        <span class="s3d__swatch s3d__swatch--gold" aria-hidden="true" />
        <span class="s3d__big">2</span>
        <span class="s3d__sub">Going</span>
      </div>
      <div class="s3d__tile">
        <span class="s3d__swatch s3d__swatch--neutral" aria-hidden="true" />
        <span class="s3d__big">1</span>
        <span class="s3d__sub">Interested</span>
      </div>
    </div>

    <!-- Backing out: Rafa -->
    <GSectionLabel label="Backing out · Rafa" />
    <div class="s3d__pad">
      <div class="s3d__panel">
        <div class="s3d__panelRow">
          <span class="s3d__panelLabel">Non-refundable so far</span>
          <span class="s3d__panelAmt">₱5,800</span>
        </div>
        <div class="s3d__breakdown">
          <div class="s3d__brRow">
            <span>Ferry ticket</span><span>1,200 · non-ref</span>
          </div>
          <div class="s3d__brRow">
            <span>Villa share</span><span>4,600 · non-ref</span>
          </div>
          <div class="s3d__brRow">
            <span>Ambagan paid</span><span>5,000 · refundable</span>
          </div>
        </div>
        <div class="s3d__rule">
          Rule: Rafa covers non-refundable costs <strong>until a replacement</strong> takes the slot.
        </div>
        <div class="s3d__swap">
          <span class="s3d__av s3d__av--blue">LD</span>
          <span class="s3d__swapText">
            <strong>Leo</strong> takes the slot → Rafa gets ₱5,000 back
          </span>
          <button type="button" class="s3d__confirm">Confirm swap</button>
        </div>
      </div>
    </div>

    <!-- Booking names note -->
    <div class="s3d__pad s3d__pad--spaced">
      <div class="s3d__bookings">
        <span class="ms s3d__bookingsIcon" aria-hidden="true">person_add</span>
        <span class="s3d__bookingsText">
          Booking names to change: Ferry, Villa guest list → assigned to Bea
        </span>
      </div>
    </div>

    <div class="s3d__footer" aria-hidden="true" />
  </main>
</template>

<script setup lang="ts">
import GSectionLabel from '@/components/g/GSectionLabel.vue'
</script>

<style scoped lang="scss">
.s3d {
  background: var(--gala-papel);
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  color: var(--gala-tinta);
}

.s3d__top {
  padding: 12px 20px 0;
  display: flex;
  align-items: center;
  gap: 10px;

  .ms { font-size: 24px; color: var(--gala-tinta); }
}
.s3d__title {
  margin: 0;
  flex: 1;
  min-width: 0;
  font-family: var(--gala-font-ui);
  font-weight: 700;
  font-size: 0.9375rem;
  color: var(--gala-tinta);
}
.s3d__invite {
  all: unset;
  box-sizing: border-box;
  font-family: var(--gala-font-ui);
  font-weight: 700;
  font-size: 0.75rem;
  padding: 8px 12px;
  border-radius: 10px;
  background: var(--gala-tinta);
  color: var(--gala-papel);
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

.s3d__pad { padding: 0 20px; }
.s3d__pad--spaced { margin-top: 12px; }

// 3-tile summary
.s3d__summary {
  display: flex;
  gap: 6px;
  margin-top: 14px;
}
.s3d__tile {
  flex: 1;
  background: #fff;
  border: 1px solid var(--gala-card-border);
  border-radius: 12px;
  padding: 10px;
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.s3d__swatch { width: 10px; height: 10px; border-radius: 3px; }
.s3d__swatch--green { background: var(--gala-dahon); }
.s3d__swatch--gold { background: var(--gala-araw); }
.s3d__swatch--neutral { background: #D8CDB6; }
.s3d__big {
  font-family: var(--gala-font-title);
  font-weight: 800;
  font-size: 1.25rem; // 20px
  color: var(--gala-tinta);
  line-height: 1;
}
.s3d__sub {
  font-family: var(--gala-font-ui);
  font-weight: 500;
  font-size: 0.75rem;
  line-height: 1.4;
  color: var(--gala-muted);
}

// Backing-out panel (ink border, no shadow)
.s3d__panel {
  background: #fff;
  border: 1.5px solid var(--gala-tinta);
  border-radius: 16px;
  padding: 12px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.s3d__panelRow {
  display: flex;
  justify-content: space-between;
}
.s3d__panelLabel {
  font-family: var(--gala-font-ui);
  font-weight: 500;
  font-size: 0.75rem;
  line-height: 1.4;
  color: var(--gala-tinta);
}
.s3d__panelAmt {
  font-family: var(--gala-font-mono);
  font-weight: 600;
  font-size: 0.8125rem;
  color: var(--gala-tinta);
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}
.s3d__breakdown {
  display: flex;
  flex-direction: column;
  gap: 3px;
  font-family: var(--gala-font-mono);
  font-weight: 500;
  font-size: 0.75rem;
  color: #4A453D;
}
.s3d__brRow {
  display: flex;
  justify-content: space-between;
}
.s3d__rule {
  padding: 8px 10px;
  border-radius: 10px;
  background: #F1EADB;
  font-family: var(--gala-font-ui);
  font-weight: 500;
  font-size: 0.75rem;
  line-height: 1.4;
  color: var(--gala-tinta);

  strong { font-weight: 700; }
}

.s3d__swap {
  display: flex;
  align-items: center;
  gap: 10px;
  padding-top: 4px;
}
.s3d__av {
  width: 30px;
  height: 30px;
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
.s3d__av--blue { background: var(--gala-dagat); }
.s3d__swapText {
  flex: 1;
  font-family: var(--gala-font-ui);
  font-weight: 500;
  font-size: 0.75rem;
  line-height: 1.4;
  color: var(--gala-muted);

  strong { color: var(--gala-tinta); font-weight: 700; }
}
.s3d__confirm {
  all: unset;
  box-sizing: border-box;
  font-family: var(--gala-font-ui);
  font-weight: 700;
  font-size: 0.75rem;
  padding: 8px 12px;
  border-radius: 10px;
  background: var(--gala-tinta);
  color: var(--gala-papel);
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

// Bookings note
.s3d__bookings {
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
.s3d__bookingsIcon { font-size: 18px; color: inherit; flex: none; }
.s3d__bookingsText { flex: 1; min-width: 0; }

.s3d__footer { height: 80px; }
</style>
