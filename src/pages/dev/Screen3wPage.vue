<template>
  <!-- Dev-only mirror of design/screens/3w.png.
       Add a stop · name/place picker + day + arrive/stay + cost/who + fit note. -->
  <main class="s3w">
    <GTopBar title="Add a stop" back-action back-icon="close" back-label="Close" />

    <!-- What or where -->
    <div class="s3w__pad">
      <label for="s3w-what" class="s3w__label">What or where</label>
      <div class="s3w__input">
        <span class="ms s3w__inputIcon" aria-hidden="true">search</span>
        <input id="s3w-what" type="text" value="Tuason" />
      </div>
    </div>

    <!-- Match card: Tuason Point from Maybe + "Just add Tuason" -->
    <div class="s3w__pad s3w__pad--spaced">
      <GListCard>
        <label class="s3w__match s3w__match--on">
          <input type="radio" name="s3w-match" checked class="s3w__radioNative" />
          <span class="s3w__matchText">
            <span class="s3w__matchTitle">Tuason Point</span>
            <span class="s3w__matchSub">On your Maybe shelf · 10 min by tricycle</span>
          </span>
          <span class="s3w__priceChip">₱50</span>
          <span class="ms s3w__radio s3w__radio--on" aria-hidden="true">radio_button_checked</span>
        </label>
        <label class="s3w__match">
          <input type="radio" name="s3w-match" class="s3w__radioNative" />
          <span class="s3w__matchText">
            <span class="s3w__matchTitle">Just add “Tuason”</span>
            <span class="s3w__matchSub">No map pin. Good for “free time”</span>
          </span>
          <span class="ms s3w__radio" aria-hidden="true">radio_button_unchecked</span>
        </label>
      </GListCard>
    </div>

    <!-- When: day strip -->
    <GSectionLabel label="When" />
    <div class="s3w__pad s3w__days">
      <button
        v-for="d in days"
        :key="d.n"
        type="button"
        class="s3w__day"
        :class="{ 's3w__day--on': d.n === 4 }"
        :aria-pressed="d.n === 4"
      >
        Day {{ d.n }}
        <span class="s3w__dayDate">{{ d.date }}</span>
      </button>
    </div>

    <!-- Arrive + Stay -->
    <div class="s3w__pad s3w__pad--spaced s3w__row">
      <div class="s3w__field">
        <label for="s3w-time" class="s3w__label">Arrive</label>
        <div class="s3w__input">
          <span class="ms s3w__inputIcon" aria-hidden="true">schedule</span>
          <input id="s3w-time" type="text" value="4:30 PM" />
        </div>
      </div>
      <div class="s3w__field">
        <label for="s3w-stay" class="s3w__label">Stay</label>
        <div class="s3w__input">
          <span class="ms s3w__inputIcon" aria-hidden="true">hourglass_empty</span>
          <input id="s3w-stay" type="text" value="1 hr 30 min" />
        </div>
      </div>
    </div>

    <!-- Cost + Who's going -->
    <GSectionLabel label="Cost and people · optional" />
    <div class="s3w__pad s3w__row">
      <div class="s3w__field">
        <label for="s3w-cost" class="s3w__label">Each pays, about</label>
        <div class="s3w__input">
          <span class="ms s3w__inputIcon" aria-hidden="true">payments</span>
          <input id="s3w-cost" type="text" value="₱50" />
        </div>
      </div>
      <div class="s3w__field">
        <label for="s3w-who" class="s3w__label">Who’s going</label>
        <div class="s3w__input">
          <span class="ms s3w__inputIcon" aria-hidden="true">groups</span>
          <input id="s3w-who" type="text" value="All 8" />
        </div>
      </div>
    </div>

    <!-- Fit note (dahon green) -->
    <div class="s3w__pad s3w__pad--spaced">
      <div class="s3w__fit">
        <span class="ms s3w__fitIcon" aria-hidden="true">check_circle</span>
        <span class="s3w__fitText">Fits Day 4. No clash with other stops.</span>
      </div>
    </div>

    <!-- Fixed footer -->
    <footer class="s3w__footer">
      <button type="button" class="s3w__cta">
        <span class="ms" aria-hidden="true">add</span>
        Add to Day 4
      </button>
      <button type="button" class="s3w__alt">Save to Maybe instead</button>
    </footer>
  </main>
</template>

<script setup lang="ts">
import GTopBar from '@/components/g/GTopBar.vue'
import GSectionLabel from '@/components/g/GSectionLabel.vue'
import GListCard from '@/components/g/GListCard.vue'

const days = [
  { n: 1, date: 'Apr 2' },
  { n: 2, date: 'Apr 3' },
  { n: 3, date: 'Apr 4' },
  { n: 4, date: 'Apr 5' },
  { n: 5, date: 'Apr 6' }
]
</script>

<style scoped lang="scss">
.s3w {
  background: var(--gala-papel);
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  color: var(--gala-tinta);
  position: relative;
  padding-bottom: 130px;
}

.s3w__pad { padding: 0 20px; }
.s3w__pad--spaced { margin-top: 8px; }

.s3w__label {
  display: block;
  font-family: var(--gala-font-ui);
  font-weight: 600;
  font-size: 0.75rem;
  color: var(--gala-muted);
  margin-bottom: 4px;
}

.s3w__input {
  display: flex;
  align-items: center;
  gap: 6px;
  min-height: 44px;
  box-sizing: border-box;
  padding: 0 10px;
  border-radius: 12px;
  background: #fff;
  border: 1px solid #8A8170;

  input {
    all: unset;
    flex: 1;
    min-width: 0;
    width: 100%;
    font-family: var(--gala-font-ui);
    font-weight: 600;
    font-size: 0.8125rem;
    color: var(--gala-tinta);
    min-height: 42px;

    &:focus-visible {
      outline: 2px solid var(--gala-dagat);
      outline-offset: 2px;
      border-radius: 6px;
    }
  }
}
.s3w__inputIcon { font-size: 18px; color: var(--gala-muted); }

// Match rows (radio list)
.s3w__match {
  display: flex;
  gap: 10px;
  align-items: center;
  padding: 10px 6px;
  min-height: 44px;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
  color: var(--gala-tinta);
}
.s3w__match--on { background: #FDF0CC; border-radius: 10px; }

.s3w__radioNative {
  position: absolute;
  opacity: 0;
  width: 0;
  height: 0;
  &:focus-visible ~ .s3w__radio {
    outline: 2px solid var(--gala-dagat);
    outline-offset: 2px;
    border-radius: 50%;
  }
}
.s3w__radio { font-size: 22px; color: #8A8170; flex-shrink: 0; }
.s3w__radio--on { color: var(--gala-tinta); }

.s3w__matchText { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 2px; }
.s3w__matchTitle {
  font-family: var(--gala-font-ui);
  font-weight: 700;
  font-size: 0.8125rem;
  color: var(--gala-tinta);
}
.s3w__matchSub {
  font-family: var(--gala-font-ui);
  font-weight: 500;
  font-size: 0.75rem;
  line-height: 1.35;
  color: var(--gala-muted);
}
.s3w__priceChip {
  font-family: var(--gala-font-ui);
  font-weight: 700;
  font-size: 0.75rem;
  padding: 4px 9px;
  border-radius: 99px;
  background: #DDF0E4;
  color: #1F6B43;
  white-space: nowrap;
}

// Day strip
.s3w__days {
  display: flex;
  gap: 6px;
  overflow: hidden;
}
.s3w__day {
  all: unset;
  box-sizing: border-box;
  flex: 1;
  min-width: 0;
  min-height: 44px;
  padding: 5px 0;
  border-radius: 10px;
  text-align: center;
  background: #fff;
  color: var(--gala-tinta);
  border: 1px solid #D8CDB6;
  font-family: var(--gala-font-ui);
  font-weight: 600;
  font-size: 0.75rem;
  line-height: 1.35;
  cursor: pointer;

  &:focus-visible {
    outline: 2px solid var(--gala-dagat);
    outline-offset: 2px;
  }
}
.s3w__day--on {
  background: var(--gala-tinta);
  color: var(--gala-papel);
  border: 1px solid var(--gala-tinta);
  font-weight: 800;
}
.s3w__dayDate { display: block; font-weight: 500; }

.s3w__row { display: flex; gap: 8px; margin-top: 10px; }
.s3w__field { flex: 1; min-width: 0; }

// Fit note
.s3w__fit {
  margin-top: 4px;
  padding: 10px 12px;
  border-radius: 12px;
  background: #DDF0E4;
  display: flex;
  gap: 8px;
  align-items: flex-start;
  font-family: var(--gala-font-ui);
  font-weight: 500;
  font-size: 0.75rem;
  line-height: 1.45;
  color: #4A453D;
}
.s3w__fitIcon { font-size: 18px; color: inherit; flex: none; margin-top: 1px; }
.s3w__fitText { flex: 1; min-width: 0; }

// Fixed footer
.s3w__footer {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  padding: 12px 20px 22px;
  background: linear-gradient(transparent, var(--gala-papel) 22%);
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.s3w__cta, .s3w__alt {
  all: unset;
  box-sizing: border-box;
  min-height: 48px;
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

  .ms { font-size: 18px; color: inherit; }

  &:focus-visible {
    outline: 2px solid var(--gala-dagat);
    outline-offset: 2px;
  }
}
.s3w__cta {
  background: var(--gala-tinta);
  color: var(--gala-papel);
  border: 0;
}
.s3w__alt {
  background: #fff;
  color: var(--gala-tinta);
  border: 1px solid #D8CDB6;
  min-height: 44px;
}
</style>
