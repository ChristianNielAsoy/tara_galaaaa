<template>
  <!-- Dev-only mirror of design/screens/6d.png. Hardcoded sample.
       Pera · Balances view. GSegment carries the 4 Pera views. -->
  <main class="s6d">
    <!-- Top row: PERA wordmark + sub + Akin chip (not a TripHeader) -->
    <header class="s6d__top">
      <div class="s6d__title">
        <h1 class="s6d__h1">PERA</h1>
        <p class="s6d__sub">Siargao · <GMoney :centavos="4892000" size="md" /> total</p>
      </div>
      <GButton variant="outline" size="sm" icon-left="account_balance_wallet">
        Akin
      </GButton>
    </header>

    <div class="s6d__pad">
      <GSegment
        v-model="view"
        :options="[
          { value: 'balances', label: 'Balances' },
          { value: 'gastos',   label: 'Gastos' },
          { value: 'ambagan',  label: 'Ambagan' },
          { value: 'budget',   label: 'Budget' }
        ]"
        :ariaLabel="'Pera view'"
      />
    </div>

    <!-- YOU OWE hero -->
    <div class="s6d__pad s6d__pad--spaced">
      <GHeroCard label="You owe">
        <div class="s6d__amtRow">
          <GMoney :centavos="186000" tone="owing" size="lg" />
        </div>

        <div class="s6d__owes">
          <div class="s6d__owe">
            <span class="s6d__badge s6d__badge--gold" aria-hidden="true">BS</span>
            <span class="s6d__oweName">Bea · GCash</span>
            <span class="s6d__oweRight">
              <GMoney :centavos="124000" size="md" />
              <GButton variant="red" size="sm">Pay</GButton>
            </span>
          </div>
          <div class="s6d__owe">
            <span class="s6d__badge s6d__badge--blue" aria-hidden="true">CR</span>
            <span class="s6d__oweName">Carlo · Maya</span>
            <span class="s6d__oweRight">
              <GMoney :centavos="62000" size="md" />
              <GButton variant="red" size="sm">Pay</GButton>
            </span>
          </div>
        </div>

        <p class="s6d__caption">
          Simplified from 7 debts to 2 transfers ·
          <a href="#" class="s6d__bakit">Bakit?</a>
        </p>
      </GHeroCard>
    </div>

    <GSectionLabel label="Owed to you" />

    <div class="s6d__pad">
      <GListCard>
        <GRow
          title="Joanna"
          subtitle="Marked paid · check your GCash"
        >
          <template #avatar>
            <span class="s6d__badge s6d__badge--green" aria-hidden="true">JO</span>
          </template>
          <template #right>
            <GMoney :centavos="45000" tone="owed" size="md" />
            <GButton variant="dark" size="sm">Got it</GButton>
          </template>
        </GRow>
      </GListCard>
    </div>

    <div class="s6d__pad s6d__pad--spaced">
      <GNote tone="info" icon="campaign">
        Gala reminds everyone on Fridays. No one has to chase.
      </GNote>
    </div>

    <div class="s6d__footer" aria-hidden="true" />
  </main>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import GSegment from '@/components/g/GSegment.vue'
import GHeroCard from '@/components/g/GHeroCard.vue'
import GSectionLabel from '@/components/g/GSectionLabel.vue'
import GListCard from '@/components/g/GListCard.vue'
import GRow from '@/components/g/GRow.vue'
import GButton from '@/components/g/GButton.vue'
import GNote from '@/components/g/GNote.vue'
import GMoney from '@/components/g/GMoney.vue'

const view = ref<string>('balances')
</script>

<style scoped lang="scss">
.s6d {
  background: var(--gala-papel);
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  color: var(--gala-tinta);
}

// ── Top row ───────────────────────────────────────────────────────────────
.s6d__top {
  padding: 16px 20px 0;
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
}

.s6d__title { display: flex; flex-direction: column; gap: 4px; min-width: 0; }
.s6d__h1 {
  margin: 0;
  font-family: var(--gala-font-title);
  font-weight: 800;
  font-size: 2rem;
  letter-spacing: -0.03em;
  line-height: 1;
  color: var(--gala-tinta);
}
.s6d__sub {
  margin: 0;
  display: inline-flex;
  align-items: baseline;
  gap: 4px;
  font-family: var(--gala-font-ui);
  font-weight: 500;
  font-size: 0.875rem;
  color: var(--gala-muted);
}

// ── Pads ──────────────────────────────────────────────────────────────────
.s6d__pad { margin: 12px 20px 0; }
.s6d__pad--spaced { margin-top: 14px; }

// ── Hero amount + owes rows ──────────────────────────────────────────────
.s6d__amtRow {
  display: flex;
  align-items: baseline;
  gap: 8px;
  padding-bottom: 8px;
  border-bottom: 1px solid var(--gala-card-border);
}

.s6d__owes {
  display: flex;
  flex-direction: column;
}

.s6d__owe {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 0;

  &:not(:last-child) {
    border-bottom: 1px solid #F1EADB;
  }
}

.s6d__oweName {
  flex: 1;
  min-width: 0;
  font-family: var(--gala-font-ui);
  font-weight: 600;
  font-size: 0.9375rem;
  color: var(--gala-tinta);
}

.s6d__oweRight {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  flex-shrink: 0;
}

.s6d__caption {
  margin: 4px 0 0;
  padding-top: 8px;
  border-top: 1px solid var(--gala-card-border);
  font-family: var(--gala-font-ui);
  font-weight: 500;
  font-size: 0.8125rem;
  color: var(--gala-muted);
}
.s6d__bakit {
  color: var(--gala-tinta);
  text-decoration: underline;
}

// ── Badges (reused on owes rows + Owed-to-you row) ───────────────────────
.s6d__badge {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-family: var(--gala-font-ui);
  font-weight: 700;
  font-size: 0.75rem;
  color: var(--gala-papel);
  flex-shrink: 0;
}
.s6d__badge--gold  { background: var(--gala-araw); color: var(--gala-tinta); }
.s6d__badge--blue  { background: var(--gala-dagat); }
.s6d__badge--green { background: var(--gala-dahon); }

.s6d__footer { height: 80px; }
</style>
