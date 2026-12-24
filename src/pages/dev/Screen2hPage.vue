<template>
  <!-- Dev-only mirror of design/screens/2h.png. Hardcoded sample.
       Lock the winner · bottom-sheet overlay over a dimmed poll title.
       Shows the winning option sticker + "Then Gala will" list (add to
       itinerary, create booking task + assign chip, update estimate).
       Dark "Lock & notify" CTA. -->
  <main class="s2h">
    <div class="s2h__back" aria-hidden="true">
      <h1 class="s2h__title">WHERE TO<br />STAY</h1>
    </div>
    <div class="s2h__dim" aria-hidden="true" />

    <section class="s2h__sheet" role="dialog" aria-labelledby="s2h-h">
      <div class="s2h__grabber" aria-hidden="true" />

      <h2 id="s2h-h" class="s2h__h">Lock Pine Cabin?</h2>

      <div class="s2h__winner">
        <div class="s2h__winner-thumb" aria-hidden="true" />
        <div class="s2h__winner-body">
          <div class="s2h__winner-title">Pine Cabin near Session Rd</div>
          <span class="s2h__winner-sub">Won with 5 of 8 first picks · ₱1,450/head</span>
        </div>
      </div>

      <h3 class="s2h__section">Then Gala will</h3>

      <GListCard class="s2h__actions">
        <div class="s2h__row">
          <span class="ms s2h__row-icon" aria-hidden="true">event</span>
          <div class="s2h__row-body">
            <div class="s2h__row-title">Add to itinerary</div>
            <div class="s2h__row-sub">May 22–24 · check-in 2 PM</div>
          </div>
          <span class="ms s2h__row-check" aria-hidden="true">check</span>
        </div>
        <div class="s2h__row">
          <span class="ms s2h__row-icon" aria-hidden="true">assignment_ind</span>
          <div class="s2h__row-body">
            <div class="s2h__row-title">Create "Book Pine Cabin"</div>
            <div class="s2h__row-sub">Assign to</div>
          </div>
          <span class="s2h__assign">Joanna</span>
        </div>
        <div class="s2h__row s2h__row--last">
          <span class="ms s2h__row-icon" aria-hidden="true">calculate</span>
          <div class="s2h__row-body">
            <div class="s2h__row-title">Update estimate</div>
            <div class="s2h__row-sub">₱4,870 → ₱4,820/head</div>
          </div>
          <span class="ms s2h__row-check" aria-hidden="true">check</span>
        </div>
      </GListCard>

      <div class="s2h__ctas">
        <GButton variant="dark" size="lg" block>Lock &amp; notify the barkada</GButton>
      </div>
    </section>
  </main>
</template>

<script setup lang="ts">
import GButton from '@/components/g/GButton.vue'
import GListCard from '@/components/g/GListCard.vue'
</script>

<style scoped lang="scss">
.s2h {
  background: var(--gala-papel);
  min-height: 100vh;
  color: var(--gala-tinta);
  font-family: var(--gala-font-ui);
  position: relative;
  overflow: hidden;
}

.s2h__back {
  padding: 22px 20px 0;
  opacity: 0.5;
}
.s2h__title {
  margin: 0;
  font-family: var(--gala-font-title);
  font-weight: 800;
  font-size: 2.5rem;
  line-height: 0.92;
  letter-spacing: -0.03em;
}

.s2h__dim {
  position: absolute;
  inset: 0;
  background: rgba(34, 32, 28, 0.45);
}

.s2h__sheet {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  background: var(--gala-papel);
  border-radius: 22px 22px 0 0;
  padding: 10px 0 22px;
  display: flex;
  flex-direction: column;
  box-shadow: 0 -4px 16px rgba(0, 0, 0, 0.1);
}

.s2h__grabber {
  width: 36px;
  height: 4px;
  border-radius: 2px;
  background: #D8CDB6;
  margin: 0 auto 12px;
}

.s2h__h {
  margin: 0;
  padding: 0 20px;
  font-family: var(--gala-font-title);
  font-weight: 800;
  font-size: 1.375rem;
  letter-spacing: -0.02em;
}

.s2h__winner {
  margin: 12px 20px 0;
  background: #fff;
  border: 1.5px solid var(--gala-tinta);
  border-radius: 14px;
  padding: 12px;
  display: flex;
  gap: 10px;
  align-items: center;
}
.s2h__winner-thumb {
  width: 56px;
  height: 56px;
  border-radius: 10px;
  background: repeating-linear-gradient(135deg, #E7DFCF 0 6px, #F1EADB 6px 12px);
  flex: none;
}
.s2h__winner-body { flex: 1; }
.s2h__winner-title {
  font-weight: 700;
  font-size: 0.875rem;
  color: var(--gala-tinta);
}
.s2h__winner-sub {
  font-weight: 500;
  font-size: 0.75rem;
  line-height: 1.4;
  color: var(--gala-muted);
}

.s2h__section {
  margin: 0;
  padding: 16px 20px 8px;
  font-weight: 700;
  font-size: 0.75rem;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--gala-muted);
}

.s2h__actions {
  margin: 0 20px;
  padding: 0 12px;
}
.s2h__row {
  display: flex;
  gap: 10px;
  align-items: center;
  padding: 10px 0;
  border-bottom: 1px solid #F1EADB;

  &--last { border-bottom: 0; }
}
.s2h__row-icon {
  font-size: 20px;
  color: var(--gala-dagat);
  flex: none;
}
.s2h__row-body { flex: 1; min-width: 0; }
.s2h__row-title {
  font-weight: 600;
  font-size: 0.8125rem;
  color: var(--gala-tinta);
}
.s2h__row-sub {
  font-weight: 500;
  font-size: 0.75rem;
  line-height: 1.35;
  color: var(--gala-muted);
}
.s2h__row-check {
  font-size: 18px;
  color: var(--gala-dahon-text);
  flex: none;
}
.s2h__assign {
  font-weight: 700;
  font-size: 0.75rem;
  padding: 7px 12px;
  border-radius: 99px;
  white-space: nowrap;
  background: var(--gala-araw);
  border: 1.5px solid var(--gala-tinta);
  color: var(--gala-tinta);
  flex: none;
}

.s2h__ctas {
  padding: 16px 20px 0;
}
</style>
