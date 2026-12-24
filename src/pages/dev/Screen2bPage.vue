<template>
  <!-- Dev-only mirror of design/screens/2b.png. Hardcoded sample.
       Shortlist board "Where to stay" — ranked vote with per-head cost
       preview cards (first-place in sticker style, rest flat). Below:
       F1EADB tip ("Pine Cabin is under budget"). Footer: Paste link /
       Explore map. -->
  <main class="s2b">
    <GTopBar title="Where to stay">
      <template #action>
        <button type="button" class="s2b__lock">Lock</button>
      </template>
    </GTopBar>

    <p class="s2b__meta">Ranked vote · 6 of 9 voted · closes Thu 8 PM</p>

    <div class="s2b__list">
      <article class="s2b__card s2b__card--first">
        <div class="s2b__thumb" aria-hidden="true">Airbnb</div>
        <div class="s2b__body">
          <div class="s2b__title-row">
            <h2 class="s2b__title">Pine Cabin near Session Rd</h2>
            <span class="s2b__rank s2b__rank--first">#1</span>
          </div>
          <div class="s2b__price">
            <span class="s2b__peso">₱1,450/head</span>
            <span class="s2b__dot"> · 2 nights</span>
          </div>
          <div class="s2b__stats">
            <span><span class="ms" aria-hidden="true">how_to_vote</span> 5 first picks</span>
            <span><span class="ms" aria-hidden="true">chat_bubble</span> 6</span>
          </div>
        </div>
      </article>

      <article class="s2b__card">
        <div class="s2b__thumb" aria-hidden="true">Agoda</div>
        <div class="s2b__body">
          <div class="s2b__title-row">
            <h2 class="s2b__title">Hotel Elizabeth</h2>
            <span class="s2b__rank">#2</span>
          </div>
          <div class="s2b__price">
            <span class="s2b__peso">₱2,300/head</span>
            <span class="s2b__dot"> · 2 nights</span>
          </div>
          <div class="s2b__stats">
            <span><span class="ms" aria-hidden="true">how_to_vote</span> 2 first picks</span>
            <span><span class="ms" aria-hidden="true">chat_bubble</span> 3</span>
          </div>
        </div>
      </article>

      <article class="s2b__card">
        <div class="s2b__thumb" aria-hidden="true">FB page</div>
        <div class="s2b__body">
          <div class="s2b__title-row">
            <h2 class="s2b__title">Mines View homestay</h2>
            <span class="s2b__rank">#3</span>
          </div>
          <div class="s2b__price">
            <span class="s2b__peso">₱980/head</span>
            <span class="s2b__dot"> · 2 nights</span>
          </div>
          <div class="s2b__stats">
            <span><span class="ms" aria-hidden="true">how_to_vote</span> 2 first picks</span>
            <span><span class="ms" aria-hidden="true">chat_bubble</span> 3</span>
          </div>
        </div>
      </article>
    </div>

    <GNote tone="info" icon="lightbulb" class="s2b__tip">
      Pine Cabin is ₱850 under the group's budget range per head.
    </GNote>

    <footer class="s2b__footer">
      <div class="s2b__footer-row">
        <GButton variant="dark" size="lg" block icon-left="add">Paste a link</GButton>
        <GButton variant="outline" size="lg">Explore map</GButton>
      </div>
    </footer>
  </main>
</template>

<script setup lang="ts">
import GTopBar from '@/components/g/GTopBar.vue'
import GButton from '@/components/g/GButton.vue'
import GNote from '@/components/g/GNote.vue'
</script>

<style scoped lang="scss">
.s2b {
  background: var(--gala-papel);
  min-height: 100vh;
  padding-bottom: 128px;
  color: var(--gala-tinta);
  font-family: var(--gala-font-ui);
  position: relative;
}

.s2b__lock {
  all: unset;
  font-weight: 700;
  font-size: 0.75rem;
  padding: 8px 12px;
  border-radius: 10px;
  background: var(--gala-araw);
  border: 1.5px solid var(--gala-tinta);
  color: var(--gala-tinta);
  min-height: 44px;
  box-sizing: border-box;
  display: inline-flex;
  align-items: center;
  cursor: pointer;

  &:focus-visible {
    outline: 2px solid var(--gala-dagat);
    outline-offset: 2px;
  }
}

.s2b__meta {
  margin: 0;
  padding: 8px 20px 0;
  font-weight: 500;
  font-size: 0.75rem;
  line-height: 1.4;
  color: var(--gala-muted);
}

.s2b__list {
  margin: 14px 20px 0;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.s2b__card {
  background: #fff;
  border: 1px solid var(--gala-card-border);
  border-radius: 14px;
  padding: 10px;
  display: flex;
  gap: 10px;
}
.s2b__card--first {
  border: 1.5px solid var(--gala-tinta);
  box-shadow: 3px 3px 0 var(--gala-araw);
}

.s2b__thumb {
  width: 72px;
  height: 72px;
  flex: none;
  border-radius: 10px;
  background: repeating-linear-gradient(135deg, #E7DFCF 0 6px, #F1EADB 6px 12px);
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: var(--gala-font-money);
  font-weight: 500;
  font-size: 0.5625rem;
  color: var(--gala-muted);
}

.s2b__body {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
}
.s2b__title-row {
  display: flex;
  justify-content: space-between;
  gap: 8px;
}
.s2b__title {
  margin: 0;
  font-weight: 700;
  font-size: 0.8125rem;
  line-height: 1.25;
  color: var(--gala-tinta);
}
.s2b__rank {
  font-family: var(--gala-font-title);
  font-weight: 800;
  font-size: 0.75rem;
  color: var(--gala-muted);
  flex: none;
}
.s2b__rank--first { color: var(--gala-jeep); }

.s2b__price {
  font-weight: 500;
  font-size: 0.75rem;
  line-height: 1.4;
}
.s2b__peso {
  font-family: var(--gala-font-money);
  font-weight: 600;
  font-size: 0.75rem;
  color: var(--gala-tinta);
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}
.s2b__dot { color: var(--gala-muted); }

.s2b__stats {
  display: flex;
  gap: 10px;
  font-weight: 600;
  font-size: 0.75rem;
  color: var(--gala-muted);

  .ms { font-size: 14px; color: inherit; }
}

.s2b__tip { margin: 12px 20px 0; }

.s2b__footer {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  padding: 12px 20px 22px;
  background: linear-gradient(transparent, var(--gala-papel) 22%);
}
.s2b__footer-row {
  display: flex;
  gap: 8px;
}
</style>
