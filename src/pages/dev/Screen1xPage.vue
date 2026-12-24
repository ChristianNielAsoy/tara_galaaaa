<template>
  <!-- Dev-only mirror of design/screens/1x.png.
       Trip menu — bottom-sheet opened from the ⋯ at the top of every Trip home. -->
  <main class="s1x">
    <!-- Faded backdrop: a trip home behind the scrim -->
    <div class="s1x__backdrop">
      <div class="s1x__eyebrow">Tropa ng UP</div>
      <div class="s1x__headline">SIARGAO SUMMER ’27</div>
    </div>
    <div class="s1x__scrim" aria-hidden="true"></div>

    <!-- Sheet -->
    <section class="s1x__sheet" role="dialog" aria-label="Trip menu">
      <div class="s1x__grabber" aria-hidden="true"></div>
      <header class="s1x__head">
        <span class="s1x__title">Trip menu</span>
        <span class="s1x__role">Organizer view</span>
      </header>

      <!-- All trips (home) -->
      <div class="s1x__card s1x__card--home">
        <button type="button" class="s1x__row">
          <span class="ms s1x__ico" aria-hidden="true">home</span>
          <span class="s1x__text">
            <span class="s1x__t">All trips</span>
            <span class="s1x__s">Back to Home</span>
          </span>
          <span class="ms s1x__chev" aria-hidden="true">chevron_right</span>
        </button>
      </div>

      <!-- Organizer group -->
      <div class="s1x__card">
        <button type="button" class="s1x__row s1x__row--sep">
          <span class="ms s1x__ico" aria-hidden="true">assignment_late</span>
          <span class="s1x__text">
            <span class="s1x__t">Organizer hub</span>
            <span class="s1x__s">What needs you</span>
          </span>
          <span class="s1x__badge">6</span>
        </button>
        <button type="button" class="s1x__row s1x__row--sep">
          <span class="ms s1x__ico" aria-hidden="true">ios_share</span>
          <span class="s1x__text">
            <span class="s1x__t">Share the plan</span>
            <span class="s1x__s">Draft · who can change it</span>
          </span>
          <span class="ms s1x__chev" aria-hidden="true">chevron_right</span>
        </button>
        <button type="button" class="s1x__row s1x__row--sep">
          <span class="ms s1x__ico" aria-hidden="true">groups</span>
          <span class="s1x__text">
            <span class="s1x__t">Members</span>
            <span class="s1x__s">8 going</span>
          </span>
          <span class="ms s1x__chev" aria-hidden="true">chevron_right</span>
        </button>
        <button type="button" class="s1x__row s1x__row--sep">
          <span class="ms s1x__ico" aria-hidden="true">admin_panel_settings</span>
          <span class="s1x__text">
            <span class="s1x__t">Rules &amp; permissions</span>
            <span class="s1x__s">Who can do what</span>
          </span>
          <span class="ms s1x__chev" aria-hidden="true">chevron_right</span>
        </button>
        <button type="button" class="s1x__row">
          <span class="ms s1x__ico" aria-hidden="true">history</span>
          <span class="s1x__text">
            <span class="s1x__t">Edit history</span>
            <span class="s1x__s">Undo and restore</span>
          </span>
          <span class="ms s1x__chev" aria-hidden="true">chevron_right</span>
        </button>
      </div>

      <!-- End-of-trip / help / leave -->
      <div class="s1x__card">
        <button type="button" class="s1x__row s1x__row--sep">
          <span class="ms s1x__ico" aria-hidden="true">inventory_2</span>
          <span class="s1x__text">
            <span class="s1x__t">Archive or delete</span>
            <span class="s1x__s">Keeps the recap</span>
          </span>
          <span class="ms s1x__chev" aria-hidden="true">chevron_right</span>
        </button>
        <button type="button" class="s1x__row s1x__row--sep">
          <span class="ms s1x__ico" aria-hidden="true">help</span>
          <span class="s1x__text">
            <span class="s1x__t">Help</span>
            <span class="s1x__s">How Gala works</span>
          </span>
          <span class="ms s1x__chev" aria-hidden="true">chevron_right</span>
        </button>
        <button type="button" class="s1x__row">
          <span class="ms s1x__ico" aria-hidden="true">logout</span>
          <span class="s1x__text">
            <span class="s1x__t">Leave trip</span>
            <span class="s1x__s">Settle up first</span>
          </span>
          <span class="ms s1x__chev" aria-hidden="true">chevron_right</span>
        </button>
      </div>

      <p class="s1x__note">Members see only All trips, Members, Help and Leave trip.</p>
    </section>
  </main>
</template>

<script setup lang="ts">
</script>

<style scoped lang="scss">
.s1x {
  background: var(--gala-papel);
  min-height: 100vh;
  position: relative;
  color: var(--gala-tinta);
  font-family: var(--gala-font-ui);
  overflow: hidden;
}

// Faux trip-home chrome behind the scrim
.s1x__backdrop {
  padding: 16px 20px 0;
}
.s1x__eyebrow {
  font-weight: 600;
  font-size: 0.75rem;
  color: #6B6458;
}
.s1x__headline {
  font-family: var(--gala-font-title);
  font-weight: 800;
  font-size: 1.75rem;
  line-height: 1;
  margin-top: 2px;
  color: var(--gala-tinta);
}
.s1x__scrim {
  position: absolute;
  inset: 0;
  background: rgba(34, 32, 28, 0.45);
}

.s1x__sheet {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  background: var(--gala-papel);
  border-radius: 24px 24px 0 0;
  padding: 14px 0 24px;
  display: flex;
  flex-direction: column;
}
.s1x__grabber {
  width: 40px;
  height: 4px;
  border-radius: 99px;
  background: #D8CDB6;
  margin: 0 auto 10px;
}
.s1x__head {
  padding: 0 20px 6px;
  display: flex;
  justify-content: space-between;
  align-items: baseline;
}
.s1x__title {
  font-weight: 700;
  font-size: 0.9375rem;
  color: var(--gala-tinta);
}
.s1x__role {
  font-weight: 600;
  font-size: 0.6875rem;
  padding: 5px 9px;
  border-radius: 99px;
  border: 1px solid #D8CDB6;
  white-space: nowrap;
  color: var(--gala-tinta);
}

.s1x__card {
  margin: 10px 20px 0;
  background: #fff;
  border: 1px solid #EAE2D2;
  border-radius: 14px;
  padding: 0 12px;
}
.s1x__card--home { margin-top: 0; margin-bottom: 10px; }

.s1x__row {
  all: unset;
  box-sizing: border-box;
  display: flex;
  gap: 10px;
  align-items: center;
  padding: 9px 0;
  min-height: 44px;
  width: 100%;
  cursor: pointer;

  &:focus-visible {
    outline: 2px solid var(--gala-dagat);
    outline-offset: 2px;
    border-radius: 6px;
  }
}
.s1x__row--sep {
  border-bottom: 1px solid #F1EADB;
}

.s1x__ico {
  font-size: 22px;
  color: var(--gala-tinta);
}
.s1x__chev {
  font-size: 20px;
  color: #6B6458;
}
.s1x__text {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
}
.s1x__t {
  font-weight: 600;
  font-size: 0.8125rem;
  color: var(--gala-tinta);
}
.s1x__s {
  font-weight: 500;
  font-size: 0.6875rem;
  color: #6B6458;
  line-height: 1.35;
}

.s1x__badge {
  font-weight: 700;
  font-size: 0.625rem;
  padding: 3px 8px;
  border-radius: 99px;
  background: #FDF0CC;
  color: #7A5600;
  white-space: nowrap;
}

.s1x__note {
  padding: 10px 20px 0;
  margin: 0;
  font-weight: 500;
  font-size: 0.75rem;
  line-height: 1.4;
  color: #6B6458;
}
</style>
