<template>
  <!-- Dev-only mirror of design/screens/6a.png. Hardcoded sample.
       Add expense form — the + button sheet. -->
  <main class="s6a">
    <GTopBar title="Bagong gastos" back-action back-icon="close" back-label="Close">
      <template #action>
        <GChip label="PHP" />
      </template>
    </GTopBar>

    <!-- 3 input-mode buttons -->
    <div class="s6a__modes">
      <GButton :variant="mode === 'scan' ? 'dark' : 'outline'" icon-left="receipt" @click="mode = 'scan'">Scan</GButton>
      <GButton :variant="mode === 'sabihin' ? 'dark' : 'outline'" icon-left="mic" @click="mode = 'sabihin'">Sabihin</GButton>
      <GButton :variant="mode === 'type' ? 'dark' : 'outline'" icon-left="dialpad" @click="mode = 'type'">Type</GButton>
    </div>

    <!-- Amount + context -->
    <div class="s6a__amount">
      <GMoney :centavos="248000" size="lg" />
      <p class="s6a__context">Lunch sa Kermit · Food · Day 2 stop</p>
    </div>

    <!-- Who paid card -->
    <div class="s6a__pad">
      <GListCard>
        <GRow title="Bea paid" subtitle="GCash">
          <template #avatar>
            <span class="s6a__badge s6a__badge--gold">BS</span>
          </template>
          <template #right>
            <a href="#" class="s6a__changeLink">Change</a>
          </template>
        </GRow>
      </GListCard>
    </div>

    <!-- Split mode chips -->
    <GSectionLabel label="Paano hatiin?" />
    <div class="s6a__chips">
      <GChip label="Pantay" :active="splitMode === 'equal'" @click="splitMode = 'equal'" />
      <GChip label="Per item" :active="splitMode === 'item'" @click="splitMode = 'item'" />
      <GChip label="More ways ▼" :active="splitMode === 'more'" @click="splitMode = 'more'" />
    </div>

    <!-- Participants checkboxes -->
    <div class="s6a__pad">
      <GListCard>
        <label class="s6a__row">
          <input type="checkbox" class="s6a__cb" checked />
          <span class="s6a__rowText">
            <span class="s6a__rowTitle">7 present</span>
            <span class="s6a__rowSub">From attendance</span>
          </span>
          <GMoney :centavos="35429" size="md" />
        </label>
        <label class="s6a__row">
          <input type="checkbox" class="s6a__cb" />
          <span class="s6a__rowText">
            <span class="s6a__rowTitle">Enzo</span>
            <span class="s6a__rowSub">Joins Day 3</span>
          </span>
          <span class="s6a__dash" aria-hidden="true">—</span>
        </label>
      </GListCard>
    </div>

    <!-- Fixed footer -->
    <div class="s6a__footer">
      <p class="s6a__caption">
        You'll owe Bea <GMoney :centavos="35500" size="sm" /> ·
        <a href="#" class="s6a__bakit">Bakit?</a>
      </p>
      <GButton variant="red">Save expense</GButton>
    </div>
  </main>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import GTopBar from '@/components/g/GTopBar.vue'
import GButton from '@/components/g/GButton.vue'
import GChip from '@/components/g/GChip.vue'
import GSectionLabel from '@/components/g/GSectionLabel.vue'
import GListCard from '@/components/g/GListCard.vue'
import GRow from '@/components/g/GRow.vue'
import GMoney from '@/components/g/GMoney.vue'

const mode = ref<'scan' | 'sabihin' | 'type'>('scan')
const splitMode = ref<'equal' | 'item' | 'more'>('equal')
</script>

<style scoped lang="scss">
.s6a {
  background: var(--gala-papel);
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  color: var(--gala-tinta);
  padding-bottom: 140px; // footer clearance
}

// GTopBar back icon is an × here
:deep(.g-topbar__back .ms) { font-size: 24px; }

// 3-mode buttons
.s6a__modes {
  padding: 8px 20px 0;
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 10px;
}
.s6a__modes :deep(.g-btn) { width: 100%; }

// Amount
.s6a__amount {
  margin: 18px 20px 4px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  text-align: center;
}
.s6a__context {
  margin: 0;
  font-family: var(--gala-font-ui);
  font-weight: 500;
  font-size: 0.9375rem;
  color: var(--gala-muted);
}

.s6a__pad { margin: 12px 20px 0; }

// Who-paid card: change link is right-aligned
.s6a__changeLink {
  font-family: var(--gala-font-ui);
  font-weight: 700;
  font-size: 0.9375rem;
  color: var(--gala-dagat);
  text-decoration: none;
}

.s6a__badge {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-family: var(--gala-font-ui);
  font-weight: 700;
  font-size: 0.75rem;
}
.s6a__badge--gold { background: var(--gala-araw); color: var(--gala-tinta); }

// Split chips row
.s6a__chips {
  padding: 0 20px;
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

// Participant rows with native checkboxes (styled)
.s6a__row {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 0;
  cursor: pointer;

  &:not(:last-child) {
    border-bottom: 1px solid #F1EADB;
  }
}
.s6a__cb {
  width: 22px;
  height: 22px;
  flex-shrink: 0;
  accent-color: var(--gala-dahon-text);
  cursor: pointer;
}
.s6a__rowText {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.s6a__rowTitle {
  font-family: var(--gala-font-ui);
  font-weight: 700;
  font-size: 1rem;
  color: var(--gala-tinta);
}
.s6a__rowSub {
  font-family: var(--gala-font-ui);
  font-weight: 500;
  font-size: 0.8125rem;
  color: var(--gala-muted);
}
.s6a__dash {
  font-family: var(--gala-font-money);
  color: var(--gala-muted);
}

// Fixed footer at bottom of viewport
.s6a__footer {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  background: var(--gala-papel);
  padding: 10px 20px 20px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  border-top: 1px solid var(--gala-card-border);
}
.s6a__caption {
  margin: 0;
  text-align: center;
  font-family: var(--gala-font-ui);
  font-weight: 500;
  font-size: 0.875rem;
  color: var(--gala-muted);
  display: inline-flex;
  align-items: baseline;
  gap: 4px;
  justify-content: center;
  flex-wrap: wrap;
}
.s6a__bakit {
  color: var(--gala-tinta);
  text-decoration: underline;
}
</style>
