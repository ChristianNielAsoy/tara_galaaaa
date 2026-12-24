<template>
  <!-- Dev-only mirror of design/screens/1c.png. Hardcoded sample.
       Inbox — grouped notification feed with a header Ask-the-trip field
       and a Q/A result banner above the lists. -->
  <main class="s1c">
    <!-- Top row: big INBOX wordmark + filter icon -->
    <header class="s1c__top">
      <h1 class="s1c__h1">INBOX</h1>
      <button type="button" class="s1c__filter" aria-label="Filter inbox">
        <span class="ms" aria-hidden="true">tune</span>
      </button>
    </header>

    <!-- Ask the trip search field -->
    <div class="s1c__pad">
      <label class="ask">
        <span class="ms ask__spark" aria-hidden="true">auto_awesome</span>
        <input
          class="ask__input"
          type="search"
          placeholder='Ask the trip… "anong oras ferry?"'
          :value="''"
          readonly
        />
        <button type="button" class="ask__mic" aria-label="Voice input">
          <span class="ms" aria-hidden="true">mic</span>
        </button>
      </label>
    </div>

    <!-- Q/A result banner -->
    <div class="s1c__pad s1c__pad--spaced">
      <div class="qa">
        <p class="qa__q"><strong>Q:</strong> magkano utang ko kay Bea?</p>
        <p class="qa__a">
          <strong>Gala:</strong> ₱1,240 (₱1,500 ambagan – ₱260 gas abono).
        </p>
        <GButton variant="red">Pay</GButton>
      </div>
    </div>

    <!-- Today -->
    <GSectionLabel label="Today" />
    <div class="s1c__pad">
      <GListCard>
        <GRow
          title="2nd ambagan due in 3 days"
          subtitle="Siargao · ₱1,500 to Bea"
        >
          <template #avatar>
            <span class="s1c__icon s1c__icon--peso">
              <span class="ms" aria-hidden="true">payments</span>
            </span>
          </template>
          <template #right>
            <GButton variant="red" size="sm">Pay</GButton>
          </template>
        </GRow>
        <GRow
          title="Poll closing: Dinner Day 2"
          subtitle="Siargao · you haven't voted"
        >
          <template #avatar>
            <span class="s1c__icon s1c__icon--poll">
              <span class="ms" aria-hidden="true">ballot</span>
            </span>
          </template>
          <template #right>
            <GButton variant="outline" size="sm">Vote</GButton>
          </template>
        </GRow>
        <GRow
          title="Joanna marked ₱450 paid to you"
          subtitle="Office Tropa · check your GCash"
        >
          <template #avatar>
            <span class="s1c__icon s1c__icon--verified">
              <span class="ms" aria-hidden="true">verified</span>
            </span>
          </template>
          <template #right>
            <GButton variant="dark" size="sm">Got it</GButton>
          </template>
        </GRow>
      </GListCard>
    </div>

    <!-- Earlier -->
    <GSectionLabel label="Earlier" />
    <div class="s1c__pad">
      <GListCard>
        <GRow
          title="Ferry moved to 6:30 AM"
          subtitle="Changed by Bea · Day 5"
        >
          <template #avatar>
            <span class="s1c__icon s1c__icon--muted">
              <span class="ms" aria-hidden="true">schedule</span>
            </span>
          </template>
        </GRow>
        <GRow
          title="Kat joined Baguio Weekend"
          subtitle="Office Tropa · as guest"
        >
          <template #avatar>
            <span class="s1c__badge s1c__badge--red">KT</span>
          </template>
        </GRow>
      </GListCard>
    </div>

    <div class="s1c__footer" aria-hidden="true" />
  </main>
</template>

<script setup lang="ts">
import GSectionLabel from '@/components/g/GSectionLabel.vue'
import GListCard from '@/components/g/GListCard.vue'
import GRow from '@/components/g/GRow.vue'
import GButton from '@/components/g/GButton.vue'
</script>

<style scoped lang="scss">
.s1c {
  background: var(--gala-papel);
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  color: var(--gala-tinta);
}

.s1c__top {
  padding: 16px 20px 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}
.s1c__h1 {
  margin: 0;
  font-family: var(--gala-font-title);
  font-weight: 800;
  font-size: 2.25rem;
  letter-spacing: -0.03em;
  line-height: 1;
  color: var(--gala-tinta);
}
.s1c__filter {
  width: 44px;
  height: 44px;
  border: none;
  background: none;
  border-radius: 10px;
  color: var(--gala-tinta);
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;

  .ms { font-size: 24px; color: inherit; }

  &:focus-visible {
    outline: 2px solid var(--gala-dagat);
    outline-offset: 2px;
  }
}

.s1c__pad { margin: 10px 20px 0; }
.s1c__pad--spaced { margin-top: 12px; }

// ── Ask-the-trip search field ────────────────────────────────────────────
.ask {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 14px;
  background: #fff;
  border: 1px solid var(--gala-card-border);
  border-radius: 14px;
  min-height: 48px;
}
.ask__spark {
  font-size: 22px;
  color: var(--gala-araw);
  flex-shrink: 0;
}
.ask__input {
  all: unset;
  flex: 1;
  min-width: 0;
  font-family: var(--gala-font-ui);
  font-size: 1rem;
  color: var(--gala-muted);

  &::placeholder { color: var(--gala-muted); }
}
.ask__mic {
  all: unset;
  width: 28px;
  height: 28px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  color: var(--gala-muted);

  .ms { font-size: 22px; color: inherit; }

  &:focus-visible {
    outline: 2px solid var(--gala-dagat);
    outline-offset: 2px;
    border-radius: 6px;
  }
}

// ── Q/A banner ───────────────────────────────────────────────────────────
.qa {
  background: #FDF0CC; // same tint as GNote warning
  border-radius: 14px;
  padding: 14px 16px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.qa__q, .qa__a {
  margin: 0;
  font-family: var(--gala-font-ui);
  font-size: 0.9375rem;
  line-height: 1.4;
  color: var(--gala-tinta);
  strong { font-weight: 700; }
}
// Keep the Pay button content-width, left-aligned (not stretched by flex col)
.qa :deep(.g-btn) { align-self: flex-start; }

// ── Row icon badges ──────────────────────────────────────────────────────
.s1c__icon {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  .ms { font-size: 20px; color: #fff; }
}
.s1c__icon--peso     { background: var(--gala-jeep); }
.s1c__icon--poll     { background: var(--gala-dagat); }
.s1c__icon--verified { background: var(--gala-dahon); }
.s1c__icon--muted {
  background: var(--gala-canvas);
  .ms { color: var(--gala-muted); }
}

.s1c__badge {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-family: var(--gala-font-ui);
  font-weight: 700;
  font-size: 0.75rem;
  color: #fff;
}
.s1c__badge--red { background: var(--gala-jeep); }

.s1c__footer { height: 80px; }
</style>
