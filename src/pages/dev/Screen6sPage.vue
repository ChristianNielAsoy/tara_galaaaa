<template>
  <!-- Dev-only mirror of design/screens/6s.png. Libre — someone treats. -->
  <main class="s6s">
    <header class="s6s__bar">
      <button type="button" class="s6s__close" aria-label="Close">
        <span class="ms" aria-hidden="true">close</span>
      </button>
      <h1 class="s6s__title">Halo-halo ×8</h1>
    </header>

    <div class="s6s__amt">
      <p class="s6s__amtBig">₱1,140</p>
      <p class="s6s__amtSub">Rafa paid · cash</p>
    </div>

    <div class="s6s__chipRow">
      <GChip label="Pantay" />
      <GChip label="Per item" />
      <GChip label="Libre" :active="true" />
      <GChip label="Shares" />
    </div>

    <div class="s6s__pad s6s__pad--spaced">
      <div class="s6s__libreCard">
        <span class="s6s__libreAvatar" aria-hidden="true">RF</span>
        <div class="s6s__libreText">
          <p class="s6s__libreTitle">Libre ni Rafa</p>
          <p class="s6s__libreSub">Nobody owes anything for this</p>
        </div>
      </div>
    </div>

    <GSectionLabel label="Treat who?" />
    <div class="s6s__pad s6s__chipRow">
      <GChip label="Everyone present (8)" :active="true" />
      <GChip label="Just some…" />
    </div>

    <GSectionLabel label="Or partly" />
    <div class="s6s__pad">
      <div class="s6s__toggleRow">
        <span class="ms s6s__drinksIcon" aria-hidden="true">local_bar</span>
        <div class="s6s__toggleText">
          <p class="s6s__toggleTitle">Drinks on Rafa, food split</p>
          <p class="s6s__toggleSub">Per-item libre</p>
        </div>
        <span class="s6s__toggle" aria-hidden="true">
          <span class="s6s__toggleThumb" />
        </span>
      </div>
    </div>

    <div class="s6s__pad s6s__pad--spaced">
      <GNote tone="warning" icon="emoji_events">
        Rafa is now #1 on "most libre given" for this trip.
      </GNote>
    </div>

    <div class="s6s__footer">
      <GButton variant="red" class="s6s__cta">Save · libre ni Rafa 🍧</GButton>
    </div>
  </main>
</template>

<script setup lang="ts">
import GChip from '@/components/g/GChip.vue'
import GSectionLabel from '@/components/g/GSectionLabel.vue'
import GNote from '@/components/g/GNote.vue'
import GButton from '@/components/g/GButton.vue'
</script>

<style scoped lang="scss">
.s6s {
  background: var(--gala-papel);
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  color: var(--gala-tinta);
  padding-bottom: 120px;
}

.s6s__bar {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 20px 0;
}
.s6s__close {
  all: unset;
  width: 32px; height: 32px;
  display: inline-flex; align-items: center; justify-content: center;
  cursor: pointer;
  .ms { font-size: 22px; }
}
.s6s__title {
  margin: 0;
  font-family: var(--gala-font-ui);
  font-weight: 700;
  font-size: 1.125rem;
}

.s6s__amt {
  text-align: center;
  margin: 10px 0;
}
.s6s__amtBig {
  margin: 0;
  font-family: var(--gala-font-title);
  font-weight: 800;
  font-size: 3.25rem;
  letter-spacing: -0.03em;
  line-height: 1;
}
.s6s__amtSub {
  margin: 4px 0 0;
  font-family: var(--gala-font-ui);
  font-weight: 500;
  font-size: 0.9375rem;
  color: var(--gala-muted);
}

.s6s__chipRow {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  padding: 12px 20px 0;
}

.s6s__pad { padding: 0 20px; }
.s6s__pad--spaced { margin-top: 12px; }

.s6s__libreCard {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 14px 16px;
  background: #fff;
  border: 1.5px solid var(--gala-tinta);
  border-radius: 16px;
  box-shadow: 3px 3px 0 var(--gala-araw);
}
.s6s__libreAvatar {
  flex-shrink: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 48px;
  height: 48px;
  border-radius: 50%;
  background: var(--gala-araw);
  color: var(--gala-tinta);
  font-family: var(--gala-font-ui);
  font-weight: 800;
  font-size: 0.9375rem;
}
.s6s__libreText { flex: 1; min-width: 0; }
.s6s__libreTitle {
  margin: 0;
  font-family: var(--gala-font-title);
  font-weight: 800;
  font-size: 1.1875rem;
  line-height: 1.2;
}
.s6s__libreSub {
  margin: 2px 0 0;
  font-family: var(--gala-font-ui);
  font-weight: 500;
  font-size: 0.9375rem;
  color: var(--gala-muted);
}

.s6s__toggleRow {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 14px;
  background: #fff;
  border: 1px solid #EAE2D2;
  border-radius: 14px;
}
.s6s__drinksIcon { font-size: 22px; color: var(--gala-muted); }
.s6s__toggleText { flex: 1; min-width: 0; }
.s6s__toggleTitle {
  margin: 0;
  font-family: var(--gala-font-ui);
  font-weight: 700;
  font-size: 1rem;
}
.s6s__toggleSub {
  margin: 2px 0 0;
  font-family: var(--gala-font-ui);
  font-weight: 500;
  font-size: 0.8125rem;
  color: var(--gala-muted);
}
.s6s__toggle {
  flex-shrink: 0;
  width: 38px;
  height: 22px;
  border-radius: 999px;
  background: #D8CDB6;
  position: relative;
}
.s6s__toggleThumb {
  position: absolute;
  top: 2px;
  left: 2px;
  width: 18px;
  height: 18px;
  border-radius: 50%;
  background: #fff;
  box-shadow: 0 1px 2px rgba(0,0,0,0.1);
}

.s6s__footer {
  position: fixed;
  left: 0; right: 0; bottom: 0;
  padding: 10px 20px 20px;
  background: var(--gala-papel);
}
.s6s__cta { width: 100%; }
</style>
