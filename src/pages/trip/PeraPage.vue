<template>
  <q-page>
    <!-- Pera header with Akin button (placeholder) -->
    <header class="pera-header">
      <div class="pera-header__title">
        <span class="pera-header__label title-display">PERA</span>
        <span class="pera-header__sub">{{ tripName }}</span>
      </div>
      <button
        class="pera-akin-btn"
        type="button"
        aria-label="Open my pocket (Akin)"
        @click="onOpenPocket"
      >
        <span class="ms ms--sm" aria-hidden="true">account_balance_wallet</span>
        Akin
      </button>
    </header>

    <div class="gala-placeholder" style="flex: 1">
      <span class="ms ms--lg" aria-hidden="true">payments</span>
      <p>Pera</p>
    </div>
  </q-page>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'

const route = useRoute()
const tripName = computed(() => `Trip ${route.params['id']}`)

function onOpenPocket() {
  // Phase 0 placeholder — Pocket screens (6ag–6ap) are Phase 2+
}
</script>

<style scoped>
.pera-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 20px 0;
}

.pera-header__title {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.pera-header__label {
  font: 800 30px / 1 'Bricolage Grotesque', system-ui, sans-serif;
  letter-spacing: -0.03em;
  color: var(--gala-tinta);
}

.pera-header__sub {
  font: 500 12px / 1.4 'Figtree', system-ui, sans-serif;
  color: var(--gala-muted);
}

/* Akin pill button — from design Gala 6 - Money.dc.html */
.pera-akin-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-height: 44px;
  padding: 0 14px;
  border-radius: 99px;
  border: 1.5px solid var(--gala-tinta);
  background: #fff;
  color: var(--gala-tinta);
  font: 700 12px / 1 'Figtree', system-ui, sans-serif;
  cursor: pointer;
  white-space: nowrap;
}

.pera-akin-btn:focus-visible {
  outline: 2px solid var(--gala-dagat);
  outline-offset: 2px;
}
</style>
