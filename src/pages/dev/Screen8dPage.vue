<template>
  <!-- Dev-only mirror of design/screens/8d.png.
       Add payment handle · QR upload & name check. -->
  <main class="s8d">
    <!-- Sheet top: × close + How to pay me title (not a GTopBar back) -->
    <header class="s8d__top">
      <button type="button" class="s8d__close" aria-label="Close">
        <span class="ms" aria-hidden="true">close</span>
      </button>
      <h1 class="s8d__title">How to pay me</h1>
    </header>

    <!-- 3-option segment for handle type -->
    <div class="s8d__pad s8d__pad--seg">
      <GSegment
        v-model="handleType"
        :options="typeOptions"
        aria-label="Handle type"
        variant="light"
      />
    </div>

    <!-- Dashed upload card -->
    <div class="s8d__pad s8d__pad--spaced">
      <div class="s8d__upload">
        <div class="s8d__qr" aria-hidden="true" />
        <span class="s8d__uploadName">qr-gcash-migs.png · uploaded</span>
      </div>
    </div>

    <!-- Read-from-QR notable card -->
    <div class="s8d__pad s8d__pad--spaced">
      <div class="s8d__notable">
        <div class="s8d__notableHead">
          <span class="ms s8d__verified" aria-hidden="true">verified</span>
          <span class="s8d__notableTitle">Gala read this from your QR</span>
        </div>
        <GListCard>
          <GRow title="Account name">
            <template #right>
              <span class="s8d__mono">MIGUEL G.</span>
            </template>
          </GRow>
          <GRow title="Network">
            <template #right>
              <span class="s8d__mono">GCash · InstaPay</span>
            </template>
          </GRow>
        </GListCard>
        <p class="s8d__notableFoot">
          Friends will see this name before they pay you.
        </p>
      </div>
    </div>

    <!-- Fixed footer CTA with papel-fade -->
    <footer class="s8d__footer">
      <button type="button" class="s8d__cta">Save · use as default</button>
    </footer>
  </main>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import GSegment from '@/components/g/GSegment.vue'
import GListCard from '@/components/g/GListCard.vue'
import GRow from '@/components/g/GRow.vue'

const handleType = ref<'qr' | 'ewallet' | 'bank'>('qr')
const typeOptions = [
  { value: 'qr', label: 'InstaPay QR' },
  { value: 'ewallet', label: 'GCash / Maya' },
  { value: 'bank', label: 'Bank' }
]
</script>

<style scoped lang="scss">
.s8d {
  background: var(--gala-papel);
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  color: var(--gala-tinta);
  position: relative;
  padding-bottom: 110px; // leave room for the fixed CTA
}

.s8d__top {
  padding: 12px 20px 0;
  display: flex;
  align-items: center;
  gap: 10px;
  min-height: 48px;
}
.s8d__close {
  all: unset;
  width: 32px;
  height: 32px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: var(--gala-tinta);
  cursor: pointer;

  .ms { font-size: 24px; color: inherit; }

  &:focus-visible {
    outline: 2px solid var(--gala-dagat);
    outline-offset: 2px;
    border-radius: 6px;
  }
}
.s8d__title {
  margin: 0;
  flex: 1;
  min-width: 0;
  font-family: var(--gala-font-ui);
  font-weight: 700;
  font-size: 0.9375rem; // 15px per design
  color: var(--gala-tinta);
}

.s8d__pad { margin: 0 20px; }
.s8d__pad--seg { margin-top: 14px; }
.s8d__pad--spaced { margin-top: 16px; }

// Dashed upload card
.s8d__upload {
  background: #fff;
  border: 1.5px dashed #D8CDB6;
  border-radius: 16px;
  padding: 16px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
}
.s8d__qr {
  width: 140px;
  height: 140px;
  border-radius: 10px;
  background: repeating-conic-gradient(var(--gala-tinta) 0 25%, #fff 0 50%) 0 0 / 12px 12px;
}
.s8d__uploadName {
  font-family: var(--gala-font-ui);
  font-weight: 500;
  font-size: 0.75rem; // 12px
  color: var(--gala-tinta);
}

// Notable card (reuses the "jeepney" style — ink border + araw drop-shadow)
.s8d__notable {
  background: #fff;
  border: 1.5px solid var(--gala-tinta);
  border-radius: 16px;
  box-shadow: 3px 3px 0 var(--gala-araw);
  padding: 14px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.s8d__notableHead {
  display: flex;
  align-items: center;
  gap: 8px;
}
.s8d__verified {
  font-size: 22px;
  color: #1F6B43; // dahon text
  font-variation-settings: 'FILL' 1;
}
.s8d__notableTitle {
  font-family: var(--gala-font-ui);
  font-weight: 700;
  font-size: 0.875rem; // 14px
  color: var(--gala-tinta);
}
.s8d__mono {
  font-family: var(--gala-font-mono);
  font-weight: 600;
  font-size: 0.8125rem; // 13px
  color: var(--gala-tinta);
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}
.s8d__notableFoot {
  margin: 0;
  font-family: var(--gala-font-ui);
  font-weight: 500;
  font-size: 0.75rem;
  line-height: 1.4;
  color: var(--gala-muted);
}

// Fixed CTA footer with papel fade-in
.s8d__footer {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  padding: 12px 20px 22px;
  background: linear-gradient(transparent, var(--gala-papel) 22%);
}

.s8d__cta {
  all: unset;
  box-sizing: border-box;
  display: block;
  width: 100%;
  min-height: 48px;
  padding: 15px 0;
  border-radius: 14px;
  background: var(--gala-tinta);
  color: var(--gala-papel);
  font-family: var(--gala-font-ui);
  font-weight: 700;
  font-size: 0.9375rem; // 15px per design
  text-align: center;
  cursor: pointer;

  &:focus-visible {
    outline: 2px solid var(--gala-dagat);
    outline-offset: 2px;
  }
}
</style>
