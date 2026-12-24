<template>
  <!-- Dev-only mirror of design/screens/6aq.png. Gastos tab, empty. -->
  <main class="s6aq">
    <header class="s6aq__bar">
      <h1 class="s6aq__title">PERA</h1>
      <div class="s6aq__actions">
        <span class="s6aq__akinChip">
          <span class="ms" aria-hidden="true">account_balance_wallet</span>
          Akin
        </span>
        <button type="button" class="s6aq__iconBtn" aria-label="Search">
          <span class="ms" aria-hidden="true">search</span>
        </button>
      </div>
    </header>

    <div class="s6aq__pad s6aq__pad--spaced">
      <GSegment
        v-model="segment"
        :options="[
          { value: 'balances', label: 'Balances' },
          { value: 'gastos', label: 'Gastos' },
          { value: 'ambagan', label: 'Ambagan' },
          { value: 'budget', label: 'Budget' }
        ]"
        aria-label="Pera view"
      />
    </div>

    <div class="s6aq__pad s6aq__pad--spaced">
      <GEmptyState
        icon="receipt_long"
        title="Wala pang gastos"
        body="Log the first one. Three taps lang."
      >
        <GButton variant="red" icon-left="add">Add expense</GButton>
      </GEmptyState>
    </div>

    <div class="s6aq__footer" aria-hidden="true" />
  </main>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import GSegment from '@/components/g/GSegment.vue'
import GEmptyState from '@/components/g/GEmptyState.vue'
import GButton from '@/components/g/GButton.vue'

const segment = ref<'balances' | 'gastos' | 'ambagan' | 'budget'>('gastos')
</script>

<style scoped lang="scss">
.s6aq {
  background: var(--gala-papel);
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  color: var(--gala-tinta);
}

.s6aq__bar {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 16px 20px 0;
}
.s6aq__title {
  margin: 0;
  flex: 1;
  font-family: var(--gala-font-title);
  font-weight: 800;
  font-size: 2.25rem;
  letter-spacing: -0.02em;
}
.s6aq__actions { display: flex; align-items: center; gap: 6px; }
.s6aq__akinChip {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 8px 14px;
  min-height: 40px;
  border-radius: 999px;
  background: #fff;
  border: 1px solid var(--gala-tinta);
  font-family: var(--gala-font-ui);
  font-weight: 700;
  font-size: 0.875rem;
  color: var(--gala-tinta);
  .ms { font-size: 18px; }
}
.s6aq__iconBtn {
  all: unset;
  width: 40px; height: 40px;
  display: inline-flex; align-items: center; justify-content: center;
  cursor: pointer;
  .ms { font-size: 22px; color: var(--gala-tinta); }
}

.s6aq__pad { padding: 0 20px; }
.s6aq__pad--spaced { margin-top: 18px; }

.s6aq__footer { height: 80px; }
</style>
