<template>
  <!-- Dev-only mirror of design/screens/3f.png.
       Stop detail · map hero, title, actions, legs, money, thread. -->
  <main class="s3f">
    <!-- Map hero -->
    <section class="s3f__map" aria-hidden="true">
      <div class="s3f__sea" />
      <div class="s3f__road1" />
      <div class="s3f__road2" />
      <div class="s3f__pin">
        <span class="ms" aria-hidden="true">sailing</span>
      </div>
      <span class="s3f__attr">© OpenStreetMap</span>
      <button type="button" class="s3f__back" aria-label="Back">
        <span class="ms" aria-hidden="true">arrow_back</span>
      </button>
    </section>

    <!-- Eyebrow + title -->
    <div class="s3f__pad s3f__pad--top">
      <span class="s3f__eyebrow">Day 2 · 9:00 – 12:00 · open 7–5</span>
      <h1 class="s3f__title">Island hopping<br />sa Guyam</h1>
    </div>

    <!-- Action pills -->
    <div class="s3f__pad s3f__actions">
      <button type="button" class="s3f__actPrimary">Check in</button>
      <button type="button" class="s3f__actOutline">Directions</button>
      <button type="button" class="s3f__actOutline">Edit</button>
    </div>

    <!-- Getting there -->
    <GSectionLabel label="Getting there" />
    <div class="s3f__pad">
      <GListCard>
        <GRow title="From Kalinaw Villa" subtitle="Tricycle · 15 min · ~₱60 each · ride at plaza">
          <template #avatar>
            <span class="ms s3f__leg" aria-hidden="true">electric_rickshaw</span>
          </template>
          <template #right>
            <span class="s3f__mono">8:40</span>
          </template>
        </GRow>
      </GListCard>
    </div>

    <!-- Money here -->
    <GSectionLabel label="Money here">
      <template #action>
        <a href="#" class="s3f__add">＋ Add</a>
      </template>
    </GSectionLabel>
    <div class="s3f__pad">
      <GListCard>
        <GRow title="Boat rental ×2" subtitle="Bea · equal 8">
          <template #avatar>
            <span class="s3f__moneyIcon">
              <span class="ms" aria-hidden="true">sailing</span>
            </span>
          </template>
          <template #right>
            <span class="s3f__mono">₱3,000</span>
          </template>
        </GRow>
        <GRow title="Environmental fee" subtitle="Cash · each paid own">
          <template #avatar>
            <span class="s3f__moneyIcon">
              <span class="ms" aria-hidden="true">confirmation_number</span>
            </span>
          </template>
          <template #right>
            <span class="s3f__mono s3f__mono--muted">₱50/ea</span>
          </template>
        </GRow>
      </GListCard>
    </div>

    <!-- Thread -->
    <GSectionLabel label="Thread · 4" />
    <div class="s3f__pad">
      <GListCard>
        <GRow title="Joanna: dala ba tayo snorkel?" subtitle="Pia: may rental sa pier, ₱150">
          <template #avatar>
            <span class="s3f__avatar s3f__avatar--green">JO</span>
          </template>
        </GRow>
      </GListCard>
    </div>

    <div class="s3f__footer" aria-hidden="true" />
  </main>
</template>

<script setup lang="ts">
import GSectionLabel from '@/components/g/GSectionLabel.vue'
import GListCard from '@/components/g/GListCard.vue'
import GRow from '@/components/g/GRow.vue'
</script>

<style scoped lang="scss">
.s3f {
  background: var(--gala-papel);
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  color: var(--gala-tinta);
  position: relative;
}

// Map hero (illustrative, no real map)
.s3f__map {
  position: relative;
  height: 120px;
  flex: none;
  background: #EAE6D6;
  overflow: hidden;
}
.s3f__sea {
  position: absolute;
  right: -40px;
  top: -30px;
  width: 220px;
  height: 260px;
  border-radius: 50%;
  background: #C9DFEA;
}
.s3f__road1 {
  position: absolute;
  left: 0;
  right: 0;
  top: 46%;
  height: 6px;
  background: #fff;
  transform: rotate(-8deg);
}
.s3f__road2 {
  position: absolute;
  top: 0;
  bottom: 0;
  left: 38%;
  width: 5px;
  background: #fff;
  transform: rotate(12deg);
}
.s3f__pin {
  position: absolute;
  left: 50%;
  top: 50%;
  transform: translate(-50%, -50%);
  width: 34px;
  height: 34px;
  border-radius: 50%;
  background: var(--gala-araw);
  border: 2px solid var(--gala-tinta);
  display: flex;
  align-items: center;
  justify-content: center;

  .ms { font-size: 18px; color: var(--gala-tinta); }
}
.s3f__attr {
  position: absolute;
  right: 6px;
  bottom: 4px;
  font-family: var(--gala-font-ui);
  font-weight: 500;
  font-size: 0.5rem;
  color: var(--gala-muted);
}
.s3f__back {
  all: unset;
  position: absolute;
  top: 12px;
  left: 16px;
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;

  .ms { font-size: 20px; color: var(--gala-tinta); }

  &:focus-visible {
    outline: 2px solid var(--gala-dagat);
    outline-offset: 2px;
  }
}

.s3f__pad { padding: 0 20px; }
.s3f__pad--top { padding-top: 14px; }

.s3f__eyebrow {
  font-family: var(--gala-font-ui);
  font-weight: 700;
  font-size: 0.75rem;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--gala-muted);
}
.s3f__title {
  margin: 4px 0 0;
  font-family: var(--gala-font-title);
  font-weight: 800;
  font-size: 1.875rem; // 30px
  line-height: 1;
  letter-spacing: -0.02em;
  color: var(--gala-tinta);
}

.s3f__actions {
  display: flex;
  gap: 6px;
  padding-top: 12px;
}
.s3f__actPrimary,
.s3f__actOutline {
  all: unset;
  box-sizing: border-box;
  font-family: var(--gala-font-ui);
  font-weight: 700;
  font-size: 0.75rem;
  padding: 8px 12px;
  border-radius: 10px;
  min-height: 36px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  white-space: nowrap;

  &:focus-visible {
    outline: 2px solid var(--gala-dagat);
    outline-offset: 2px;
  }
}
.s3f__actPrimary {
  background: var(--gala-tinta);
  color: var(--gala-papel);
}
.s3f__actOutline {
  background: #fff;
  color: var(--gala-tinta);
  border: 1px solid #D8CDB6;
}

.s3f__leg { font-size: 20px; color: var(--gala-tinta); }

.s3f__mono {
  font-family: var(--gala-font-mono);
  font-weight: 600;
  font-size: 0.8125rem;
  color: var(--gala-tinta);
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}
.s3f__mono--muted { color: var(--gala-muted); }

.s3f__add {
  font-family: var(--gala-font-ui);
  font-weight: 600;
  font-size: 0.8125rem;
  color: var(--gala-dagat);
  text-decoration: none;
}

.s3f__moneyIcon {
  width: 30px;
  height: 30px;
  flex: none;
  border-radius: 50%;
  background: #F1EADB;
  color: var(--gala-tinta);
  display: flex;
  align-items: center;
  justify-content: center;

  .ms { font-size: 16px; color: inherit; }
}

.s3f__avatar {
  width: 26px;
  height: 26px;
  flex: none;
  border-radius: 50%;
  color: #fff;
  font-family: var(--gala-font-ui);
  font-weight: 700;
  font-size: 0.5rem; // 8px per design
  display: flex;
  align-items: center;
  justify-content: center;
}
.s3f__avatar--green { background: #267A4C; }

.s3f__footer { height: 80px; }
</style>
