<template>
  <!-- Dev-only mirror of design/screens/6u.png. Type with calculator. -->
  <main class="s6u">
    <header class="s6u__bar">
      <button type="button" class="s6u__close" aria-label="Close">
        <span class="ms" aria-hidden="true">close</span>
      </button>
      <h1 class="s6u__title">Bagong gastos</h1>
      <span class="s6u__currencyChip">PHP</span>
    </header>

    <!-- Amount hero -->
    <div class="s6u__amt">
      <p class="s6u__expr">1,200 + 280</p>
      <p class="s6u__big">₱1,480</p>
      <p class="s6u__sub">Hapunan sa Kermit · Food · Bea paid</p>
    </div>

    <GSectionLabel label="Paano hatiin?" />
    <div class="s6u__chipRow">
      <GChip label="Pantay" :active="true" />
      <GChip label="Libre" />
      <GChip label="Per item" />
      <GChip label="Custom" />
    </div>

    <!-- Numeric pad: 4 rows × 4 keys -->
    <div class="s6u__pad" role="group" aria-label="Calculator keypad">
      <button v-for="k in keys" :key="k.label" type="button" class="s6u__key"
        :class="{ 's6u__key--op': k.op }"
        :aria-label="k.aria || k.label"
      >
        <span v-if="k.icon" class="ms" aria-hidden="true">{{ k.icon }}</span>
        <span v-else>{{ k.label }}</span>
      </button>
    </div>

    <!-- Footer: perhead caption + CTA -->
    <div class="s6u__footer">
      <p class="s6u__perHead">₱185 each · 8 people present</p>
      <GButton variant="red" class="s6u__cta">Save expense</GButton>
    </div>
  </main>
</template>

<script setup lang="ts">
import GSectionLabel from '@/components/g/GSectionLabel.vue'
import GChip from '@/components/g/GChip.vue'
import GButton from '@/components/g/GButton.vue'

const keys = [
  { label: '7' }, { label: '8' }, { label: '9' }, { label: '+', op: true },
  { label: '4' }, { label: '5' }, { label: '6' }, { label: '−', op: true, aria: 'minus' },
  { label: '1' }, { label: '2' }, { label: '3' }, { label: '⌫', op: true, icon: 'backspace', aria: 'backspace' },
  { label: '.' }, { label: '0' }, { label: '00' }, { label: '=', op: true }
]
</script>

<style scoped lang="scss">
.s6u {
  background: var(--gala-papel);
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  color: var(--gala-tinta);
  padding-bottom: 120px; // room for fixed footer
}

.s6u__bar {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 16px;
}
.s6u__close {
  all: unset;
  width: 32px; height: 32px;
  display: inline-flex; align-items: center; justify-content: center;
  cursor: pointer;
  .ms { font-size: 22px; }
}
.s6u__title {
  margin: 0;
  flex: 1;
  font-family: var(--gala-font-ui);
  font-weight: 700;
  font-size: 1rem;
}
.s6u__currencyChip {
  padding: 4px 10px;
  border-radius: 999px;
  border: 1px solid #D8CDB6;
  font-family: var(--gala-font-ui);
  font-weight: 600;
  font-size: 0.75rem;
}

.s6u__amt {
  text-align: center;
  margin: 8px 0 18px;
}
.s6u__expr {
  margin: 0;
  font-family: var(--gala-font-money);
  font-size: 0.875rem;
  color: var(--gala-muted);
}
.s6u__big {
  margin: 2px 0 4px;
  font-family: var(--gala-font-title);
  font-weight: 800;
  font-size: 3rem;
  letter-spacing: -0.03em;
  color: var(--gala-tinta);
  line-height: 1;
}
.s6u__sub {
  margin: 0;
  font-family: var(--gala-font-ui);
  font-size: 0.875rem;
  color: var(--gala-muted);
}

.s6u__chipRow {
  display: flex;
  gap: 8px;
  padding: 0 20px 12px;
  overflow-x: auto;
}

.s6u__pad {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 10px;
  padding: 0 20px;
}
.s6u__key {
  all: unset;
  box-sizing: border-box;
  min-height: 56px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 14px;
  background: #fff;
  border: 1px solid #ECE2CD;
  font-family: var(--gala-font-title);
  font-weight: 700;
  font-size: 1.5rem;
  color: var(--gala-tinta);
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;

  &:focus-visible {
    outline: 2px solid var(--gala-dagat);
    outline-offset: 2px;
  }
  .ms { font-size: 22px; }
}

.s6u__footer {
  position: fixed;
  left: 0; right: 0; bottom: 0;
  padding: 10px 20px 16px;
  background: var(--gala-papel);
  border-top: 1px solid transparent;
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.s6u__perHead {
  margin: 0;
  text-align: center;
  font-family: var(--gala-font-ui);
  font-size: 0.875rem;
  color: var(--gala-muted);
}
.s6u__cta {
  width: 100%;
}
</style>
