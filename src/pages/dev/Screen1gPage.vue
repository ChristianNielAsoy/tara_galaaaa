<template>
  <!-- Dev-only mirror of design/screens/1g.png.
       Trip settings — rules & permissions grid, switches, and money limits. -->
  <main class="s1g">
    <header class="s1g__top">
      <button type="button" class="s1g__back" aria-label="Back">
        <span class="ms" aria-hidden="true">arrow_back</span>
      </button>
      <h2 class="s1g__title">Rules &amp; permissions</h2>
    </header>

    <!-- Who can do what -->
    <div class="s1g__label">
      <span>Who can do what</span>
    </div>
    <div class="s1g__pad">
      <div class="s1g__card">
        <div class="s1g__gridHead">
          <span></span>
          <span>Member</span>
          <span>Co-org</span>
          <span>Guest</span>
        </div>
        <div v-for="row in permRows" :key="row.label" class="s1g__gridRow" :class="{ 's1g__gridRow--last': row.last }">
          <span class="s1g__permLabel">{{ row.label }}</span>
          <span class="s1g__cell">
            <span v-if="row.m" class="ms s1g__yes" aria-label="Yes" aria-hidden="false">check_circle</span>
            <span v-else class="ms s1g__no" aria-label="No" aria-hidden="false">remove</span>
          </span>
          <span class="s1g__cell">
            <span v-if="row.c" class="ms s1g__yes" aria-label="Yes">check_circle</span>
            <span v-else class="ms s1g__no" aria-label="No">remove</span>
          </span>
          <span class="s1g__cell">
            <span v-if="row.g" class="ms s1g__yes" aria-label="Yes">check_circle</span>
            <span v-else class="ms s1g__no" aria-label="No">remove</span>
          </span>
        </div>
      </div>
    </div>

    <!-- Switches -->
    <div class="s1g__label s1g__label--spaced">
      <span>Switches</span>
    </div>
    <div class="s1g__pad">
      <div class="s1g__card">
        <div class="s1g__switchRow">
          <div class="s1g__switchText">
            <div class="s1g__switchT">Only organizers edit expenses</div>
            <div class="s1g__switchS">Members edit only their own</div>
          </div>
          <span class="s1g__toggle" role="switch" aria-checked="false" aria-label="Only organizers edit expenses">
            <span class="s1g__thumb s1g__thumb--off" />
          </span>
        </div>
        <div class="s1g__switchRow">
          <div class="s1g__switchText">
            <div class="s1g__switchT">Members can invite</div>
            <div class="s1g__switchS">Links need approval</div>
          </div>
          <span class="s1g__toggle s1g__toggle--on" role="switch" aria-checked="true" aria-label="Members can invite">
            <span class="s1g__thumb s1g__thumb--on" />
          </span>
        </div>
        <div class="s1g__switchRow">
          <div class="s1g__switchText">
            <div class="s1g__switchT">Members suggest plan changes</div>
            <div class="s1g__switchS">You approve each one</div>
          </div>
          <span class="s1g__toggle s1g__toggle--on" role="switch" aria-checked="true" aria-label="Members suggest plan changes">
            <span class="s1g__thumb s1g__thumb--on" />
          </span>
        </div>
        <div class="s1g__switchRow s1g__switchRow--last">
          <div class="s1g__switchText">
            <div class="s1g__switchT">Approve new joins</div>
            <div class="s1g__switchS">Requests show in Members</div>
          </div>
          <span class="s1g__toggle s1g__toggle--on" role="switch" aria-checked="true" aria-label="Approve new joins">
            <span class="s1g__thumb s1g__thumb--on" />
          </span>
        </div>
      </div>
    </div>

    <!-- Money -->
    <div class="s1g__label s1g__label--spaced">
      <span>Money</span>
    </div>
    <div class="s1g__pad">
      <div class="s1g__card">
        <button type="button" class="s1g__moneyRow">
          <div class="s1g__switchText">
            <div class="s1g__switchT">Approval above</div>
            <div class="s1g__switchS">A co-organizer approves</div>
          </div>
          <span class="s1g__amt">₱10,000</span>
          <span class="ms s1g__chev" aria-hidden="true">chevron_right</span>
        </button>
        <button type="button" class="s1g__moneyRow s1g__moneyRow--last">
          <div class="s1g__switchText">
            <div class="s1g__switchT">Payment reminders</div>
            <div class="s1g__switchS">Fridays · Gala sends them</div>
          </div>
          <span class="ms s1g__chev" aria-hidden="true">chevron_right</span>
        </button>
      </div>
    </div>
  </main>
</template>

<script setup lang="ts">
const permRows = [
  { label: 'Add expenses', m: true, c: true, g: false },
  { label: 'Edit any expense', m: false, c: true, g: false },
  { label: 'Vote & comment', m: true, c: true, g: false },
  { label: 'Invite people', m: true, c: true, g: false },
  { label: 'Verify payments', m: false, c: true, g: false },
  { label: 'Remove members', m: false, c: true, g: false, last: true }
] as const
</script>

<style scoped lang="scss">
.s1g {
  background: var(--gala-papel);
  min-height: 100vh;
  color: var(--gala-tinta);
  font-family: var(--gala-font-ui);
  padding-bottom: 32px;
}

.s1g__top {
  padding: 8px 14px 0 12px;
  display: flex;
  align-items: center;
  gap: 6px;
  min-height: 48px;
}
.s1g__back {
  all: unset;
  width: 44px;
  height: 44px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  color: var(--gala-tinta);
  .ms { font-size: 24px; }
  &:focus-visible { outline: 2px solid var(--gala-dagat); outline-offset: 2px; border-radius: 6px; }
}
.s1g__title {
  margin: 0;
  flex: 1;
  font-weight: 700;
  font-size: 1rem;
}

.s1g__label {
  padding: 2px 20px 8px;
  font-weight: 700;
  font-size: 0.75rem;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: #6B6458;
}
.s1g__label--spaced { padding-top: 12px; }

.s1g__pad { margin: 0 20px; }

.s1g__card {
  background: #fff;
  border: 1px solid #EAE2D2;
  border-radius: 14px;
  padding: 0 12px;
}

.s1g__gridHead,
.s1g__gridRow {
  display: grid;
  grid-template-columns: 1fr 54px 54px 54px;
  gap: 4px;
  padding: 5px 0;
  border-bottom: 1px solid #F1EADB;
  align-items: center;
}
.s1g__gridRow--last { border-bottom: none; }
.s1g__gridHead {
  font-weight: 700;
  font-size: 0.75rem;
  color: #6B6458;
  align-items: end;

  > span:not(:first-child) { text-align: center; }
}
.s1g__permLabel {
  font-weight: 600;
  font-size: 0.75rem;
  color: var(--gala-tinta);
}
.s1g__cell {
  display: flex;
  justify-content: center;
}
.s1g__yes {
  font-size: 20px;
  color: #1F6B43;
  font-variation-settings: 'FILL' 1;
}
.s1g__no {
  font-size: 20px;
  color: #B7AD99;
}

// Switch rows
.s1g__switchRow,
.s1g__moneyRow {
  display: flex;
  gap: 10px;
  align-items: center;
  padding: 10px 0;
  border-bottom: 1px solid #F1EADB;
}
.s1g__switchRow--last,
.s1g__moneyRow--last { border-bottom: none; }
.s1g__moneyRow {
  all: unset;
  display: flex;
  gap: 10px;
  align-items: center;
  padding: 10px 0;
  border-bottom: 1px solid #F1EADB;
  min-height: 44px;
  cursor: pointer;
  width: 100%;
  &:focus-visible { outline: 2px solid var(--gala-dagat); outline-offset: 2px; border-radius: 6px; }
}
.s1g__switchText { flex: 1; min-width: 0; }
.s1g__switchT {
  font-weight: 600;
  font-size: 0.8125rem;
  color: var(--gala-tinta);
}
.s1g__switchS {
  font-weight: 500;
  font-size: 0.75rem;
  line-height: 1.35;
  color: #6B6458;
}

.s1g__toggle {
  flex: none;
  width: 38px;
  height: 22px;
  border-radius: 99px;
  background: #D8CDB6;
  position: relative;
  display: inline-block;
}
.s1g__toggle--on { background: var(--gala-tinta); }
.s1g__thumb {
  position: absolute;
  top: 3px;
  width: 16px;
  height: 16px;
  border-radius: 50%;
}
.s1g__thumb--off { left: 3px; background: #fff; }
.s1g__thumb--on { right: 3px; background: var(--gala-araw); }

.s1g__amt {
  font-family: var(--gala-font-mono);
  font-weight: 600;
  font-size: 0.8125rem;
  color: var(--gala-tinta);
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}
.s1g__chev {
  font-size: 20px;
  color: #8A8170;
}
</style>
