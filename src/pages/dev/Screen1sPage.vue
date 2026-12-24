<template>
  <!-- Dev-only mirror of design/screens/1s.png.
       Edit history — trip-wide change log with undo / restore. -->
  <main class="s1s">
    <header class="s1s__top">
      <button type="button" class="s1s__back" aria-label="Back">
        <span class="ms" aria-hidden="true">arrow_back</span>
      </button>
      <h2 class="s1s__title">History</h2>
    </header>

    <!-- Filter chips -->
    <div class="s1s__chips">
      <button type="button" class="s1s__chip s1s__chip--active">All</button>
      <button type="button" class="s1s__chip">Money</button>
      <button type="button" class="s1s__chip">Plan</button>
      <button type="button" class="s1s__chip">People</button>
    </div>

    <div class="s1s__label">Today</div>
    <div class="s1s__pad">
      <div class="s1s__card">
        <!-- Row 1: Carlo replaced Kermit -->
        <div class="s1s__row">
          <span class="s1s__avatar s1s__avatar--jeep" aria-hidden="true">CR</span>
          <div class="s1s__rowText">
            <div class="s1s__who"><b>Carlo</b> replaced Kermit with Shaka Cafe</div>
            <div class="s1s__meta">Day 2 dinner · −₱150 each</div>
            <div class="s1s__when">5 min ago · Kermit is on the Dropped shelf</div>
          </div>
          <button type="button" class="s1s__act">Undo</button>
        </div>
        <!-- Row 2: Bea changed boat -->
        <div class="s1s__row">
          <span class="s1s__avatar s1s__avatar--jeep" aria-hidden="true">BS</span>
          <div class="s1s__rowText">
            <div class="s1s__who"><b>Bea</b> changed Island hopping boat</div>
            <div class="s1s__meta">₱3,000 → ₱3,200</div>
            <div class="s1s__when">2 min ago</div>
          </div>
          <button type="button" class="s1s__act">Undo</button>
        </div>
        <!-- Row 3: Pia deleted Gas -->
        <div class="s1s__row">
          <span class="s1s__avatar s1s__avatar--dahon" aria-hidden="true">PI</span>
          <div class="s1s__rowText">
            <div class="s1s__who"><b>Pia</b> deleted Gas Day 1</div>
            <div class="s1s__when">1 hr ago · kept 30 days</div>
          </div>
          <button type="button" class="s1s__act">Restore</button>
        </div>
        <!-- Row 4: Kat made Ena co-organizer -->
        <div class="s1s__row">
          <span class="s1s__avatar s1s__avatar--dagat" aria-hidden="true">KT</span>
          <div class="s1s__rowText">
            <div class="s1s__who"><b>Kat</b> made Ena a co-organizer</div>
            <div class="s1s__when">3 hr ago</div>
          </div>
        </div>
        <!-- Row 5: Migs changed pay handle -->
        <div class="s1s__row s1s__row--last">
          <span class="s1s__avatar s1s__avatar--ink" aria-hidden="true">MG</span>
          <div class="s1s__rowText">
            <div class="s1s__who"><b>Migs</b> changed a pay handle</div>
            <div class="s1s__when">Yesterday · locked 7 days</div>
          </div>
        </div>
      </div>
    </div>

    <p class="s1s__note">Nothing is really deleted. Edits keep the old value, and deleted items can be restored.</p>
  </main>
</template>

<script setup lang="ts">
</script>

<style scoped lang="scss">
.s1s {
  background: var(--gala-papel);
  min-height: 100vh;
  color: var(--gala-tinta);
  font-family: var(--gala-font-ui);
  padding-bottom: 96px;
}

.s1s__top {
  padding: 8px 14px 0 12px;
  display: flex;
  align-items: center;
  gap: 6px;
  min-height: 48px;
}
.s1s__back {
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
.s1s__title {
  margin: 0;
  flex: 1;
  font-weight: 700;
  font-size: 1rem;
}

.s1s__chips {
  display: flex;
  gap: 6px;
  padding: 6px 20px 0;
  flex-wrap: wrap;
}
.s1s__chip {
  all: unset;
  box-sizing: border-box;
  background: #fff;
  border: 1px solid #D8CDB6;
  color: var(--gala-tinta);
  font-weight: 600;
  font-size: 0.75rem;
  min-height: 44px;
  padding: 0 13px;
  border-radius: 99px;
  cursor: pointer;
  white-space: nowrap;
  display: inline-flex;
  align-items: center;
  &:focus-visible { outline: 2px solid var(--gala-dagat); outline-offset: 2px; }
}
.s1s__chip--active {
  background: var(--gala-araw);
  border: 1.5px solid var(--gala-tinta);
  font-weight: 700;
}

.s1s__label {
  padding: 16px 20px 8px;
  font-weight: 700;
  font-size: 0.75rem;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: #6B6458;
}

.s1s__pad { margin: 0 20px; }

.s1s__card {
  background: #fff;
  border: 1px solid #EAE2D2;
  border-radius: 14px;
  padding: 0 12px;
}

.s1s__row {
  display: flex;
  gap: 10px;
  align-items: center;
  padding: 10px 0;
  border-bottom: 1px solid #F1EADB;
}
.s1s__row--last { border-bottom: none; }
.s1s__rowText { flex: 1; min-width: 0; }
.s1s__who {
  font-weight: 600;
  font-size: 0.75rem;
  line-height: 1.35;
  color: var(--gala-tinta);
}
.s1s__meta {
  font-family: var(--gala-font-mono);
  font-weight: 500;
  font-size: 0.75rem;
  color: #6B6458;
  margin-top: 2px;
}
.s1s__when {
  font-weight: 500;
  font-size: 0.75rem;
  color: #6B6458;
}

.s1s__avatar {
  width: 34px;
  height: 34px;
  flex: none;
  border-radius: 50%;
  font-weight: 700;
  font-size: 0.75rem;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}
.s1s__avatar--jeep { background: var(--gala-jeep); color: #fff; }
.s1s__avatar--dahon { background: #267A4C; color: #fff; }
.s1s__avatar--dagat { background: var(--gala-dagat); color: #fff; }
.s1s__avatar--ink { background: var(--gala-tinta); color: var(--gala-papel); }

.s1s__act {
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

.s1s__note {
  padding: 10px 20px 0;
  margin: 0;
  font-weight: 500;
  font-size: 0.75rem;
  line-height: 1.4;
  color: #6B6458;
}
</style>
