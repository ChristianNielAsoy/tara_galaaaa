<template>
  <!-- Dev-only mirror of design/screens/5g.png. SOS safety sheet. -->
  <main class="s5g">
    <!-- Jeep-red hero block -->
    <section class="s5g__hero" role="region" aria-label="SOS">
      <header class="s5g__heroBar">
        <button type="button" class="s5g__close" aria-label="Close">
          <span class="ms" aria-hidden="true">close</span>
        </button>
        <h1 class="s5g__heroTitle">SAFETY · GENERAL LUNA</h1>
        <span class="ms s5g__offline" aria-hidden="true">signal_wifi_off</span>
      </header>

      <div class="s5g__heroBody">
        <button type="button" class="s5g__sosBtn" aria-label="Send SOS — hold 3 seconds">
          <span class="s5g__sosWord">SOS</span>
          <span class="s5g__sosHold">HOLD 3s</span>
        </button>
        <p class="s5g__sosBlurb">
          Sends your live location to the 7 trip members + your emergency
          contact (Mama).
        </p>
      </div>
    </section>

    <GSectionLabel label="Call now" />

    <div class="s5g__pad">
      <div class="s5g__card">
        <div class="s5g__row">
          <span class="s5g__rowIcon s5g__rowIcon--danger" aria-hidden="true">
            <span class="ms">call</span>
          </span>
          <div class="s5g__rowText">
            <p class="s5g__rowName">911 · National emergency</p>
          </div>
          <GButton variant="red" size="sm">Call</GButton>
        </div>
        <div class="s5g__row">
          <span class="s5g__rowIcon s5g__rowIcon--danger" aria-hidden="true">
            <span class="ms">local_hospital</span>
          </span>
          <div class="s5g__rowText">
            <p class="s5g__rowName">Siargao District Hospital</p>
            <p class="s5g__rowSub">Dapa · 14 km · 25 min by van</p>
          </div>
          <GButton variant="outline" size="sm">Route</GButton>
        </div>
        <div class="s5g__row s5g__row--last">
          <span class="s5g__rowIcon" aria-hidden="true">
            <span class="ms">local_police</span>
          </span>
          <div class="s5g__rowText">
            <p class="s5g__rowName">GL Police Station</p>
            <p class="s5g__rowSub">1.1 km · 4 min</p>
          </div>
          <GButton variant="outline" size="sm">Call</GButton>
        </div>
      </div>
    </div>

    <GSectionLabel label="Saved offline" />

    <div class="s5g__pad">
      <div class="s5g__card">
        <div class="s5g__row">
          <span class="s5g__rowIcon" aria-hidden="true">
            <span class="ms">badge</span>
          </span>
          <div class="s5g__rowText">
            <p class="s5g__rowName">IDs &amp; bookings · 6 files</p>
            <p class="s5g__rowSub">Ferry, flights, Kalinaw Villa</p>
          </div>
          <span class="s5g__ok" aria-label="Saved">
            <span class="ms">verified</span>
          </span>
        </div>
        <div class="s5g__row s5g__row--last">
          <span class="s5g__rowIcon" aria-hidden="true">
            <span class="ms">map</span>
          </span>
          <div class="s5g__rowText">
            <p class="s5g__rowName">Siargao map area</p>
            <p class="s5g__rowSub">
              Downloaded Apr 1 · 38 MB · <a href="#" class="s5g__manage">Manage</a>
            </p>
          </div>
          <span class="s5g__ok" aria-label="Saved">
            <span class="ms">verified</span>
          </span>
        </div>
      </div>
    </div>

    <div class="s5g__footer" aria-hidden="true" />
  </main>
</template>

<script setup lang="ts">
import GSectionLabel from '@/components/g/GSectionLabel.vue'
import GButton from '@/components/g/GButton.vue'
</script>

<style scoped lang="scss">
.s5g {
  background: var(--gala-papel);
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  color: var(--gala-tinta);
}

.s5g__hero {
  background: var(--gala-jeep);
  color: #fff;
  padding: 0 16px 20px;
  border-radius: 20px 20px 0 0;
  margin-top: 8px;
}
.s5g__heroBar {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 0;
}
.s5g__close {
  all: unset;
  width: 32px; height: 32px;
  display: inline-flex; align-items: center; justify-content: center;
  color: #fff;
  cursor: pointer;
  .ms { font-size: 22px; }
}
.s5g__heroTitle {
  margin: 0;
  flex: 1;
  text-align: center;
  font-family: var(--gala-font-ui);
  font-weight: 800;
  font-size: 0.8125rem;
  letter-spacing: 0.08em;
  color: #fff;
}
.s5g__offline { font-size: 20px; color: #fff; opacity: 0.85; }

.s5g__heroBody {
  display: flex;
  align-items: center;
  gap: 20px;
  padding: 10px 4px 8px;
}
.s5g__sosBtn {
  all: unset;
  flex-shrink: 0;
  width: 108px;
  height: 108px;
  border-radius: 50%;
  background: #fff;
  box-shadow: 0 0 0 10px rgba(255,255,255,0.18);
  display: inline-flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  cursor: pointer;

  &:focus-visible { outline: 2px solid #fff; outline-offset: 4px; }
}
.s5g__sosWord {
  font-family: var(--gala-font-title);
  font-weight: 800;
  font-size: 2rem;
  letter-spacing: 0.02em;
  color: var(--gala-jeep);
  line-height: 1;
}
.s5g__sosHold {
  margin-top: 4px;
  font-family: var(--gala-font-ui);
  font-weight: 700;
  font-size: 0.6875rem;
  letter-spacing: 0.08em;
  color: var(--gala-jeep);
}
.s5g__sosBlurb {
  margin: 0;
  font-family: var(--gala-font-ui);
  font-weight: 500;
  font-size: 0.9375rem;
  line-height: 1.4;
  color: #fff;
}

.s5g__pad { padding: 0 20px; }

.s5g__card {
  background: #fff;
  border: 1px solid #EAE2D2;
  border-radius: 14px;
  padding: 0 14px;
}
.s5g__row {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 0;
  border-bottom: 1px solid #F1EADB;

  &--last { border-bottom: 0; }
}
.s5g__rowIcon {
  flex-shrink: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  border-radius: 8px;
  background: var(--gala-canvas);

  .ms { font-size: 20px; color: var(--gala-muted); }

  &--danger .ms { color: var(--gala-jeep); }
}
.s5g__rowText { flex: 1; min-width: 0; }
.s5g__rowName {
  margin: 0;
  font-family: var(--gala-font-ui);
  font-weight: 700;
  font-size: 0.9375rem;
}
.s5g__rowSub {
  margin: 2px 0 0;
  font-family: var(--gala-font-ui);
  font-weight: 500;
  font-size: 0.8125rem;
  color: var(--gala-muted);
}
.s5g__manage {
  color: var(--gala-tinta);
  font-weight: 700;
  text-decoration: underline;
}
.s5g__ok {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px; height: 28px;
  border-radius: 50%;
  border: 1.5px solid var(--gala-dahon);
  .ms { font-size: 18px; color: var(--gala-dahon-text); }
}

.s5g__footer { height: 80px; }
</style>
