<template>
  <!-- Dev-only mirror of design/screens/8l.png.
       Leave a trip — blocked while money is open. -->
  <main class="s8l">
    <GTopBar title="Leave trip" back-action back-icon="arrow_back" back-label="Back" />

    <!-- Trip summary notable card (jeepney shadow) -->
    <div class="s8l__pad s8l__pad--top">
      <div class="s8l__summary">
        <h2 class="s8l__tripName">Siargao Summer ’27</h2>
        <p class="s8l__tripSub">Apr 2–6 · 8 going · you’re a member</p>
        <div class="s8l__owedRow">
          <span class="s8l__owedLabel">You’re owed</span>
          <span class="s8l__owedAmt">₱450</span>
        </div>
        <p class="s8l__owedSub">1 transfer left · Ena → you</p>
      </div>
    </div>

    <!-- Jeep-red block note -->
    <div class="s8l__pad s8l__pad--spaced">
      <div class="s8l__warn">
        <span class="ms s8l__warnIcon" aria-hidden="true">block</span>
        <span class="s8l__warnText">
          You can’t leave while money is open on the trip.
          Settle up, then come back here.
        </span>
      </div>
    </div>

    <!-- When you leave -->
    <GSectionLabel label="When you leave" />
    <div class="s8l__pad">
      <GListCard>
        <GRow title="Your past expenses stay" subtitle="Under your name, so the math still adds up">
          <template #avatar>
            <span class="ms s8l__icon" aria-hidden="true">history</span>
          </template>
        </GRow>
        <GRow title="You leave chat and the map" subtitle="You won’t get trip notifications">
          <template #avatar>
            <span class="ms s8l__icon" aria-hidden="true">chat</span>
          </template>
        </GRow>
        <GRow title="Rejoin by invite" subtitle="Ask any organizer for a new link">
          <template #avatar>
            <span class="ms s8l__icon" aria-hidden="true">link</span>
          </template>
        </GRow>
      </GListCard>
    </div>

    <!-- Fixed footer -->
    <footer class="s8l__footer">
      <button type="button" class="s8l__settle">
        <span class="ms" aria-hidden="true">payments</span>
        Go to Settle up
      </button>
      <button type="button" class="s8l__leave">Leave trip</button>
    </footer>
  </main>
</template>

<script setup lang="ts">
import GTopBar from '@/components/g/GTopBar.vue'
import GSectionLabel from '@/components/g/GSectionLabel.vue'
import GListCard from '@/components/g/GListCard.vue'
import GRow from '@/components/g/GRow.vue'
</script>

<style scoped lang="scss">
.s8l {
  background: var(--gala-papel);
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  color: var(--gala-tinta);
  position: relative;
  padding-bottom: 130px;
}

.s8l__pad { margin: 0 20px; }
.s8l__pad--top { margin-top: 14px; }
.s8l__pad--spaced { margin-top: 12px; }

// Trip-summary notable card
.s8l__summary {
  background: #fff;
  border: 1.5px solid var(--gala-tinta);
  border-radius: 16px;
  box-shadow: 3px 3px 0 var(--gala-araw);
  padding: 14px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.s8l__tripName {
  margin: 0;
  font-family: var(--gala-font-title);
  font-weight: 800;
  font-size: 1.25rem; // 20px
  letter-spacing: -0.015em;
  line-height: 1.1;
  color: var(--gala-tinta);
}
.s8l__tripSub {
  margin: 0;
  font-family: var(--gala-font-ui);
  font-weight: 500;
  font-size: 0.75rem;
  line-height: 1.4;
  color: var(--gala-muted);
}
.s8l__owedRow {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.s8l__owedLabel {
  font-family: var(--gala-font-ui);
  font-weight: 600;
  font-size: 0.8125rem;
  color: var(--gala-tinta);
}
.s8l__owedAmt {
  font-family: var(--gala-font-mono);
  font-weight: 700;
  font-size: 1rem; // 16px
  color: #1F6B43;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}
.s8l__owedSub {
  margin: 0;
  font-family: var(--gala-font-ui);
  font-weight: 500;
  font-size: 0.75rem;
  line-height: 1.4;
  color: var(--gala-muted);
}

// Jeep-red warning
.s8l__warn {
  padding: 10px 12px;
  border-radius: 12px;
  background: #F6DAD5;
  display: flex;
  gap: 8px;
  align-items: flex-start;
  font-family: var(--gala-font-ui);
  font-weight: 500;
  font-size: 0.75rem;
  line-height: 1.45;
  color: #5A1B12;
}
.s8l__warnIcon {
  flex: none;
  margin-top: 1px;
  font-size: 18px;
  color: #9E2F20;
  font-variation-settings: 'FILL' 1;
}
.s8l__warnText { flex: 1; min-width: 0; }

.s8l__icon {
  font-size: 20px;
  color: var(--gala-muted);
}

// Fixed footer
.s8l__footer {
  position: absolute;
  left: 20px;
  right: 20px;
  bottom: 22px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.s8l__settle,
.s8l__leave {
  all: unset;
  box-sizing: border-box;
  min-height: 44px;
  padding: 0 14px;
  border-radius: 12px;
  font-family: var(--gala-font-ui);
  font-weight: 700;
  font-size: 0.8125rem;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  width: 100%;
  cursor: pointer;

  &:focus-visible {
    outline: 2px solid var(--gala-dagat);
    outline-offset: 2px;
  }
  .ms { font-size: 18px; color: inherit; }
}
.s8l__settle {
  background: var(--gala-araw);
  color: var(--gala-tinta);
  border: 1.5px solid var(--gala-tinta);
}
.s8l__leave {
  background: #fff;
  color: var(--gala-tinta);
  border: 1px solid #D8CDB6;
  opacity: 0.55; // disabled-looking per design — blocked by open balance
  cursor: not-allowed;
}
</style>
