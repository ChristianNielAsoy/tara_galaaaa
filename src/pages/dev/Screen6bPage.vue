<template>
  <!-- Dev-only mirror of design/screens/6b.png. Per-item split. -->
  <main class="s6b">
    <header class="s6b__bar">
      <button type="button" class="s6b__back" aria-label="Back">
        <span class="ms" aria-hidden="true">arrow_back</span>
      </button>
      <h1 class="s6b__title">Lunch sa Kermit</h1>
      <span class="s6b__tot">₱2,480</span>
    </header>

    <div class="s6b__chipRow">
      <GChip label="Pantay" />
      <GChip label="Per item" :active="true" />
      <GChip label="Libre" />
      <GChip label="Shares" />
    </div>

    <GSectionLabel label="Items · tap to claim">
      <template #action>
        <a href="#" class="s6b__editScan">Edit scan</a>
      </template>
    </GSectionLabel>

    <!-- Items list -->
    <div class="s6b__pad">
      <div class="s6b__card">
        <div
          v-for="item in items"
          :key="item.name"
          class="s6b__item"
          :class="{ 's6b__item--mine': item.claimedByMe }"
        >
          <div class="s6b__itemText">
            <p class="s6b__itemName">{{ item.name }}</p>
            <p v-if="item.sub" class="s6b__itemSub" :class="{ 's6b__itemSub--warn': item.unclaimed }">
              {{ item.sub }}
            </p>
          </div>
          <div v-if="item.avatars?.length" class="s6b__avatars" aria-hidden="true">
            <span
              v-for="(a, i) in item.avatars"
              :key="i"
              class="s6b__avatar"
              :style="{ background: a.bg, color: a.fg }"
            >{{ a.label }}</span>
          </div>
          <span class="s6b__itemAmt">{{ item.amount }}</span>
        </div>
      </div>
    </div>

    <!-- Adjustments -->
    <div class="s6b__pad s6b__pad--spaced">
      <div class="s6b__card">
        <div class="s6b__adj">
          <span class="ms s6b__adjIcon" aria-hidden="true">elderly</span>
          <div class="s6b__adjText">
            <p class="s6b__adjName">Lola Nena · senior 20%</p>
            <p class="s6b__adjSub">Applied to her share only</p>
          </div>
          <span class="s6b__adjAmt s6b__adjAmt--credit">−₱56</span>
        </div>
        <div class="s6b__adj s6b__adj--last">
          <span class="ms s6b__adjIcon" aria-hidden="true">room_service</span>
          <div class="s6b__adjText">
            <p class="s6b__adjName">Service charge 10%</p>
            <p class="s6b__adjSub">Follows each person's items</p>
          </div>
          <span class="s6b__adjAmt">₱218</span>
        </div>
      </div>
    </div>

    <!-- Fixed footer -->
    <div class="s6b__footer">
      <div class="s6b__footerTop">
        <span class="s6b__footerLeft">
          <span class="ms s6b__warnIcon" aria-hidden="true">warning</span>
          1 item unclaimed
        </span>
        <GButton variant="outline" size="sm">Show QR to the table</GButton>
      </div>
      <GButton variant="dark" class="s6b__cta">Done · ₱622 is yours</GButton>
    </div>
  </main>
</template>

<script setup lang="ts">
import GChip from '@/components/g/GChip.vue'
import GSectionLabel from '@/components/g/GSectionLabel.vue'
import GButton from '@/components/g/GButton.vue'

const items = [
  {
    name: 'Tuna kinilaw',
    amount: '280',
    claimedByMe: true,
    avatars: [{ label: 'MG', bg: '#22201C', fg: '#fff' }]
  },
  {
    name: 'Seafood pizza',
    sub: '÷4 · ₱145',
    amount: '580',
    claimedByMe: true,
    avatars: [
      { label: 'MG', bg: '#22201C', fg: '#fff' },
      { label: 'JO', bg: '#267A4C', fg: '#fff' },
      { label: 'PI', bg: '#2A6FBF', fg: '#fff' },
      { label: 'KT', bg: '#C8402F', fg: '#fff' }
    ]
  },
  {
    name: 'Grilled liempo ×3',
    amount: '1,050',
    avatars: [
      { label: 'BS', bg: '#F2B21B', fg: '#22201C' },
      { label: 'RF', bg: '#F2B21B', fg: '#22201C' },
      { label: 'CR', bg: '#2A6FBF', fg: '#fff' }
    ]
  },
  {
    name: 'San Mig Light ×3',
    sub: '2 of 3 claimed',
    amount: '270',
    avatars: [{ label: 'JO', bg: '#267A4C', fg: '#fff' }]
  },
  {
    name: 'Mango shake',
    sub: 'unclaimed',
    unclaimed: true,
    amount: '140'
  }
]
</script>

<style scoped lang="scss">
.s6b {
  background: var(--gala-papel);
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  color: var(--gala-tinta);
  padding-bottom: 180px;
}

.s6b__bar {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 20px 0;
}
.s6b__back {
  all: unset;
  width: 44px; height: 44px;
  display: inline-flex; align-items: center; justify-content: center;
  margin-left: -8px;
  cursor: pointer;
  .ms { font-size: 22px; }
}
.s6b__title {
  margin: 0;
  flex: 1;
  font-family: var(--gala-font-ui);
  font-weight: 700;
  font-size: 0.9375rem;
}
.s6b__tot {
  font-family: var(--gala-font-money);
  font-weight: 600;
  font-size: 0.75rem;
  color: var(--gala-muted);
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}

.s6b__chipRow {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  padding: 14px 20px 0;
}

.s6b__pad { padding: 0 20px; }
.s6b__pad--spaced { margin-top: 10px; }

.s6b__editScan {
  color: var(--gala-dagat);
  font-family: var(--gala-font-ui);
  font-weight: 600;
  font-size: 0.75rem;
  text-decoration: none;
  text-transform: none;
  letter-spacing: 0;
}

.s6b__card {
  background: #fff;
  border: 1px solid #EAE2D2;
  border-radius: 14px;
  padding: 0 12px;
  overflow: hidden;
}

.s6b__item {
  display: flex;
  gap: 10px;
  align-items: center;
  padding: 10px 0;
  border-bottom: 1px solid #F1EADB;

  &:last-child { border-bottom: 0; }

  &--mine {
    background: #FDF0CC;
    margin: 0 -12px;
    padding: 10px 12px;
  }
}
.s6b__itemText { flex: 1; min-width: 0; }
.s6b__itemName {
  margin: 0;
  font-family: var(--gala-font-ui);
  font-weight: 600;
  font-size: 0.8125rem;
}
.s6b__itemSub {
  margin: 2px 0 0;
  font-family: var(--gala-font-ui);
  font-weight: 500;
  font-size: 0.75rem;
  color: var(--gala-muted);
  &--warn { color: var(--gala-jeep); }
}

.s6b__avatars {
  display: flex;
}
.s6b__avatar {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 22px;
  height: 22px;
  border-radius: 50%;
  border: 1.5px solid #fff;
  font-family: var(--gala-font-ui);
  font-weight: 700;
  font-size: 0.4375rem;
  margin-left: -6px;

  &:first-child { margin-left: 0; }
}
.s6b__itemAmt {
  font-family: var(--gala-font-money);
  font-weight: 600;
  font-size: 0.8125rem;
  color: var(--gala-tinta);
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}

.s6b__adj {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 11px 0;
  border-bottom: 1px solid #F1EADB;

  &--last { border-bottom: 0; }
}
.s6b__adjIcon { font-size: 20px; color: var(--gala-muted); }
.s6b__adjText { flex: 1; min-width: 0; }
.s6b__adjName {
  margin: 0;
  font-family: var(--gala-font-ui);
  font-weight: 600;
  font-size: 0.8125rem;
}
.s6b__adjSub {
  margin: 2px 0 0;
  font-family: var(--gala-font-ui);
  font-weight: 500;
  font-size: 0.75rem;
  color: var(--gala-muted);
}
.s6b__adjAmt {
  font-family: var(--gala-font-money);
  font-weight: 600;
  font-size: 0.8125rem;
  color: var(--gala-tinta);
  font-variant-numeric: tabular-nums;
  white-space: nowrap;

  &--credit { color: var(--gala-dahon-text); }
}

.s6b__footer {
  position: fixed;
  left: 0; right: 0; bottom: 0;
  padding: 12px 20px 22px;
  background: linear-gradient(transparent, var(--gala-papel) 22%);
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.s6b__footerTop {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
  font-family: var(--gala-font-ui);
  font-weight: 600;
  font-size: 0.75rem;
}
.s6b__footerLeft {
  display: inline-flex;
  align-items: center;
  gap: 4px;
}
.s6b__warnIcon { font-size: 16px; color: var(--gala-jeep); }
.s6b__cta { width: 100%; }
</style>
