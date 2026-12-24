<template>
  <!-- Dev-only mirror of design/screens/8c.png. Home in Filipino —
       same shape as 1a with all strings in Filipino / Taglish. -->
  <main class="s8c">
    <header class="s8c__top">
      <h1 class="s8c__wordmark">Gala<span class="s8c__bang">!</span></h1>
      <span class="s8c__avatar" aria-hidden="true">MG</span>
    </header>

    <div class="s8c__pad">
      <GHeroCard label="Kabuuan · lahat ng barkada">
        <template #meta>
          <a href="#" class="s8c__bakit">Bakit?</a>
        </template>
        <div class="s8c__amtRow">
          <GMoney :centavos="-141000" :signed="true" tone="owing" size="lg" />
          <span class="s8c__amtSub">netong balanse</span>
        </div>
        <p class="s8c__split">
          May utang ka <GMoney :centavos="186000" tone="owing" size="sm" />
          <span class="s8c__dot" aria-hidden="true">·</span>
          Utang sa iyo <GMoney :centavos="45000" tone="owed" size="sm" />
        </p>
        <template #action>
          <GButton variant="dark">Magbayad · 2 padala</GButton>
        </template>
      </GHeroCard>
    </div>

    <GSectionLabel label="Mga lakad" />

    <div class="s8c__pad">
      <FeaturedTripCard
        to="/"
        title="SIARGAO SUMMER '27"
        meta="Abr 2–6 · 23 araw na lang"
        next-step="Susunod mong gagawin: magbayad ng ₱1,500"
        stage-label="Ambagan"
      />
    </div>

    <GSectionLabel label="Mga barkada" />

    <div class="s8c__pad">
      <GListCard>
        <GRow title="Tropa ng UP" subtitle="8 kasapi">
          <template #avatar>
            <span class="s8c__badge">T</span>
          </template>
          <template #right>
            <GMoney :centavos="-186000" :signed="true" tone="owing" size="md" />
          </template>
        </GRow>
      </GListCard>
    </div>

    <div class="s8c__footer" aria-hidden="true" />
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
.s8c {
  background: var(--gala-papel);
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  color: var(--gala-tinta);
}

.s8c__top {
  padding: 14px 20px 0;
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.s8c__wordmark {
  margin: 0;
  font-family: var(--gala-font-title);
  font-weight: 800;
  font-size: 1.75rem;
  letter-spacing: -0.03em;
  line-height: 1;
}
.s8c__bang { color: var(--gala-jeep); }
.s8c__avatar {
  width: 32px;
  height: 32px;
  flex-shrink: 0;
  border-radius: 50%;
  background: var(--gala-tinta);
  color: var(--gala-papel);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-family: var(--gala-font-ui);
  font-weight: 700;
  font-size: 0.6875rem;
}

.s8c__pad { margin: 16px 20px 0; }

.s8c__amtRow {
  display: flex;
  align-items: baseline;
  gap: 8px;
}
.s8c__amtSub {
  font-family: var(--gala-font-ui);
  font-weight: 500;
  font-size: 0.8125rem;
  color: var(--gala-muted);
}
.s8c__split {
  margin: 0;
  display: inline-flex;
  align-items: baseline;
  gap: 4px;
  flex-wrap: wrap;
  font-family: var(--gala-font-ui);
  font-weight: 500;
  font-size: 0.8125rem;
  color: var(--gala-muted);
}
.s8c__dot { margin: 0 4px; }
.s8c__bakit {
  font-family: var(--gala-font-ui);
  font-weight: 500;
  font-size: 0.8125rem;
  color: var(--gala-tinta);
  text-decoration: underline;
}

.s8c__badge {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: var(--gala-canvas);
  color: var(--gala-tinta);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-family: var(--gala-font-ui);
  font-weight: 700;
  font-size: 0.9375rem;
}

.s8c__footer { height: 80px; }
</style>
