<template>
  <!-- Dev-only mirror of design/screens/1a.png with hardcoded sample content.
       Never ships to production. Lets screenshot tooling compare pixels. -->
  <main class="s1a">
    <!-- Top bar: Gala! wordmark + avatar -->
    <header class="s1a__top">
      <h1 class="s1a__wordmark">Gala<span class="s1a__bang">!</span></h1>
      <span class="s1a__avatar" aria-hidden="true">MG</span>
    </header>

    <!-- Overall balance hero -->
    <div class="s1a__pad">
      <GHeroCard label="Overall · lahat ng barkada">
        <template #meta>
          <a href="#" class="s1a__bakit">Bakit?</a>
        </template>
        <div class="s1a__amtRow">
          <GMoney :centavos="-141000" :signed="true" tone="owing" size="lg" />
          <span class="s1a__amtSub">net</span>
        </div>
        <p class="s1a__split">
          Owe <GMoney :centavos="186000" tone="owing" size="sm" />
          <span class="s1a__dot" aria-hidden="true">·</span>
          Owed <GMoney :centavos="45000" tone="owed" size="sm" />
        </p>
        <template #action>
          <GButton variant="dark">Settle up · 2 transfers</GButton>
        </template>
      </GHeroCard>
    </div>

    <!-- Trips -->
    <GSectionLabel label="Trips" />

    <div class="s1a__pad">
      <FeaturedTripCard
        to="/"
        title="SIARGAO SUMMER '27"
        meta="Apr 2–6 · Tropa ng UP · 23 araw na lang"
        next-step="Your next step: pay ₱1,500 ambagan"
        stage-label="Collect"
      />
    </div>

    <div class="s1a__pad s1a__pad--spaced">
      <GListCard>
        <GRow
          title="Baguio Weekend"
          subtitle="Office Tropa · Deciding dates · 1 vote waiting"
          to="/"
          chevron
        >
          <template #avatar>
            <span class="s1a__badge s1a__badge--blue">B</span>
          </template>
        </GRow>
      </GListCard>
    </div>

    <!-- Barkadas -->
    <div class="s1a__sectionRow">
      <GSectionLabel label="Barkadas">
        <template #action>
          <a href="#" class="s1a__action">+ Quick split</a>
        </template>
      </GSectionLabel>
    </div>

    <div class="s1a__pad">
      <GListCard>
        <GRow title="Tropa ng UP" subtitle="8 members">
          <template #avatar>
            <span class="s1a__badge s1a__badge--muted">T</span>
          </template>
          <template #right>
            <GMoney :centavos="-186000" :signed="true" tone="owing" size="md" />
          </template>
        </GRow>
        <GRow title="Office Tropa" subtitle="Inuman Fri · 1 open split">
          <template #avatar>
            <span class="s1a__badge s1a__badge--muted">O</span>
          </template>
          <template #right>
            <GMoney :centavos="45000" :signed="true" tone="owed" size="md" />
          </template>
        </GRow>
      </GListCard>
    </div>

    <!-- Bottom spacer so last card doesn't hug the tab area. -->
    <div class="s1a__footer" aria-hidden="true" />
  </main>
</template>

<script setup lang="ts">
import GHeroCard from '@/components/g/GHeroCard.vue'
import GSectionLabel from '@/components/g/GSectionLabel.vue'
import GListCard from '@/components/g/GListCard.vue'
import GRow from '@/components/g/GRow.vue'
import GButton from '@/components/g/GButton.vue'
import GMoney from '@/components/g/GMoney.vue'
import FeaturedTripCard from '@/components/home/FeaturedTripCard.vue'
</script>

<style scoped lang="scss">
.s1a {
  background: var(--gala-papel);
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  color: var(--gala-tinta);
}

.s1a__top {
  padding: 14px 20px 0;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.s1a__wordmark {
  margin: 0;
  font-family: var(--gala-font-title);
  font-weight: 800;
  font-size: 1.75rem; // 28px
  letter-spacing: -0.03em;
  line-height: 1;
  color: var(--gala-tinta);
}

.s1a__bang { color: var(--gala-jeep); }

.s1a__avatar {
  width: 32px;
  height: 32px;
  flex-shrink: 0;
  border-radius: 50%;
  background: var(--gala-tinta);
  color: var(--gala-papel);
  font-family: var(--gala-font-ui);
  font-weight: 700;
  font-size: 0.6875rem;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.s1a__pad { margin: 16px 20px 0; }
.s1a__pad--spaced { margin-top: 10px; }

.s1a__amtRow {
  display: flex;
  align-items: baseline;
  gap: 8px;
}

.s1a__amtSub {
  font-family: var(--gala-font-ui);
  font-weight: 500;
  font-size: 0.75rem;
  color: var(--gala-muted);
}

.s1a__split {
  margin: 0;
  font-family: var(--gala-font-ui);
  font-weight: 500;
  font-size: 0.8125rem;
  color: var(--gala-muted);
  display: inline-flex;
  align-items: baseline;
  gap: 4px;
  flex-wrap: wrap;
}

.s1a__dot { margin: 0 4px; color: var(--gala-muted); }

.s1a__bakit {
  font-family: var(--gala-font-ui);
  font-weight: 500;
  font-size: 0.8125rem;
  color: var(--gala-tinta);
  text-decoration: underline;
}

.s1a__sectionRow {
  // GSectionLabel already has its own padding; nothing to add here.
}

.s1a__action {
  font-family: var(--gala-font-ui);
  font-weight: 700;
  font-size: 0.9375rem;
  color: var(--gala-dagat);
  text-decoration: none;
}

.s1a__badge {
  width: 32px;
  height: 32px;
  border-radius: 10px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-family: var(--gala-font-ui);
  font-weight: 700;
  font-size: 0.9375rem;
  color: var(--gala-papel);
}
.s1a__badge--blue  { background: var(--gala-dagat); border-radius: 10px; }
.s1a__badge--muted {
  background: var(--gala-canvas);
  color: var(--gala-tinta);
  border-radius: 50%;
}

.s1a__footer { height: 80px; }
</style>
