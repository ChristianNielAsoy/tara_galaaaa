<template>
  <!-- Dev-only mirror of design/screens/8a.png with hardcoded sample content.
       Ako · how to pay me, preferences, language. Never ships to production. -->
  <main class="s8a">
    <!-- Profile header: avatar + name + sub -->
    <header class="s8a__hero">
      <span class="s8a__avatar" aria-hidden="true">MG</span>
      <div class="s8a__who">
        <h1 class="s8a__name">Migs Garcia</h1>
        <p class="s8a__sub">3 barkadas · 7 trips</p>
      </div>
    </header>

    <!-- HOW TO PAY ME + Add -->
    <GSectionLabel label="How to pay me">
      <template #action>
        <a href="#" class="s8a__add">+ Add</a>
      </template>
    </GSectionLabel>
    <div class="s8a__pad">
      <GListCard>
        <GRow title="InstaPay QR" subtitle="Name on QR: MIGUEL G.">
          <template #avatar>
            <span class="ms s8a__pmIcon" aria-hidden="true">qr_code_2</span>
          </template>
          <template #right>
            <span class="s8a__default">Default</span>
          </template>
        </GRow>
        <GRow title="GCash" subtitle="0917 ••• 2210">
          <template #avatar>
            <span
              class="ms s8a__pmIcon s8a__pmIcon--blue"
              aria-hidden="true"
            >
              account_balance_wallet
            </span>
          </template>
          <template #right>
            <span class="ms s8a__chev" aria-hidden="true">chevron_right</span>
          </template>
        </GRow>
        <GRow title="BPI" subtitle="•••• 4471">
          <template #avatar>
            <span
              class="ms s8a__pmIcon s8a__pmIcon--muted"
              aria-hidden="true"
            >
              account_balance
            </span>
          </template>
          <template #right>
            <span class="ms s8a__chev" aria-hidden="true">chevron_right</span>
          </template>
        </GRow>
      </GListCard>
    </div>

    <!-- ABOUT ME chips -->
    <GSectionLabel label="About me · shared with my barkadas only" />
    <div class="s8a__chips">
      <span class="s8a__chip">No shrimp 🦐</span>
      <span class="s8a__chip">Window seat</span>
      <span class="s8a__chip">Shirt: L</span>
      <span class="s8a__chip">Emergency: Mama</span>
    </div>

    <!-- WIKA language picker -->
    <GSectionLabel label="Wika" />
    <div class="s8a__pad">
      <GSegment
        v-model="lang"
        :options="langOptions"
        aria-label="Language"
        variant="light"
      />
    </div>

    <!-- Preferences card: low-data + export -->
    <div class="s8a__pad s8a__pad--spaced">
      <GListCard>
        <!-- Low-data: GRow with switch in #right -->
        <GRow title="Low-data mode" subtitle="For weak signal on islands">
          <template #avatar>
            <span class="ms s8a__prefIcon" aria-hidden="true">
              signal_cellular_alt
            </span>
          </template>
          <template #right>
            <button
              type="button"
              class="s8a__toggle"
              :class="{ 's8a__toggle--on': lowData }"
              :aria-pressed="lowData"
              aria-label="Low-data mode"
              @click="lowData = !lowData"
            >
              <span class="s8a__thumb" aria-hidden="true" />
            </button>
          </template>
        </GRow>
        <GRow title="Export my data">
          <template #avatar>
            <span class="ms s8a__prefIcon" aria-hidden="true">download</span>
          </template>
          <template #right>
            <span class="ms s8a__chev" aria-hidden="true">chevron_right</span>
          </template>
        </GRow>
      </GListCard>
    </div>

    <div class="s8a__footer" aria-hidden="true" />
  </main>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import GSectionLabel from '@/components/g/GSectionLabel.vue'
import GListCard from '@/components/g/GListCard.vue'
import GRow from '@/components/g/GRow.vue'
import GSegment from '@/components/g/GSegment.vue'

const lang = ref<'en' | 'fil' | 'tgl'>('tgl')
const langOptions = [
  { value: 'en', label: 'English' },
  { value: 'fil', label: 'Filipino' },
  { value: 'tgl', label: 'Taglish' }
]
const lowData = ref(true)
</script>

<style scoped lang="scss">
.s8a {
  background: var(--gala-papel);
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  color: var(--gala-tinta);
}

.s8a__hero {
  padding: 16px 20px 0;
  display: flex;
  align-items: center;
  gap: 14px;
}
.s8a__avatar {
  width: 56px;
  height: 56px;
  flex: none;
  border-radius: 50%;
  background: var(--gala-tinta);
  color: var(--gala-papel);
  font-family: var(--gala-font-ui);
  font-weight: 700;
  font-size: 1.125rem; // 18px
  display: inline-flex;
  align-items: center;
  justify-content: center;
}
.s8a__who { min-width: 0; }
.s8a__name {
  margin: 0;
  font-family: var(--gala-font-title);
  font-weight: 800;
  font-size: 1.5rem; // 24px
  letter-spacing: -0.02em;
  color: var(--gala-tinta);
  line-height: 1.1;
}
.s8a__sub {
  margin: 2px 0 0;
  font-family: var(--gala-font-ui);
  font-weight: 500;
  font-size: 0.75rem; // 12px
  line-height: 1.4;
  color: var(--gala-muted);
}

.s8a__pad { margin: 0 20px; }
.s8a__pad--spaced { margin-top: 12px; }

.s8a__add {
  font-family: var(--gala-font-ui);
  font-weight: 600;
  font-size: 0.8125rem; // 13px
  color: var(--gala-dagat);
  text-decoration: none;

  &:focus-visible {
    outline: 2px solid var(--gala-dagat);
    outline-offset: 2px;
    border-radius: 4px;
  }
}

// Payment method row icons
.s8a__pmIcon {
  font-size: 22px;
  color: var(--gala-tinta);
}
.s8a__pmIcon--blue { color: var(--gala-dagat); }
.s8a__pmIcon--muted { color: var(--gala-muted); }

.s8a__default {
  font-family: var(--gala-font-ui);
  font-weight: 700;
  font-size: 0.75rem; // 12px
  color: #1F6B43; // dahon text (small text)
}

.s8a__chev {
  font-size: 18px;
  color: #8A8170;
}

// About-me chips: unselected, info-only chips
.s8a__chips {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  padding: 0 20px;
}
.s8a__chip {
  font-family: var(--gala-font-ui);
  font-weight: 600;
  font-size: 0.75rem; // 12px
  padding: 7px 12px;
  border-radius: 99px;
  background: #fff;
  border: 1px solid #D8CDB6;
  color: var(--gala-tinta);
  white-space: nowrap;
}

.s8a__prefIcon {
  font-size: 20px;
  color: var(--gala-muted);
}

// Toggle that matches design 8a (Low-data). Separate from GSwitch because
// here the icon sits on the left of the row and the switch is in GRow #right.
.s8a__toggle {
  all: unset;
  box-sizing: border-box;
  width: 38px;
  height: 22px;
  border-radius: 999px;
  background: #D8CDB6;
  position: relative;
  cursor: pointer;
  flex-shrink: 0;

  &:focus-visible {
    outline: 2px solid var(--gala-dagat);
    outline-offset: 2px;
  }
}
.s8a__thumb {
  position: absolute;
  top: 3px;
  left: 3px;
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background: #fff;
  transition: transform 150ms ease, background-color 150ms ease;

  @media (prefers-reduced-motion: reduce) { transition: none; }
}
.s8a__toggle--on {
  background: var(--gala-tinta);
  .s8a__thumb {
    transform: translateX(16px);
    background: var(--gala-araw);
  }
}

.s8a__footer { height: 80px; }
</style>
