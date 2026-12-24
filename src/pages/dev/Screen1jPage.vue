<template>
  <!-- Dev-only mirror of design/screens/1j.png.
       Barkada page — members avatar stack, Board tab with saved places and someday list. -->
  <main class="s1j">
    <header class="s1j__top">
      <button type="button" class="s1j__ico s1j__ico--btn" aria-label="Back">
        <span class="ms" aria-hidden="true">arrow_back</span>
      </button>
      <span class="s1j__title">Tropa ng UP</span>
      <button type="button" class="s1j__ico s1j__ico--btn" aria-label="Invite member">
        <span class="ms s1j__icoMuted" aria-hidden="true">person_add</span>
      </button>
    </header>

    <!-- Overlapping avatar row -->
    <div class="s1j__stack">
      <span class="s1j__av s1j__av--araw">BS</span>
      <span class="s1j__av s1j__av--ink">MG</span>
      <span class="s1j__av s1j__av--dahon">JO</span>
      <span class="s1j__av s1j__av--dagat">PI</span>
      <span class="s1j__av s1j__av--jeep">KT</span>
      <span class="s1j__av s1j__av--araw">RF</span>
      <span class="s1j__av s1j__av--dagat">CR</span>
      <span class="s1j__av s1j__av--dahon">EN</span>
    </div>

    <!-- Segmented tabs -->
    <div class="s1j__segment" role="tablist" aria-label="Barkada views">
      <button type="button" role="tab" aria-selected="false" class="s1j__seg">Overview</button>
      <button type="button" role="tab" aria-selected="false" class="s1j__seg">Members</button>
      <button type="button" role="tab" aria-selected="true" class="s1j__seg s1j__seg--active">Board</button>
    </div>

    <!-- Saved places -->
    <div class="s1j__label">
      <span>Saved places · 23</span>
      <button type="button" class="s1j__add">＋ Add</button>
    </div>
    <div class="s1j__pad">
      <div class="s1j__grid">
        <div v-for="p in places" :key="p.name" class="s1j__place">
          <div class="s1j__cover" aria-hidden="true"></div>
          <div class="s1j__placeBody">
            <div class="s1j__placeName">{{ p.name }}</div>
            <div class="s1j__placeMeta">{{ p.meta }}</div>
          </div>
        </div>
      </div>
    </div>

    <!-- Someday -->
    <div class="s1j__label s1j__label--spaced">
      <span>Someday</span>
    </div>
    <div class="s1j__pad">
      <div class="s1j__card">
        <div class="s1j__somedayRow">
          <span class="ms s1j__bookmark" aria-hidden="true">bookmark</span>
          <div class="s1j__somedayText">
            <div class="s1j__somedayName">Batanes</div>
            <div class="s1j__somedaySub">6 interested · ≈ ₱22k/head</div>
          </div>
          <button type="button" class="s1j__ghost">Make a trip</button>
        </div>
      </div>
    </div>
  </main>
</template>

<script setup lang="ts">
const places = [
  { name: 'Kermit', meta: 'Siargao · ★ 4.6 · 3 notes' },
  { name: 'Shaka Café', meta: 'Siargao · ★ 4.5' },
  { name: 'Café by the Ruins', meta: 'Baguio · ★ 4.3' },
  { name: 'Sugba Lagoon', meta: 'Siargao · day trip' }
] as const
</script>

<style scoped lang="scss">
.s1j {
  background: var(--gala-papel);
  min-height: 100vh;
  color: var(--gala-tinta);
  font-family: var(--gala-font-ui);
  padding-bottom: 96px;
}

.s1j__top {
  padding: 12px 20px 0;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
}
.s1j__ico--btn {
  all: unset;
  min-width: 44px;
  min-height: 44px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  color: var(--gala-tinta);
  .ms { font-size: 24px; }
  &:focus-visible { outline: 2px solid var(--gala-dagat); outline-offset: 2px; border-radius: 6px; }
}
.s1j__title {
  flex: 1;
  font-weight: 700;
  font-size: 0.9375rem;
  color: var(--gala-tinta);
}
.s1j__icoMuted { font-size: 22px; color: #6B6458; }

.s1j__stack {
  padding: 4px 20px 0;
  display: flex;
}
.s1j__av {
  width: 32px;
  height: 32px;
  flex: none;
  border-radius: 50%;
  border: 2px solid var(--gala-papel);
  font-weight: 700;
  font-size: 0.75rem;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  margin-left: -8px;

  &:first-child { margin-left: 0; }
}
.s1j__av--araw { background: var(--gala-araw); color: var(--gala-tinta); }
.s1j__av--ink { background: var(--gala-tinta); color: var(--gala-papel); }
.s1j__av--dahon { background: #267A4C; color: #fff; }
.s1j__av--dagat { background: var(--gala-dagat); color: #fff; }
.s1j__av--jeep { background: var(--gala-jeep); color: #fff; }

.s1j__segment {
  display: flex;
  gap: 4px;
  margin: 14px 20px 0;
  background: #F1EADB;
  border-radius: 12px;
  padding: 4px;
}
.s1j__seg {
  all: unset;
  box-sizing: border-box;
  flex: 1;
  text-align: center;
  font-weight: 600;
  font-size: 0.75rem;
  padding: 8px 0;
  border-radius: 9px;
  color: #6B6458;
  cursor: pointer;
  min-height: 36px;
  &:focus-visible { outline: 2px solid var(--gala-dagat); outline-offset: 2px; }
}
.s1j__seg--active {
  font-weight: 800;
  background: #fff;
  color: var(--gala-tinta);
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.s1j__label {
  padding: 16px 20px 8px;
  font-weight: 700;
  font-size: 0.75rem;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: #6B6458;
  display: flex;
  justify-content: space-between;
  align-items: baseline;
}
.s1j__label--spaced { padding-top: 16px; }

.s1j__add {
  all: unset;
  font-weight: 600;
  font-size: 0.75rem;
  color: var(--gala-dagat);
  text-transform: none;
  letter-spacing: 0;
  min-height: 44px;
  padding: 0 4px;
  display: inline-flex;
  align-items: center;
  cursor: pointer;
  &:focus-visible { outline: 2px solid var(--gala-dagat); outline-offset: 2px; border-radius: 6px; }
}

.s1j__pad { margin: 0 20px; }

.s1j__grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
}
.s1j__place {
  background: #fff;
  border: 1px solid #EAE2D2;
  border-radius: 12px;
  overflow: hidden;
}
.s1j__cover {
  height: 70px;
  background: repeating-linear-gradient(135deg, #E7DFCF 0 6px, #F1EADB 6px 12px);
}
.s1j__placeBody { padding: 8px 10px; }
.s1j__placeName {
  font-weight: 700;
  font-size: 0.8125rem;
  color: var(--gala-tinta);
}
.s1j__placeMeta {
  font-weight: 500;
  font-size: 0.75rem;
  color: #6B6458;
}

.s1j__card {
  background: #fff;
  border: 1px solid #EAE2D2;
  border-radius: 14px;
  padding: 0 12px;
}
.s1j__somedayRow {
  display: flex;
  gap: 10px;
  align-items: center;
  padding: 10px 0;
}
.s1j__bookmark {
  font-size: 20px;
  color: var(--gala-dagat);
}
.s1j__somedayText { flex: 1; min-width: 0; }
.s1j__somedayName {
  font-weight: 600;
  font-size: 0.8125rem;
}
.s1j__somedaySub {
  font-weight: 500;
  font-size: 0.75rem;
  line-height: 1.35;
  color: #6B6458;
}

.s1j__ghost {
  all: unset;
  background: #fff;
  color: var(--gala-tinta);
  border: 1px solid #D8CDB6;
  font-weight: 700;
  font-size: 0.75rem;
  padding: 8px 12px;
  border-radius: 10px;
  min-height: 44px;
  box-sizing: border-box;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  white-space: nowrap;
  &:focus-visible { outline: 2px solid var(--gala-dagat); outline-offset: 2px; }
}
</style>
