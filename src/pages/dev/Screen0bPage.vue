<template>
  <!-- Dev-only mirror of design/screens/0b.png. First-run empty home.
       Three big action cards (one yellow featured, two white) + GNote prompt. -->
  <main class="s0b">
    <header class="s0b__top">
      <h1 class="s0b__wordmark">Gala<span class="s0b__bang">!</span></h1>
      <span class="s0b__avatar" aria-hidden="true">MG</span>
    </header>

    <div class="s0b__hero">
      <h2 class="s0b__greet">Kumusta, Migs!<br />Saan tayo?</h2>
      <p class="s0b__sub">Wala ka pang trip o barkada dito.</p>
    </div>

    <div class="s0b__actions">
      <a href="#" class="act act--featured">
        <span class="ms act__icon" aria-hidden="true">add_location_alt</span>
        <span class="act__text">
          <span class="act__title">Plan a trip</span>
          <span class="act__sub">Start deciding where and when</span>
        </span>
        <span class="ms act__arrow" aria-hidden="true">arrow_forward</span>
      </a>
      <a href="#" class="act">
        <span class="ms act__icon act__icon--blue" aria-hidden="true">link</span>
        <span class="act__text">
          <span class="act__title">I have an invite link</span>
          <span class="act__sub">Paste it or scan the QR</span>
        </span>
        <span class="ms act__arrow" aria-hidden="true">arrow_forward</span>
      </a>
      <a href="#" class="act">
        <span class="ms act__icon act__icon--green" aria-hidden="true">call_split</span>
        <span class="act__text">
          <span class="act__title">Quick split lang</span>
          <span class="act__sub">Dinner, inuman, Grab, no trip needed</span>
        </span>
        <span class="ms act__arrow" aria-hidden="true">arrow_forward</span>
      </a>
    </div>

    <div class="s0b__pad">
      <GNote tone="warning" icon="qr_code_2">
        Add your GCash or InstaPay QR so friends can pay you back.
        <strong>Set up</strong>
      </GNote>
    </div>

    <div class="s0b__footer" aria-hidden="true" />
  </main>
</template>

<script setup lang="ts">
import GNote from '@/components/g/GNote.vue'
</script>

<style scoped lang="scss">
.s0b {
  background: var(--gala-papel);
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  color: var(--gala-tinta);
}

.s0b__top {
  padding: 14px 20px 0;
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.s0b__wordmark {
  margin: 0;
  font-family: var(--gala-font-title);
  font-weight: 800;
  font-size: 1.75rem;
  letter-spacing: -0.03em;
  line-height: 1;
}
.s0b__bang { color: var(--gala-jeep); }
.s0b__avatar {
  width: 32px;
  height: 32px;
  flex-shrink: 0;
  border-radius: 50%;
  background: var(--gala-tinta);
  color: var(--gala-papel);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-family: var(--gala-font-ui);
  font-weight: 700;
  font-size: 0.6875rem;
}

.s0b__hero {
  margin: 14px 20px 0;
}
.s0b__greet {
  margin: 0;
  font-family: var(--gala-font-title);
  font-weight: 800;
  font-size: 2.25rem;
  line-height: 1.05;
  letter-spacing: -0.03em;
  color: var(--gala-tinta);
}
.s0b__sub {
  margin: 8px 0 0;
  font-family: var(--gala-font-ui);
  font-size: 0.9375rem;
  color: var(--gala-muted);
}

// Action cards
.s0b__actions {
  padding: 18px 20px 0;
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.act {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 16px 18px;
  background: #fff;
  border: 1px solid var(--gala-card-border);
  border-radius: 16px;
  color: var(--gala-tinta);
  text-decoration: none;
  min-height: 80px;

  &:focus-visible {
    outline: 2px solid var(--gala-dagat);
    outline-offset: 2px;
  }
}
.act--featured {
  background: var(--gala-araw);
  border-color: var(--gala-araw);
}
.act__icon {
  font-size: 26px;
  color: var(--gala-tinta);
  flex-shrink: 0;
}
.act__icon--blue  { color: var(--gala-dagat); }
.act__icon--green { color: var(--gala-dahon-text); }
.act__text {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.act__title {
  font-family: var(--gala-font-ui);
  font-weight: 700;
  font-size: 1.125rem;
  color: var(--gala-tinta);
}
.act__sub {
  font-family: var(--gala-font-ui);
  font-weight: 500;
  font-size: 0.875rem;
  color: var(--gala-muted);
}
.act--featured .act__sub { color: #5a4e2b; }
.act__arrow {
  font-size: 22px;
  color: var(--gala-tinta);
  flex-shrink: 0;
}

.s0b__pad { margin: 14px 20px 0; }
.s0b__footer { height: 80px; }
</style>
