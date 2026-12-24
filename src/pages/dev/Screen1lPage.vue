<template>
  <!-- Dev-only mirror of design/screens/1l.png. Hardcoded sample.
       New trip · start from a past trip (template). Blank/Past-trip toggle,
       list of past trips with radios, "Bring over" checkbox group (itinerary/
       packing/budget/members), info note about what always starts fresh,
       red create CTA. -->
  <main class="s1l">
    <GTopBar title="Bagong trip" back-action back-icon="close" />

    <h3 class="s1l__section">Magsimula sa</h3>

    <div class="s1l__chips">
      <button type="button" class="s1l__start">
        <span class="ms" aria-hidden="true">add</span>
        <span>Blank</span>
      </button>
      <button type="button" class="s1l__start s1l__start--active">
        <span class="ms" aria-hidden="true">history</span>
        <span>Past trip</span>
      </button>
    </div>

    <GListCard class="s1l__trips">
      <div class="s1l__trip">
        <span class="ms s1l__trip-icon" aria-hidden="true">luggage</span>
        <div class="s1l__trip-body">
          <div class="s1l__trip-title">Baguio Weekend '26</div>
          <div class="s1l__trip-sub">9 people · 2 nights · ₱4,870/head</div>
        </div>
        <span class="ms s1l__radio s1l__radio--on" aria-hidden="true">radio_button_checked</span>
      </div>
      <div class="s1l__trip s1l__trip--last">
        <span class="ms s1l__trip-icon" aria-hidden="true">luggage</span>
        <div class="s1l__trip-body">
          <div class="s1l__trip-title">La Union Surf Weekend '25</div>
          <div class="s1l__trip-sub">7 people · 2 nights</div>
        </div>
        <span class="ms s1l__radio" aria-hidden="true">radio_button_unchecked</span>
      </div>
    </GListCard>

    <h3 class="s1l__section">Bring over</h3>

    <GListCard class="s1l__bring">
      <label class="s1l__opt">
        <input type="checkbox" checked />
        <span class="s1l__opt-body">
          <span class="s1l__opt-title">Itinerary stops</span>
          <span class="s1l__opt-sub">11 stops · dates cleared</span>
        </span>
      </label>
      <label class="s1l__opt">
        <input type="checkbox" checked />
        <span class="s1l__opt-body">
          <span class="s1l__opt-title">Packing list</span>
          <span class="s1l__opt-sub">24 items, unassigned</span>
        </span>
      </label>
      <label class="s1l__opt">
        <input type="checkbox" checked />
        <span class="s1l__opt-body">
          <span class="s1l__opt-title">Budget per head</span>
          <span class="s1l__opt-sub">₱4,870 as the starting estimate</span>
        </span>
      </label>
      <label class="s1l__opt">
        <input type="checkbox" />
        <span class="s1l__opt-body">
          <span class="s1l__opt-title">Members</span>
          <span class="s1l__opt-sub">Pick from Tropa ng UP next</span>
        </span>
      </label>
    </GListCard>

    <GNote tone="info" icon="info" class="s1l__note">
      Dates, bookings, payments, chat and expenses always start fresh.
    </GNote>

    <footer class="s1l__footer">
      <GButton variant="red" size="lg" block>Create trip from this</GButton>
    </footer>
  </main>
</template>

<script setup lang="ts">
import GTopBar from '@/components/g/GTopBar.vue'
import GButton from '@/components/g/GButton.vue'
import GListCard from '@/components/g/GListCard.vue'
import GNote from '@/components/g/GNote.vue'
</script>

<style scoped lang="scss">
.s1l {
  background: var(--gala-papel);
  min-height: 100vh;
  padding-bottom: 128px;
  color: var(--gala-tinta);
  font-family: var(--gala-font-ui);
  position: relative;
}

.s1l__section {
  margin: 0;
  padding: 16px 20px 8px;
  font-weight: 700;
  font-size: 0.75rem;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--gala-muted);
}

.s1l__chips {
  display: flex;
  gap: 8px;
  padding: 0 20px;
}
.s1l__start {
  all: unset;
  flex: 1;
  background: #fff;
  color: var(--gala-tinta);
  border: 1px solid #D8CDB6;
  font-weight: 700;
  font-size: 0.8125rem;
  min-height: 44px;
  padding: 0 14px;
  border-radius: 12px;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  white-space: nowrap;
  box-sizing: border-box;

  .ms { font-size: 18px; color: inherit; }
  &:focus-visible {
    outline: 2px solid var(--gala-dagat);
    outline-offset: 2px;
  }
}
.s1l__start--active {
  background: var(--gala-araw);
  border: 1.5px solid var(--gala-tinta);
}

.s1l__trips {
  margin: 12px 20px 0;
  padding: 0 12px;
}
.s1l__trip {
  display: flex;
  gap: 10px;
  align-items: center;
  padding: 10px 0;
  border-bottom: 1px solid #F1EADB;

  &--last { border-bottom: 0; }
}
.s1l__trip-icon { font-size: 22px; color: var(--gala-tinta); flex: none; }
.s1l__trip-body { flex: 1; min-width: 0; }
.s1l__trip-title {
  font-weight: 600;
  font-size: 0.8125rem;
  color: var(--gala-tinta);
}
.s1l__trip-sub {
  font-weight: 500;
  font-size: 0.75rem;
  line-height: 1.35;
  color: var(--gala-muted);
}
.s1l__radio {
  font-size: 22px;
  color: var(--gala-muted);
  flex: none;
}
.s1l__radio--on {
  color: var(--gala-tinta);
  font-variation-settings: 'FILL' 1;
}

.s1l__bring {
  margin: 0 20px;
  padding: 2px 12px;
}
.s1l__opt {
  display: flex;
  gap: 12px;
  align-items: center;
  min-height: 48px;
  cursor: pointer;

  input[type='checkbox'] {
    width: 20px;
    height: 20px;
    accent-color: var(--gala-tinta);
    margin: 0;
    flex: none;
  }
}
.s1l__opt-body { flex: 1; display: flex; flex-direction: column; }
.s1l__opt-title {
  font-weight: 600;
  font-size: 0.8125rem;
  color: var(--gala-tinta);
}
.s1l__opt-sub {
  font-weight: 500;
  font-size: 0.75rem;
  color: var(--gala-muted);
}

.s1l__note { margin: 10px 20px 0; }

.s1l__footer {
  position: absolute;
  left: 20px;
  right: 20px;
  bottom: 22px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}
</style>
