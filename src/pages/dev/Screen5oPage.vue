<template>
  <!-- Dev-only mirror of design/screens/5o.png. Low-data Today — text only. -->
  <main class="s5o">
    <!-- Muted banner -->
    <div class="s5o__banner">
      <span class="ms s5o__sigIcon" aria-hidden="true">signal_cellular_alt_1_bar</span>
      <span class="s5o__banner-text">Low-data mode · weak signal</span>
      <a href="#" class="s5o__turnOff">Turn off</a>
    </div>

    <div class="s5o__pad s5o__pad--spaced">
      <p class="s5o__eyebrow">DAY 2 · NOW</p>
      <h1 class="s5o__headline">NAKED ISLAND</h1>
      <p class="s5o__meta">Until 4:30 PM</p>
    </div>

    <div class="s5o__pad s5o__pad--spaced">
      <div class="s5o__nextCard">
        <p class="s5o__nextLabel">Next · leave by 4:30</p>
        <p class="s5o__nextText">Bangka → GL port · 35 min</p>
        <p class="s5o__nextSub">Last trip 5:30 PM</p>
      </div>
    </div>

    <GSectionLabel label="Later" />
    <div class="s5o__pad">
      <p class="s5o__plain">
        <span class="s5o__time">7:00 PM</span>&nbsp;&nbsp;Kermit (dinner)
      </p>
      <p class="s5o__plain">
        <span class="s5o__time">9:30 PM</span>&nbsp;&nbsp;Back at villa
      </p>
    </div>

    <GSectionLabel label="Group" />
    <div class="s5o__pad">
      <p class="s5o__plain">
        6 here · <span class="s5o__warn">Carlo, Enzo away</span> (last seen 2:05)
      </p>
    </div>

    <GSectionLabel label="Pera" />
    <div class="s5o__pad">
      <p class="s5o__plain">
        You owe Bea <strong>₱1,240</strong> · 2 expenses queued
      </p>
    </div>

    <div class="s5o__footer" aria-hidden="true" />
  </main>
</template>

<script setup lang="ts">
import GSectionLabel from '@/components/g/GSectionLabel.vue'
</script>

<style scoped lang="scss">
.s5o {
  background: var(--gala-papel);
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  color: var(--gala-tinta);
}

.s5o__banner {
  margin: 10px 16px 0;
  padding: 10px 14px;
  background: #F3ECDC;
  color: var(--gala-muted);
  border-radius: 12px;
  display: flex;
  align-items: center;
  gap: 10px;
  font-family: var(--gala-font-ui);
  font-weight: 500;
  font-size: 0.9375rem;
}
.s5o__sigIcon { font-size: 18px; color: var(--gala-muted); }
.s5o__banner-text { flex: 1; min-width: 0; color: var(--gala-tinta); }
.s5o__turnOff {
  flex-shrink: 0;
  font-weight: 700;
  color: var(--gala-dagat);
  text-decoration: none;
}

.s5o__pad { margin: 0 20px; }
.s5o__pad--spaced { margin-top: 14px; }

.s5o__eyebrow {
  margin: 0;
  font-family: var(--gala-font-ui);
  font-weight: 700;
  font-size: 0.75rem;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--gala-muted);
}
.s5o__headline {
  margin: 4px 0 0;
  font-family: var(--gala-font-title);
  font-weight: 800;
  font-size: 2.5rem;
  letter-spacing: -0.03em;
  line-height: 1;
}
.s5o__meta {
  margin: 4px 0 0;
  font-family: var(--gala-font-ui);
  font-weight: 500;
  font-size: 0.9375rem;
  color: var(--gala-muted);
}

.s5o__nextCard {
  background: #fff;
  border: 1.5px solid var(--gala-tinta);
  border-radius: 14px;
  padding: 14px 16px;
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.s5o__nextLabel {
  margin: 0;
  font-family: var(--gala-font-ui);
  font-weight: 700;
  font-size: 0.75rem;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--gala-jeep);
}
.s5o__nextText {
  margin: 2px 0 0;
  font-family: var(--gala-font-ui);
  font-weight: 700;
  font-size: 1.125rem;
  color: var(--gala-tinta);
}
.s5o__nextSub {
  margin: 2px 0 0;
  font-family: var(--gala-font-ui);
  font-weight: 500;
  font-size: 0.9375rem;
  color: var(--gala-muted);
}

// Text-only rows use Plex Mono per the low-data feel
.s5o__plain {
  margin: 0 0 6px;
  font-family: var(--gala-font-money);
  font-weight: 500;
  font-size: 1rem;
  line-height: 1.5;
  color: var(--gala-tinta);

  strong { font-weight: 700; }
}
.s5o__time { color: var(--gala-tinta); }
.s5o__warn { color: var(--gala-jeep); }

.s5o__footer { height: 80px; }
</style>
