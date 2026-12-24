<template>
  <!-- Dev-only mirror of design/screens/8k.png.
       My data — download + delete, blocked by open balances. -->
  <main class="s8k">
    <GTopBar title="My data" back-action back-icon="arrow_back" back-label="Back" />

    <!-- Download notable card (jeepney shadow) -->
    <div class="s8k__pad s8k__pad--top">
      <div class="s8k__download">
        <h2 class="s8k__dlTitle">Download my data</h2>
        <p class="s8k__dlSub">
          Expenses, trips, tasks and your profile, in files you can open anywhere.
        </p>
        <div class="s8k__chips">
          <button
            type="button"
            class="s8k__chip s8k__chip--on"
          >JSON + CSV</button>
          <button
            type="button"
            class="s8k__chip s8k__chip--on"
          >All trips</button>
          <button
            type="button"
            class="s8k__chip"
          >This trip</button>
        </div>
        <button type="button" class="s8k__dlCta">
          <span class="ms" aria-hidden="true">download</span>
          Download
        </button>
      </div>
    </div>

    <!-- Delete my account -->
    <GSectionLabel label="Delete my account" />
    <div class="s8k__pad">
      <GListCard>
        <GRow title="Deleted" subtitle="Your name, photo, login, pay handles and location">
          <template #avatar>
            <span class="ms s8k__delIcon s8k__delIcon--red" aria-hidden="true">
              delete
            </span>
          </template>
        </GRow>
        <GRow title="Kept as “Former member”" subtitle="Your share of past expenses, so friends’ balances stay right">
          <template #avatar>
            <span class="ms s8k__delIcon s8k__delIcon--green" aria-hidden="true">
              shield_person
            </span>
          </template>
        </GRow>
      </GListCard>
    </div>

    <!-- Open-balance warning (jeep-red tint) -->
    <div class="s8k__pad s8k__pad--spaced">
      <div class="s8k__warn">
        <span class="ms s8k__warnIcon" aria-hidden="true">block</span>
        <span class="s8k__warnText">
          <strong>1 open trip.</strong> Siargao Summer ’27 · you’re owed ₱450.
          Settle first, then delete.
        </span>
      </div>
    </div>

    <p class="s8k__weblink">
      Can’t open the app? Request deletion at gala.app/delete-account.
    </p>

    <!-- Fixed footer: Settle first (gold) + Delete my account (disabled-looking) -->
    <footer class="s8k__footer">
      <button type="button" class="s8k__settle">
        <span class="ms" aria-hidden="true">payments</span>
        Settle first
      </button>
      <button type="button" class="s8k__delete">Delete my account</button>
    </footer>
  </main>
</template>

<script setup lang="ts">
import GTopBar from '@/components/g/GTopBar.vue'
import GSectionLabel from '@/components/g/GSectionLabel.vue'
import GListCard from '@/components/g/GListCard.vue'
import GRow from '@/components/g/GRow.vue'
</script>

<style scoped lang="scss">
.s8k {
  background: var(--gala-papel);
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  color: var(--gala-tinta);
  position: relative;
  padding-bottom: 140px;
}

.s8k__pad { margin: 0 20px; }
.s8k__pad--top { margin-top: 14px; }
.s8k__pad--spaced { margin-top: 12px; }

// Download notable card (jeepney shadow)
.s8k__download {
  background: #fff;
  border: 1.5px solid var(--gala-tinta);
  border-radius: 16px;
  box-shadow: 3px 3px 0 var(--gala-araw);
  padding: 14px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.s8k__dlTitle {
  margin: 0;
  font-family: var(--gala-font-ui);
  font-weight: 700;
  font-size: 0.875rem; // 14px
  color: var(--gala-tinta);
}
.s8k__dlSub {
  margin: 0;
  font-family: var(--gala-font-ui);
  font-weight: 500;
  font-size: 0.75rem;
  line-height: 1.4;
  color: var(--gala-muted);
}

// Chip buttons row
.s8k__chips {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
}
.s8k__chip {
  all: unset;
  box-sizing: border-box;
  background: #fff;
  border: 1px solid #D8CDB6;
  color: var(--gala-tinta);
  font-family: var(--gala-font-ui);
  font-weight: 600;
  font-size: 0.75rem;
  min-height: 44px;
  padding: 0 13px;
  border-radius: 99px;
  cursor: pointer;
  white-space: nowrap;
  display: inline-flex;
  align-items: center;

  &:focus-visible {
    outline: 2px solid var(--gala-dagat);
    outline-offset: 2px;
  }
}
.s8k__chip--on {
  background: var(--gala-araw);
  border: 1.5px solid var(--gala-tinta);
  font-weight: 700;
}

// Download CTA (gold, full width, inside the notable card)
.s8k__dlCta {
  all: unset;
  box-sizing: border-box;
  background: var(--gala-araw);
  color: var(--gala-tinta);
  border: 1.5px solid var(--gala-tinta);
  font-family: var(--gala-font-ui);
  font-weight: 700;
  font-size: 0.8125rem;
  min-height: 44px;
  padding: 0 14px;
  border-radius: 12px;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  width: 100%;

  .ms { font-size: 18px; color: inherit; }

  &:focus-visible {
    outline: 2px solid var(--gala-dagat);
    outline-offset: 2px;
  }
}

// Delete-row icons
.s8k__delIcon { font-size: 20px; }
.s8k__delIcon--red { color: #9E2F20; }
.s8k__delIcon--green { color: #1F6B43; }

// Jeep-red warning
.s8k__warn {
  padding: 10px 12px;
  border-radius: 12px;
  background: #F6DAD5;
  display: flex;
  gap: 8px;
  align-items: flex-start;
  font-family: var(--gala-font-ui);
  font-weight: 500;
  font-size: 0.75rem;
  line-height: 1.45;
  color: #5A1B12;
}
.s8k__warnIcon {
  flex: none;
  margin-top: 1px;
  font-size: 18px;
  color: #9E2F20;
  font-variation-settings: 'FILL' 1;
}
.s8k__warnText { flex: 1; min-width: 0; strong { font-weight: 700; } }

.s8k__weblink {
  margin: 10px 20px 0;
  font-family: var(--gala-font-ui);
  font-weight: 500;
  font-size: 0.75rem;
  line-height: 1.4;
  color: var(--gala-muted);
}

// Fixed footer
.s8k__footer {
  position: absolute;
  left: 20px;
  right: 20px;
  bottom: 22px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.s8k__settle,
.s8k__delete {
  all: unset;
  box-sizing: border-box;
  min-height: 44px;
  padding: 0 14px;
  border-radius: 12px;
  font-family: var(--gala-font-ui);
  font-weight: 700;
  font-size: 0.8125rem;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  width: 100%;
  cursor: pointer;

  &:focus-visible {
    outline: 2px solid var(--gala-dagat);
    outline-offset: 2px;
  }
  .ms { font-size: 18px; color: inherit; }
}
.s8k__settle {
  background: var(--gala-araw);
  color: var(--gala-tinta);
  border: 1.5px solid var(--gala-tinta);
}
.s8k__delete {
  background: #fff;
  color: #9E2F20;
  border: 1px solid #D8CDB6;
  opacity: 0.55; // disabled-looking per design — blocked by open balance
  cursor: not-allowed;
}
</style>
