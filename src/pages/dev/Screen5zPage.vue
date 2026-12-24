<template>
  <!-- Dev-only mirror of design/screens/5z.png. Daily briefing. -->
  <main class="s5z">
    <div class="s5z__pad s5z__pad--spaced">
      <p class="s5z__eyebrow">DAY 3 OF 5 · THU APR 4</p>
      <h1 class="s5z__headline">Magandang<br>umaga, Bea</h1>
    </div>

    <div class="s5z__pad s5z__pad--spaced">
      <GHeroCard>
        <template #label>Leave-by</template>
        <template #meta>
          <span class="s5z__heroMeta">
            <span class="s5z__time">7:30</span>
            <span class="s5z__ampm">AM</span>
          </span>
        </template>
        <p class="s5z__leaveText">Lobby → Magpupungko tide pool · low tide 10:40</p>
        <p class="s5z__weather">
          <span class="ms s5z__weatherIcon" aria-hidden="true">partly_cloudy_day</span>
          31° · rain 20% after 4 PM · sunset 5:41
        </p>
      </GHeroCard>
    </div>

    <GSectionLabel label="Today" />

    <div class="s5z__pad">
      <GListCard>
        <GRow title="Magpupungko tide pool" subtitle="9:00 · 2 hrs">
          <template #avatar>
            <span class="ms s5z__rowIcon" aria-hidden="true">pool</span>
          </template>
          <template #right>
            <span class="s5z__rowTime">9:00</span>
          </template>
        </GRow>
        <GRow title="Lunch sa Daku" subtitle="12:30 · your order is in">
          <template #avatar>
            <span class="ms s5z__rowIcon" aria-hidden="true">restaurant</span>
          </template>
          <template #right>
            <span class="s5z__rowTime">12:30</span>
          </template>
        </GRow>
        <GRow title="Bangka → GL port" subtitle="Leave by 4:40 · last trip 5:30">
          <template #avatar>
            <span class="ms s5z__rowIcon" aria-hidden="true">sailing</span>
          </template>
          <template #right>
            <span class="s5z__rowTime">4:40</span>
          </template>
        </GRow>
      </GListCard>
    </div>

    <GSectionLabel label="Kailangan ka" />

    <div class="s5z__pad">
      <div class="s5z__owe">
        <span class="ms s5z__oweIcon" aria-hidden="true">payments</span>
        <div class="s5z__oweText">
          <p class="s5z__oweTitle">You owe Bea ₱1,860</p>
          <p class="s5z__oweSub">Due before Apr 6</p>
        </div>
        <GButton variant="red" size="sm">Pay</GButton>
      </div>
    </div>

    <div class="s5z__footer" aria-hidden="true" />
  </main>
</template>

<script setup lang="ts">
import GHeroCard from '@/components/g/GHeroCard.vue'
import GSectionLabel from '@/components/g/GSectionLabel.vue'
import GListCard from '@/components/g/GListCard.vue'
import GRow from '@/components/g/GRow.vue'
import GButton from '@/components/g/GButton.vue'
</script>

<style scoped lang="scss">
.s5z {
  background: var(--gala-papel);
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  color: var(--gala-tinta);
}

.s5z__pad { padding: 0 20px; }
.s5z__pad--spaced { margin-top: 18px; }

.s5z__eyebrow {
  margin: 0;
  font-family: var(--gala-font-ui);
  font-weight: 700;
  font-size: 0.75rem;
  letter-spacing: 0.06em;
  color: var(--gala-muted);
}
.s5z__headline {
  margin: 4px 0 0;
  font-family: var(--gala-font-title);
  font-weight: 800;
  font-size: 2.5rem;
  letter-spacing: -0.03em;
  line-height: 1.0;
}

.s5z__heroMeta {
  display: inline-flex;
  align-items: baseline;
  gap: 4px;
  color: var(--gala-tinta);
}
.s5z__time {
  font-family: var(--gala-font-title);
  font-weight: 800;
  font-size: 1.75rem;
  letter-spacing: -0.02em;
}
.s5z__ampm {
  font-family: var(--gala-font-title);
  font-weight: 800;
  font-size: 1.125rem;
  color: var(--gala-tinta);
}

.s5z__leaveText {
  margin: 0;
  font-family: var(--gala-font-ui);
  font-weight: 700;
  font-size: 1rem;
  line-height: 1.3;
  color: var(--gala-tinta);
}
.s5z__weather {
  margin: 6px 0 0;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-family: var(--gala-font-ui);
  font-weight: 500;
  font-size: 0.875rem;
  color: var(--gala-muted);
}
.s5z__weatherIcon { font-size: 18px; color: var(--gala-muted); }

.s5z__rowIcon { font-size: 24px; color: var(--gala-muted); }
.s5z__rowTime {
  font-family: var(--gala-font-money);
  font-weight: 600;
  font-size: 0.9375rem;
  color: var(--gala-tinta);
  font-variant-numeric: tabular-nums;
}

.s5z__owe {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px 16px;
  background: #fff;
  border: 1px solid #EAE2D2;
  border-radius: 14px;
}
.s5z__oweIcon { font-size: 24px; color: var(--gala-muted); }
.s5z__oweText { flex: 1; min-width: 0; }
.s5z__oweTitle {
  margin: 0;
  font-family: var(--gala-font-ui);
  font-weight: 700;
  font-size: 0.9375rem;
}
.s5z__oweSub {
  margin: 2px 0 0;
  font-family: var(--gala-font-ui);
  font-weight: 500;
  font-size: 0.8125rem;
  color: var(--gala-muted);
}

.s5z__footer { height: 80px; }
</style>
