<template>
  <!-- Dev-only mirror of design/screens/3o.png.
       Stop menu · bottom sheet over itinerary timeline with scrim. -->
  <main class="s3o">
    <!-- Background: itinerary timeline (day 2) -->
    <header class="s3o__top">
      <span class="ms" aria-hidden="true">arrow_back</span>
      <h1 class="s3o__title">Itinerary · Day 2</h1>
    </header>

    <div class="s3o__timeline">
      <div class="s3o__row">
        <span class="s3o__time">9:00</span>
        <div class="s3o__stop">
          <div class="s3o__stopTitle">Guyam pier</div>
          <span class="s3o__stopSub">Island hopping</span>
        </div>
      </div>
      <div class="s3o__row">
        <span class="s3o__time">12:30</span>
        <div class="s3o__stop">
          <div class="s3o__stopTitle">Daku Island</div>
          <span class="s3o__stopSub">Lunch</span>
        </div>
      </div>
      <div class="s3o__row">
        <span class="s3o__time">7:00</span>
        <div class="s3o__stop">
          <div class="s3o__stopTitle">Kermit</div>
          <span class="s3o__stopSub">Dinner · won the vote</span>
        </div>
      </div>
    </div>

    <!-- Scrim -->
    <div class="s3o__scrim" aria-hidden="true" />

    <!-- Bottom sheet -->
    <section class="s3o__sheet" role="dialog" aria-labelledby="s3o-sheetTitle">
      <div class="s3o__handle" aria-hidden="true" />
      <h2 id="s3o-sheetTitle" class="s3o__sheetTitle">Kermit · 7:00 PM</h2>
      <p class="s3o__sheetSub">Dinner · Day 2 · 8 going</p>
      <button type="button" class="s3o__act">
        <span class="ms" aria-hidden="true">swap_horiz</span>
        <span class="s3o__actText">Replace with another place</span>
      </button>
      <button type="button" class="s3o__act">
        <span class="ms" aria-hidden="true">event_repeat</span>
        <span class="s3o__actText">Move to another day</span>
      </button>
      <button type="button" class="s3o__act">
        <span class="ms" aria-hidden="true">bookmark_add</span>
        <span class="s3o__actText">Move to the Maybe shelf</span>
      </button>
      <button type="button" class="s3o__act">
        <span class="ms" aria-hidden="true">how_to_vote</span>
        <span class="s3o__actText">Ask the group (quick poll)</span>
      </button>
      <button type="button" class="s3o__act s3o__act--danger">
        <span class="ms" aria-hidden="true">delete</span>
        <span class="s3o__actText">Drop from the plan</span>
      </button>
    </section>
  </main>
</template>

<script setup lang="ts">
// Visual mirror only.
</script>

<style scoped lang="scss">
.s3o {
  background: var(--gala-papel);
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  color: var(--gala-tinta);
  position: relative;
}

.s3o__top {
  padding: 12px 20px 0;
  display: flex;
  gap: 10px;
  align-items: center;

  .ms { font-size: 24px; color: var(--gala-tinta); }
}
.s3o__title {
  margin: 0;
  flex: 1;
  min-width: 0;
  font-family: var(--gala-font-ui);
  font-weight: 700;
  font-size: 0.9375rem;
  color: var(--gala-tinta);
}

.s3o__timeline {
  margin: 16px 20px 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.s3o__row { display: flex; gap: 12px; }
.s3o__time {
  width: 44px;
  padding-top: 12px;
  font-family: var(--gala-font-mono);
  font-weight: 600;
  font-size: 0.75rem;
  color: var(--gala-muted);
  white-space: nowrap;
}
.s3o__stop {
  flex: 1;
  background: #fff;
  border: 1px solid var(--gala-card-border);
  border-radius: 12px;
  padding: 10px 12px;
}
.s3o__stopTitle {
  font-family: var(--gala-font-ui);
  font-weight: 700;
  font-size: 0.875rem;
  color: var(--gala-tinta);
}
.s3o__stopSub {
  font-family: var(--gala-font-ui);
  font-weight: 500;
  font-size: 0.75rem;
  line-height: 1.4;
  color: var(--gala-muted);
}

// Scrim
.s3o__scrim {
  position: absolute;
  inset: 0;
  background: rgba(34, 32, 28, 0.45);
}

// Bottom sheet
.s3o__sheet {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  background: #fff;
  border-radius: 22px 22px 0 0;
  padding: 10px 20px 24px;
  box-shadow: 0 -8px 24px rgba(0, 0, 0, 0.18);
  display: flex;
  flex-direction: column;
}
.s3o__handle {
  width: 40px;
  height: 4px;
  border-radius: 99px;
  background: #D8CDB6;
  margin: 0 auto 12px;
}
.s3o__sheetTitle {
  margin: 0;
  font-family: var(--gala-font-title);
  font-weight: 800;
  font-size: 1.0625rem; // 17px
  color: var(--gala-tinta);
}
.s3o__sheetSub {
  margin: 0 0 8px;
  font-family: var(--gala-font-ui);
  font-weight: 500;
  font-size: 0.75rem;
  color: var(--gala-muted);
}

.s3o__act {
  all: unset;
  box-sizing: border-box;
  display: flex;
  gap: 12px;
  align-items: center;
  min-height: 48px;
  border-top: 1px solid #F1EADB;
  color: var(--gala-tinta);
  cursor: pointer;

  .ms { font-size: 22px; color: inherit; }

  &:focus-visible {
    outline: 2px solid var(--gala-dagat);
    outline-offset: 2px;
    border-radius: 6px;
  }
}
.s3o__actText {
  flex: 1;
  font-family: var(--gala-font-ui);
  font-weight: 600;
  font-size: 0.875rem;
  color: inherit;
}
.s3o__act--danger { color: #9E2F20; }
</style>
