<template>
  <!-- Dev-only mirror of design/screens/0c.png. Hardcoded sample.
       Create trip · one screen. Only Trip name + Barkada are required; Where/
       When default to "Decide together" / "Poll availability" (opens Decide
       stage with polls ready). Ambagan toggle is off by default. -->
  <main class="s0c">
    <GTopBar title="New trip" back-action back-icon="close" />

    <div class="s0c__body">
      <div class="s0c__field">
        <span class="s0c__label">Trip name</span>
        <div class="s0c__text">Siargao Summer '27</div>
      </div>

      <div class="s0c__field">
        <span class="s0c__label">Barkada</span>
        <div class="s0c__chips">
          <button type="button" class="s0c__chip s0c__chip--active">Tropa ng UP</button>
          <button type="button" class="s0c__chip">Office Tropa</button>
          <button type="button" class="s0c__chip">＋ New</button>
        </div>
      </div>

      <div class="s0c__field">
        <span class="s0c__label">Where?</span>
        <div class="s0c__chips">
          <button type="button" class="s0c__chip">I know</button>
          <button type="button" class="s0c__chip s0c__chip--active">Decide together</button>
        </div>
      </div>

      <div class="s0c__field">
        <span class="s0c__label">When?</span>
        <div class="s0c__chips">
          <button type="button" class="s0c__chip">Pick dates</button>
          <button type="button" class="s0c__chip s0c__chip--active">Poll availability</button>
        </div>
      </div>

      <div class="s0c__field">
        <span class="s0c__label">Money setup</span>
        <GListCard class="s0c__money">
          <div class="s0c__money-row">
            <span class="ms s0c__money-lead" aria-hidden="true">savings</span>
            <div class="s0c__money-body">
              <div class="s0c__money-title">Collect an ambagan fund</div>
              <div class="s0c__money-sub">Set target &amp; dues later</div>
            </div>
            <span class="s0c__sw s0c__sw--on" aria-hidden="true"><span class="s0c__sw-dot" /></span>
          </div>
          <div class="s0c__money-row s0c__money-row--last">
            <span class="ms s0c__money-lead s0c__money-lead--muted" aria-hidden="true">gavel</span>
            <div class="s0c__money-body">
              <div class="s0c__money-title">Back-out rule</div>
              <div class="s0c__money-sub">Person covers until replaced</div>
            </div>
            <span class="ms s0c__chev" aria-hidden="true">chevron_right</span>
          </div>
        </GListCard>
      </div>
    </div>

    <footer class="s0c__footer">
      <GButton variant="red" size="lg" block icon-left="link">Create &amp; get invite link</GButton>
    </footer>
  </main>
</template>

<script setup lang="ts">
import GTopBar from '@/components/g/GTopBar.vue'
import GButton from '@/components/g/GButton.vue'
import GListCard from '@/components/g/GListCard.vue'
</script>

<style scoped lang="scss">
.s0c {
  background: var(--gala-papel);
  min-height: 100vh;
  padding-bottom: 128px;
  color: var(--gala-tinta);
  font-family: var(--gala-font-ui);
  position: relative;
}

.s0c__body {
  padding: 18px 20px 0;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.s0c__field {
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.s0c__label {
  font-weight: 700;
  font-size: 0.75rem;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--gala-muted);
}

.s0c__text {
  background: #fff;
  border: 1px solid var(--gala-tinta);
  border-radius: 12px;
  padding: 12px 14px;
  font-weight: 600;
  font-size: 0.9375rem;
  color: var(--gala-tinta);
}

.s0c__chips {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
}
.s0c__chip {
  all: unset;
  font-weight: 600;
  font-size: 0.75rem;
  padding: 7px 12px;
  border-radius: 99px;
  white-space: nowrap;
  background: #fff;
  border: 1px solid #D8CDB6;
  color: var(--gala-tinta);
  cursor: pointer;

  &:focus-visible {
    outline: 2px solid var(--gala-dagat);
    outline-offset: 2px;
  }
}
.s0c__chip--active {
  background: var(--gala-araw);
  border: 1.5px solid var(--gala-tinta);
  font-weight: 700;
}

.s0c__money { padding: 0 12px; }
.s0c__money-row {
  display: flex;
  gap: 10px;
  align-items: center;
  padding: 10px 0;
  border-bottom: 1px solid #F1EADB;

  &--last { border-bottom: 0; }
}
.s0c__money-lead {
  font-size: 20px;
  color: var(--gala-dahon-text);
  flex: none;

  &--muted { color: var(--gala-muted); }
}
.s0c__money-body { flex: 1; min-width: 0; }
.s0c__money-title {
  font-weight: 600;
  font-size: 0.8125rem;
  color: var(--gala-tinta);
}
.s0c__money-sub {
  font-weight: 500;
  font-size: 0.75rem;
  line-height: 1.35;
  color: var(--gala-muted);
}
.s0c__chev {
  font-size: 18px;
  color: var(--gala-icon-grey);
}

// Painted switch — purely visual (an active toggle); real page uses GSwitch.
.s0c__sw {
  width: 38px;
  height: 22px;
  border-radius: 99px;
  background: var(--gala-tinta);
  position: relative;
  flex: none;
  display: inline-block;
}
.s0c__sw-dot {
  position: absolute;
  right: 3px;
  top: 3px;
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background: var(--gala-araw);
}

.s0c__footer {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  padding: 12px 20px 22px;
  background: linear-gradient(transparent, var(--gala-papel) 22%);
}
</style>
