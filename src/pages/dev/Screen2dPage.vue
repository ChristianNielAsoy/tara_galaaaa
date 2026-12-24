<template>
  <!-- Dev-only mirror of design/screens/2d.png. Hardcoded sample.
       Ranked vote with comments. #1 row uses sticker style (ink border +
       araw offset shadow). Unranked row shown dimmed with "—" badge.
       Comments section with chat-bubble rows under the current top pick. -->
  <main class="s2d">
    <GTopBar title="Dinner Day 2">
      <template #action>
        <span class="s2d__closes">closes 10 PM</span>
      </template>
    </GTopBar>

    <p class="s2d__meta">Drag to rank · results show after you vote · 6/8 voted</p>

    <ol class="s2d__list">
      <li class="s2d__row s2d__row--first">
        <span class="s2d__num s2d__num--on">1</span>
        <div class="s2d__body">
          <div class="s2d__title">Kermit</div>
          <span class="s2d__sub">Italian · ₱650/head · 9 min walk</span>
        </div>
        <span class="ms s2d__drag" aria-hidden="true">drag_indicator</span>
      </li>
      <li class="s2d__row">
        <span class="s2d__num s2d__num--on">2</span>
        <div class="s2d__body">
          <div class="s2d__title">Shaka Café</div>
          <span class="s2d__sub">Healthy · ₱420/head · 650 m</span>
        </div>
        <span class="ms s2d__drag" aria-hidden="true">drag_indicator</span>
      </li>
      <li class="s2d__row">
        <span class="s2d__num s2d__num--on">3</span>
        <div class="s2d__body">
          <div class="s2d__title">Bravo Beach</div>
          <span class="s2d__sub">Spanish · ₱900/head · tricycle</span>
        </div>
        <span class="ms s2d__drag" aria-hidden="true">drag_indicator</span>
      </li>
      <li class="s2d__row s2d__row--unranked">
        <span class="s2d__num">—</span>
        <div class="s2d__body">
          <div class="s2d__title">Lamari</div>
          <span class="s2d__sub">Not ranked · tap to add</span>
        </div>
        <span class="ms s2d__drag" aria-hidden="true">drag_indicator</span>
      </li>
    </ol>

    <h3 class="s2d__section">Comments on Kermit · 3</h3>

    <div class="s2d__comments">
      <div class="s2d__cmt">
        <span class="s2d__avatar s2d__avatar--green">JO</span>
        <div class="s2d__bubble">Need reservation for 8, I can call</div>
      </div>
      <div class="s2d__cmt">
        <span class="s2d__avatar s2d__avatar--blue">CR</span>
        <div class="s2d__bubble">Medyo mahal for me but G 👍</div>
      </div>
    </div>

    <footer class="s2d__footer">
      <GButton variant="red" size="lg" block>Submit my ranking</GButton>
    </footer>
  </main>
</template>

<script setup lang="ts">
import GTopBar from '@/components/g/GTopBar.vue'
import GButton from '@/components/g/GButton.vue'
</script>

<style scoped lang="scss">
.s2d {
  background: var(--gala-papel);
  min-height: 100vh;
  padding-bottom: 128px;
  color: var(--gala-tinta);
  font-family: var(--gala-font-ui);
  position: relative;
}

.s2d__closes {
  font-weight: 700;
  font-size: 0.75rem;
  color: var(--gala-jeep);
  min-height: 44px;
  display: inline-flex;
  align-items: center;
  padding: 0 4px;
}

.s2d__meta {
  margin: 0;
  padding: 6px 20px 0;
  font-weight: 500;
  font-size: 0.75rem;
  line-height: 1.4;
  color: var(--gala-muted);
}

.s2d__list {
  list-style: none;
  margin: 14px 20px 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.s2d__row {
  display: flex;
  align-items: center;
  gap: 10px;
  background: #fff;
  border: 1px solid var(--gala-card-border);
  border-radius: 14px;
  padding: 10px 12px;
}
.s2d__row--first {
  border: 1.5px solid var(--gala-tinta);
  box-shadow: 3px 3px 0 var(--gala-araw);
}
.s2d__row--unranked { opacity: 0.6; }

.s2d__num {
  width: 28px;
  height: 28px;
  border-radius: 8px;
  background: #F1EADB;
  color: var(--gala-papel);
  font-family: var(--gala-font-title);
  font-weight: 800;
  font-size: 0.875rem;
  display: flex;
  align-items: center;
  justify-content: center;
  flex: none;
}
.s2d__num--on {
  background: var(--gala-tinta);
  color: var(--gala-papel);
}

.s2d__body { flex: 1; min-width: 0; }
.s2d__title {
  font-weight: 700;
  font-size: 0.875rem;
  color: var(--gala-tinta);
}
.s2d__sub {
  font-weight: 500;
  font-size: 0.75rem;
  line-height: 1.4;
  color: var(--gala-muted);
}

.s2d__drag {
  font-size: 20px;
  color: var(--gala-icon-grey);
  flex: none;
}

.s2d__section {
  margin: 0;
  padding: 16px 20px 8px;
  font-weight: 700;
  font-size: 0.75rem;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--gala-muted);
}

.s2d__comments {
  margin: 0 20px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.s2d__cmt {
  display: flex;
  gap: 8px;
}
.s2d__avatar {
  width: 24px;
  height: 24px;
  flex: none;
  border-radius: 50%;
  color: #fff;
  font-weight: 700;
  font-size: 0.5rem;
  display: flex;
  align-items: center;
  justify-content: center;
}
.s2d__avatar--green { background: var(--gala-dahon-badge); }
.s2d__avatar--blue  { background: var(--gala-dagat); }

.s2d__bubble {
  background: #fff;
  border: 1px solid var(--gala-card-border);
  border-radius: 4px 14px 14px 14px;
  padding: 8px 10px;
  font-weight: 500;
  font-size: 0.75rem;
  line-height: 1.4;
  color: var(--gala-tinta);
}

.s2d__footer {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  padding: 12px 20px 22px;
  background: linear-gradient(transparent, var(--gala-papel) 22%);
}
</style>
