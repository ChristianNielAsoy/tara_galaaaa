<template>
  <!-- Dev-only mirror of design/screens/6ae.png. Undo bar pattern. -->
  <main class="s6ae">
    <header class="s6ae__bar">
      <button type="button" class="s6ae__back" aria-label="Back">
        <span class="ms" aria-hidden="true">arrow_back</span>
      </button>
      <h1 class="s6ae__title">Gastos</h1>
    </header>

    <GSectionLabel label="Today" />
    <div class="s6ae__pad">
      <GListCard>
        <GRow title="Lunch sa Kermit" subtitle="Bea paid · 7 present">
          <template #right>
            <span class="s6ae__amt">₱2,480</span>
          </template>
        </GRow>
        <GRow title="Grab to pier" subtitle="Migs paid · split 3">
          <template #right>
            <span class="s6ae__amt">₱180</span>
          </template>
        </GRow>
      </GListCard>
    </div>

    <p class="s6ae__caption">
      After you save, delete or mark something, a bar like this stays for 10 seconds:
    </p>

    <!-- Fixed stack of undo bars at the bottom -->
    <div class="s6ae__undoStack" role="status" aria-label="Undo examples">
      <div v-for="(bar, i) in bars" :key="i" class="s6ae__undo">
        <span class="s6ae__undoText">{{ bar }}</span>
        <button type="button" class="s6ae__undoBtn" aria-label="Undo">Undo</button>
      </div>
    </div>
  </main>
</template>

<script setup lang="ts">
import GSectionLabel from '@/components/g/GSectionLabel.vue'
import GListCard from '@/components/g/GListCard.vue'
import GRow from '@/components/g/GRow.vue'

const bars = [
  'Expense saved',
  'Marked paid · ₱1,500 to Bea',
  'Gas Day 1 deleted'
]
</script>

<style scoped lang="scss">
.s6ae {
  background: var(--gala-papel);
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  color: var(--gala-tinta);
  padding-bottom: 260px;
}

.s6ae__bar {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 16px;
}
.s6ae__back {
  all: unset;
  width: 44px; height: 44px;
  display: inline-flex; align-items: center; justify-content: center;
  margin-left: -8px;
  cursor: pointer;
  .ms { font-size: 22px; }
}
.s6ae__title {
  margin: 0;
  font-family: var(--gala-font-title);
  font-weight: 700;
  font-size: 1.5rem;
  letter-spacing: -0.01em;
}

.s6ae__pad { padding: 0 20px; }
.s6ae__amt {
  font-family: var(--gala-font-money);
  font-weight: 600;
  font-size: 1rem;
  color: var(--gala-tinta);
}

.s6ae__caption {
  margin: 14px 20px 0;
  font-family: var(--gala-font-ui);
  font-size: 0.9375rem;
  line-height: 1.4;
  color: var(--gala-muted);
}

.s6ae__undoStack {
  position: fixed;
  left: 0; right: 0; bottom: 80px; // sit above a nominal tab bar
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 0 20px;
}
.s6ae__undo {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 16px 20px;
  border-radius: 999px;
  background: var(--gala-tinta);
  color: var(--gala-papel);
}
.s6ae__undoText {
  font-family: var(--gala-font-ui);
  font-weight: 600;
  font-size: 1rem;
}
.s6ae__undoBtn {
  all: unset;
  font-family: var(--gala-font-ui);
  font-weight: 700;
  font-size: 1rem;
  color: var(--gala-araw);
  cursor: pointer;

  &:focus-visible {
    outline: 2px solid var(--gala-papel);
    outline-offset: 2px;
    border-radius: 4px;
  }
}
</style>
