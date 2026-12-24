<template>
  <!-- Dev-only mirror of design/screens/2m.png. Hardcoded sample.
       Start a poll · one form. Question + options list with per-row remove,
       inline "Add an option" button, How-to-vote chips (Pick one / Pick many
       / Rank), Closes chips (Tonight / Tomorrow / Fri 6 PM / Pick), Others-
       can-add toggle, dark "Start poll" footer. -->
  <main class="s2m">
    <GTopBar title="Start a poll" back-icon="close" back-action />

    <div class="s2m__field">
      <label for="po-q" class="s2m__label">Ano ang pagbobotohan?</label>
      <div class="s2m__input">
        <span class="ms s2m__input-lead" aria-hidden="true">how_to_vote</span>
        <input id="po-q" value="Dinner sa Day 2?" />
      </div>
    </div>

    <h3 class="s2m__section">Options</h3>
    <GListCard class="s2m__opts">
      <div class="s2m__opt">
        <label for="po-1" class="s2m__opt-num">1</label>
        <input id="po-1" value="Kermit" class="s2m__opt-input" />
        <button type="button" class="s2m__opt-x" aria-label="Remove Kermit">
          <span class="ms" aria-hidden="true">close</span>
        </button>
      </div>
      <div class="s2m__opt">
        <label for="po-2" class="s2m__opt-num">2</label>
        <input id="po-2" value="Shaka Cafe" class="s2m__opt-input" />
        <button type="button" class="s2m__opt-x" aria-label="Remove Shaka Cafe">
          <span class="ms" aria-hidden="true">close</span>
        </button>
      </div>
      <div class="s2m__opt">
        <label for="po-3" class="s2m__opt-num">3</label>
        <input id="po-3" value="Bravo Beach" class="s2m__opt-input" />
        <button type="button" class="s2m__opt-x" aria-label="Remove Bravo Beach">
          <span class="ms" aria-hidden="true">close</span>
        </button>
      </div>
      <button type="button" class="s2m__add">
        <span class="ms" aria-hidden="true">add</span>
        <span>Add an option</span>
      </button>
    </GListCard>

    <h3 class="s2m__section">How to vote</h3>
    <div class="s2m__chips">
      <button type="button" class="s2m__chip s2m__chip--active">Pick one</button>
      <button type="button" class="s2m__chip">Pick many</button>
      <button type="button" class="s2m__chip">Rank them</button>
    </div>

    <h3 class="s2m__section">Closes</h3>
    <div class="s2m__chips">
      <button type="button" class="s2m__chip s2m__chip--active">Tonight</button>
      <button type="button" class="s2m__chip">Tomorrow</button>
      <button type="button" class="s2m__chip">Fri 6 PM</button>
      <button type="button" class="s2m__chip">Pick</button>
    </div>

    <GListCard class="s2m__toggle">
      <div class="s2m__toggle-row">
        <span class="ms s2m__toggle-icon" aria-hidden="true">playlist_add</span>
        <div class="s2m__toggle-body">
          <div class="s2m__toggle-title">Others can add options</div>
          <div class="s2m__toggle-sub">Until the poll closes</div>
        </div>
        <span class="s2m__sw s2m__sw--on" role="switch" aria-checked="true" aria-label="Others can add options">
          <span class="s2m__sw-dot" />
        </span>
      </div>
    </GListCard>

    <footer class="s2m__footer">
      <GButton variant="dark" size="lg" block icon-left="how_to_vote">Start poll</GButton>
    </footer>
  </main>
</template>

<script setup lang="ts">
import GTopBar from '@/components/g/GTopBar.vue'
import GButton from '@/components/g/GButton.vue'
import GListCard from '@/components/g/GListCard.vue'
</script>

<style scoped lang="scss">
.s2m {
  background: var(--gala-papel);
  min-height: 100vh;
  padding-bottom: 128px;
  color: var(--gala-tinta);
  font-family: var(--gala-font-ui);
  position: relative;
}

.s2m__field {
  padding: 0 20px;
}
.s2m__label {
  display: block;
  font-weight: 600;
  font-size: 0.75rem;
  color: var(--gala-muted);
  margin-bottom: 4px;
}
.s2m__input {
  display: flex;
  align-items: center;
  gap: 6px;
  min-height: 44px;
  padding: 0 10px;
  border-radius: 12px;
  background: #fff;
  border: 1px solid #8A8170;

  input {
    flex: 1;
    min-width: 0;
    border: 0;
    background: none;
    font-weight: 600;
    font-size: 0.8125rem;
    color: var(--gala-tinta);
    min-height: 42px;
    padding: 0;
    outline: 0;
  }
}
.s2m__input-lead {
  font-size: 18px;
  color: var(--gala-muted);
}

.s2m__section {
  margin: 0;
  padding: 16px 20px 8px;
  font-weight: 700;
  font-size: 0.75rem;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--gala-muted);
}

.s2m__opts {
  margin: 0 20px;
  padding: 0 12px;
}
.s2m__opt {
  display: flex;
  align-items: center;
  gap: 8px;
  min-height: 48px;
  border-bottom: 1px solid #F1EADB;
}
.s2m__opt-num {
  width: 18px;
  font-weight: 700;
  font-size: 0.8125rem;
  color: var(--gala-muted);
}
.s2m__opt-input {
  flex: 1;
  min-width: 0;
  border: 0;
  background: none;
  font-weight: 600;
  font-size: 0.875rem;
  color: var(--gala-tinta);
  min-height: 44px;
  padding: 0;
  outline: 0;
}
.s2m__opt-x {
  all: unset;
  width: 44px;
  height: 44px;
  margin-right: -10px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: var(--gala-muted);
  cursor: pointer;

  .ms { font-size: 20px; color: inherit; }
  &:focus-visible {
    outline: 2px solid var(--gala-dagat);
    outline-offset: 2px;
    border-radius: 8px;
  }
}
.s2m__add {
  all: unset;
  width: 100%;
  min-height: 48px;
  display: flex;
  align-items: center;
  gap: 8px;
  color: var(--gala-dagat);
  font-weight: 700;
  font-size: 0.8125rem;
  cursor: pointer;
  box-sizing: border-box;

  .ms { font-size: 20px; color: inherit; }
  &:focus-visible {
    outline: 2px solid var(--gala-dagat);
    outline-offset: 2px;
    border-radius: 6px;
  }
}

.s2m__chips {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
  padding: 0 20px;
}
.s2m__chip {
  all: unset;
  background: #fff;
  border: 1px solid #D8CDB6;
  color: var(--gala-tinta);
  font-weight: 600;
  font-size: 0.75rem;
  min-height: 44px;
  padding: 0 13px;
  border-radius: 99px;
  cursor: pointer;
  white-space: nowrap;
  box-sizing: border-box;
  display: inline-flex;
  align-items: center;

  &:focus-visible {
    outline: 2px solid var(--gala-dagat);
    outline-offset: 2px;
  }
}
.s2m__chip--active {
  background: var(--gala-araw);
  border: 1.5px solid var(--gala-tinta);
  font-weight: 700;
}

.s2m__toggle {
  margin: 14px 20px 0;
  padding: 0 12px;
}
.s2m__toggle-row {
  display: flex;
  gap: 10px;
  align-items: center;
  padding: 10px 0;
}
.s2m__toggle-icon {
  font-size: 22px;
  color: var(--gala-tinta);
  flex: none;
}
.s2m__toggle-body { flex: 1; min-width: 0; }
.s2m__toggle-title {
  font-weight: 600;
  font-size: 0.8125rem;
  color: var(--gala-tinta);
}
.s2m__toggle-sub {
  font-weight: 500;
  font-size: 0.75rem;
  line-height: 1.35;
  color: var(--gala-muted);
}

.s2m__sw {
  width: 38px;
  height: 22px;
  border-radius: 99px;
  background: var(--gala-tinta);
  position: relative;
  flex: none;
  display: inline-block;
}
.s2m__sw-dot {
  position: absolute;
  right: 3px;
  top: 3px;
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background: var(--gala-araw);
}

.s2m__footer {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  padding: 12px 20px 22px;
  background: linear-gradient(transparent, var(--gala-papel) 22%);
}
</style>
