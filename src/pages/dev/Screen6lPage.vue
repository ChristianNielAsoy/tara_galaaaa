<template>
  <!-- Dev-only mirror of design/screens/6l.png. Split editor (Shares view). -->
  <main class="s6l">
    <header class="s6l__bar">
      <button type="button" class="s6l__close" aria-label="Close">
        <span class="ms" aria-hidden="true">close</span>
      </button>
      <h1 class="s6l__title">Groceries · ₱3,215</h1>
    </header>

    <div class="s6l__chipRow">
      <GChip label="Pantay" />
      <GChip label="Per item" />
      <GChip label="Libre" />
      <GChip label="Shares" :active="true" />
      <GChip label="Exact" />
    </div>

    <GSectionLabel label="Shares · 9 total" />

    <div class="s6l__pad">
      <div class="s6l__card">
        <div
          v-for="(row, i) in rows"
          :key="row.name"
          class="s6l__row"
          :class="{ 's6l__row--last': i === rows.length - 1 }"
        >
          <span
            class="s6l__avatar"
            aria-hidden="true"
            :style="{ background: row.avatarBg, color: row.avatarFg }"
          >{{ row.initials }}</span>
          <div class="s6l__rowText">
            <p class="s6l__rowName">{{ row.name }}</p>
            <p class="s6l__rowAmt">{{ row.amount }}</p>
          </div>
          <div class="s6l__stepper">
            <button type="button" class="s6l__step" :aria-label="`Decrease ${row.name}`">
              <span class="ms" aria-hidden="true">remove</span>
            </button>
            <span class="s6l__count">{{ row.shares }}</span>
            <button type="button" class="s6l__step" :aria-label="`Increase ${row.name}`">
              <span class="ms" aria-hidden="true">add</span>
            </button>
          </div>
        </div>
      </div>
    </div>

    <div class="s6l__pad s6l__pad--spaced">
      <div class="s6l__note">
        <span class="ms s6l__noteIcon" aria-hidden="true">info</span>
        <span class="s6l__noteBody">Rounding leftover ₱0.01 goes to Pia (payer).</span>
      </div>
    </div>

    <div class="s6l__footer">
      <div class="s6l__footerRow">
        <span class="s6l__footerLabel">Left to assign</span>
        <span class="s6l__footerAmt">₱0.00</span>
      </div>
      <GButton variant="red" class="s6l__cta">Save split</GButton>
    </div>
  </main>
</template>

<script setup lang="ts">
import GChip from '@/components/g/GChip.vue'
import GSectionLabel from '@/components/g/GSectionLabel.vue'
import GButton from '@/components/g/GButton.vue'

const rows = [
  { name: 'Joanna + Pia (couple)', amount: '₱714.44', shares: 2, initials: 'JO', avatarBg: '#267A4C', avatarFg: '#fff' },
  { name: 'Bea',                   amount: '₱357.22', shares: 1, initials: 'BS', avatarBg: '#F2B21B', avatarFg: '#22201C' },
  { name: 'Migs',                  amount: '₱357.22', shares: 1, initials: 'MG', avatarBg: '#22201C', avatarFg: '#fff' },
  { name: 'Kat',                   amount: '₱357.22', shares: 1, initials: 'KT', avatarBg: '#C8402F', avatarFg: '#fff' },
  { name: 'Garcia family (3)',     amount: '₱1,071.67', shares: 3, initials: 'GF', avatarBg: '#2A6FBF', avatarFg: '#fff' },
  { name: 'Carlo',                 amount: '₱357.22', shares: 1, initials: 'CR', avatarBg: '#2A6FBF', avatarFg: '#fff' }
]
</script>

<style scoped lang="scss">
.s6l {
  background: var(--gala-papel);
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  color: var(--gala-tinta);
  padding-bottom: 180px;
}

.s6l__bar {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 20px 0;
}
.s6l__close {
  all: unset;
  width: 32px; height: 32px;
  display: inline-flex; align-items: center; justify-content: center;
  cursor: pointer;
  .ms { font-size: 22px; }
}
.s6l__title {
  margin: 0;
  flex: 1;
  font-family: var(--gala-font-ui);
  font-weight: 700;
  font-size: 0.9375rem;
}

.s6l__chipRow {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  padding: 14px 20px 0;
}

.s6l__pad { padding: 0 20px; }
.s6l__pad--spaced { margin-top: 10px; }

.s6l__card {
  background: #fff;
  border: 1px solid #EAE2D2;
  border-radius: 14px;
  padding: 0 14px;
}

.s6l__row {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 0;
  border-bottom: 1px solid #F1EADB;

  &--last { border-bottom: 0; }
}

.s6l__avatar {
  flex-shrink: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  border-radius: 50%;
  font-family: var(--gala-font-ui);
  font-weight: 800;
  font-size: 0.75rem;
}

.s6l__rowText {
  flex: 1;
  min-width: 0;
}
.s6l__rowName {
  margin: 0;
  font-family: var(--gala-font-ui);
  font-weight: 600;
  font-size: 0.875rem;
  color: var(--gala-tinta);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.s6l__rowAmt {
  margin: 2px 0 0;
  font-family: var(--gala-font-money);
  font-weight: 500;
  font-size: 0.75rem;
  color: var(--gala-muted);
  font-variant-numeric: tabular-nums;
}

.s6l__stepper {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-shrink: 0;
}
.s6l__step {
  all: unset;
  width: 32px;
  height: 32px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 8px;
  border: 1px solid #D8CDB6;
  background: #fff;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;

  &:focus-visible {
    outline: 2px solid var(--gala-dagat);
    outline-offset: 2px;
  }
  .ms { font-size: 18px; color: var(--gala-tinta); }
}
.s6l__count {
  display: inline-block;
  min-width: 20px;
  text-align: center;
  font-family: var(--gala-font-money);
  font-weight: 700;
  font-size: 0.9375rem;
  color: var(--gala-tinta);
  font-variant-numeric: tabular-nums;
}

.s6l__note {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  background: #F1EADB;
  border-radius: 12px;
  padding: 10px 12px;
  font-family: var(--gala-font-ui);
  font-weight: 500;
  font-size: 0.8125rem;
  color: var(--gala-tinta);
}
.s6l__noteIcon { font-size: 18px; color: var(--gala-muted); }
.s6l__noteBody { line-height: 1.4; }

.s6l__footer {
  position: fixed;
  left: 0; right: 0; bottom: 0;
  padding: 10px 20px 22px;
  background: linear-gradient(transparent, var(--gala-papel) 22%);
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.s6l__footerRow {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  font-family: var(--gala-font-ui);
}
.s6l__footerLabel {
  font-weight: 600;
  font-size: 0.9375rem;
  color: var(--gala-tinta);
}
.s6l__footerAmt {
  font-family: var(--gala-font-money);
  font-weight: 700;
  font-size: 1rem;
  color: var(--gala-dahon-text);
  font-variant-numeric: tabular-nums;
}
.s6l__cta { width: 100%; }
</style>
