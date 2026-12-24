<template>
  <!-- Dev-only mirror of design/screens/1h.png. Hardcoded sample.
       Trips list · all trips across barkadas, sorted by what needs you. Each
       card shows stage pill + one next action. Someday list below. App-tabs
       bar footer (Home active). -->
  <main class="s1h">
    <header class="s1h__top">
      <button type="button" class="s1h__back" aria-label="Back">
        <span class="ms" aria-hidden="true">arrow_back</span>
      </button>
      <h1 class="s1h__title">Trips</h1>
      <button type="button" class="s1h__new">＋ New</button>
    </header>

    <div class="s1h__filters">
      <button type="button" class="s1h__filter s1h__filter--active">Active · 3</button>
      <button type="button" class="s1h__filter">Past · 5</button>
      <button type="button" class="s1h__filter">Someday · 4</button>
    </div>

    <section class="s1h__cards">
      <article class="s1h__card s1h__card--featured">
        <div class="s1h__card-head">
          <h2 class="s1h__card-title">SIARGAO SUMMER '27</h2>
          <span class="s1h__stage s1h__stage--collect">COLLECT</span>
        </div>
        <span class="s1h__card-meta">Tropa ng UP · Apr 2–6</span>
        <div class="s1h__action s1h__action--tab">
          <span class="s1h__action-label"><strong>Pay ₱1,500</strong> ambagan</span>
          <GButton variant="red" size="sm">Pay</GButton>
        </div>
      </article>

      <article class="s1h__card">
        <div class="s1h__card-head">
          <h2 class="s1h__card-title">BAGUIO WEEKEND</h2>
          <span class="s1h__stage">DECIDE</span>
        </div>
        <span class="s1h__card-meta">Office Tropa · dates TBD</span>
        <div class="s1h__action s1h__action--muted">
          <span class="s1h__action-label"><strong>Vote</strong> where to stay</span>
          <GButton variant="outline" size="sm">Vote</GButton>
        </div>
      </article>

      <article class="s1h__card">
        <div class="s1h__card-head">
          <h2 class="s1h__card-title">TAGAYTAY ANNIV.</h2>
          <span class="s1h__stage s1h__stage--draft">DRAFT</span>
        </div>
        <span class="s1h__card-meta">Date · only you can see it · <strong>Preview</strong> before sharing</span>
      </article>
    </section>

    <h3 class="s1h__section">Someday list</h3>
    <GListCard class="s1h__someday">
      <div class="s1h__wish">
        <span class="ms s1h__wish-icon" aria-hidden="true">bookmark</span>
        <div class="s1h__wish-body">
          <div class="s1h__wish-title">Batanes</div>
          <div class="s1h__wish-sub">Tropa ng UP · 6 interested</div>
        </div>
      </div>
      <div class="s1h__wish s1h__wish--last">
        <span class="ms s1h__wish-icon" aria-hidden="true">bookmark</span>
        <div class="s1h__wish-body">
          <div class="s1h__wish-title">Japan cherry blossoms</div>
          <div class="s1h__wish-sub">Pamilya · 2028?</div>
        </div>
      </div>
    </GListCard>

    <nav class="s1h__tabs" aria-label="App tabs">
      <a href="#" class="s1h__tab s1h__tab--active" aria-current="page">
        <span class="ms" aria-hidden="true" style="font-variation-settings: 'FILL' 1">home</span>
        <span>Home</span>
      </a>
      <a href="#" class="s1h__tab">
        <span class="ms" aria-hidden="true">groups</span>
        <span>Barkada</span>
      </a>
      <button type="button" class="s1h__plus" aria-label="Quick add">
        <span class="ms" aria-hidden="true">add</span>
      </button>
      <a href="#" class="s1h__tab">
        <span class="ms" aria-hidden="true">inbox</span>
        <span>Inbox</span>
      </a>
      <a href="#" class="s1h__tab">
        <span class="ms" aria-hidden="true">person</span>
        <span>Ako</span>
      </a>
    </nav>
  </main>
</template>

<script setup lang="ts">
import GButton from '@/components/g/GButton.vue'
import GListCard from '@/components/g/GListCard.vue'
</script>

<style scoped lang="scss">
.s1h {
  background: var(--gala-papel);
  min-height: 100vh;
  padding-bottom: 96px;
  color: var(--gala-tinta);
  font-family: var(--gala-font-ui);
  position: relative;
}

.s1h__top {
  padding: 18px 20px 0;
  display: flex;
  align-items: center;
  gap: 10px;
}
.s1h__back {
  all: unset;
  width: 44px;
  height: 44px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  color: var(--gala-tinta);

  .ms { font-size: 24px; color: inherit; }

  &:focus-visible {
    outline: 2px solid var(--gala-dagat);
    outline-offset: 2px;
    border-radius: 8px;
  }
}
.s1h__title {
  margin: 0;
  flex: 1;
  font-weight: 700;
  font-size: 0.9375rem;
  color: var(--gala-tinta);
}
.s1h__new {
  all: unset;
  font-weight: 700;
  font-size: 0.75rem;
  padding: 8px 12px;
  border-radius: 10px;
  background: var(--gala-jeep);
  color: #fff;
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

.s1h__filters {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  padding: 14px 20px 0;
}
.s1h__filter {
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
.s1h__filter--active {
  background: var(--gala-araw);
  border: 1.5px solid var(--gala-tinta);
  font-weight: 700;
}

.s1h__cards {
  margin: 14px 20px 0;
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.s1h__card {
  background: #fff;
  border: 1px solid #EAE2D2;
  border-radius: 16px;
  padding: 14px;
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.s1h__card--featured {
  background: var(--gala-araw);
  border: 1.5px solid var(--gala-tinta);
}
.s1h__card-head {
  display: flex;
  justify-content: space-between;
  gap: 10px;
}
.s1h__card-title {
  margin: 0;
  font-family: var(--gala-font-title);
  font-weight: 800;
  font-size: 1.375rem;
  line-height: 0.95;
}
.s1h__stage {
  font-weight: 800;
  font-size: 0.75rem;
  padding: 4px 8px;
  border-radius: 99px;
  background: #F1EADB;
  color: var(--gala-tinta);
  height: fit-content;
}
.s1h__stage--collect {
  background: var(--gala-tinta);
  color: var(--gala-araw);
}
.s1h__stage--draft {
  background: #FDF0CC;
  color: var(--gala-warn-text);
}
.s1h__card-meta {
  font-weight: 500;
  font-size: 0.75rem;
  line-height: 1.4;
  color: #4A453D;

  strong { color: var(--gala-tinta); font-weight: 700; }
}

.s1h__action {
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-radius: 10px;
  padding: 8px 10px;
}
.s1h__action--tab    { background: var(--gala-tab-bg); }
.s1h__action--muted  { background: var(--gala-papel); }
.s1h__action-label {
  font-weight: 500;
  font-size: 0.75rem;
  color: var(--gala-muted);

  strong { color: var(--gala-tinta); font-weight: 700; }
}

.s1h__section {
  margin: 0;
  padding: 16px 20px 8px;
  font-weight: 700;
  font-size: 0.75rem;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--gala-muted);
}

.s1h__someday {
  margin: 0 20px;
  padding: 0 12px;
}
.s1h__wish {
  display: flex;
  gap: 10px;
  align-items: center;
  padding: 10px 0;
  border-bottom: 1px solid #F1EADB;

  &--last { border-bottom: 0; }
}
.s1h__wish-icon { font-size: 20px; color: var(--gala-dagat); flex: none; }
.s1h__wish-body { flex: 1; min-width: 0; }
.s1h__wish-title {
  font-weight: 600;
  font-size: 0.8125rem;
  color: var(--gala-tinta);
}
.s1h__wish-sub {
  font-weight: 500;
  font-size: 0.75rem;
  line-height: 1.35;
  color: var(--gala-muted);
}

// App-tabs bar (visual mirror; real app uses AppTabs.vue).
.s1h__tabs {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  height: 74px;
  background: var(--gala-tab-bg);
  border-top: 1px solid var(--gala-card-border);
  display: flex;
  align-items: center;
  justify-content: space-around;
  color: var(--gala-muted);
  font-weight: 600;
  font-size: 0.75rem;
}
.s1h__tab {
  text-decoration: none;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 3px;
  color: inherit;

  .ms { font-size: 22px; color: inherit; }
}
.s1h__tab--active { color: var(--gala-tinta); }

.s1h__plus {
  all: unset;
  width: 50px;
  height: 50px;
  border-radius: 16px;
  background: var(--gala-jeep);
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 4px 10px rgba(200, 64, 47, 0.3);
  cursor: pointer;

  .ms { font-size: 28px; color: inherit; }

  &:focus-visible {
    outline: 2px solid var(--gala-dagat);
    outline-offset: 2px;
  }
}
</style>
