<template>
  <!-- Dev-only mirror of design/screens/8m.png.
       Session expired — centered illo, Taglish headline, pending-sync note. -->
  <main class="s8m">
    <!-- Centered hero -->
    <section class="s8m__hero">
      <div class="s8m__ring" aria-hidden="true">
        <span class="ms" aria-hidden="true">lock_clock</span>
      </div>
      <h1 class="s8m__title">Naka-logout ka na</h1>
      <p class="s8m__sub">
        For safety, Gala signs you out every so often. Your trips and balances are fine.
      </p>
    </section>

    <!-- Pending-sync note -->
    <div class="s8m__pad">
      <div class="s8m__note">
        <span class="ms s8m__noteIcon" aria-hidden="true">sync_problem</span>
        <span class="s8m__noteText">
          <strong>2 changes</strong> are saved on this phone and will send once you log in.
        </span>
      </div>
    </div>

    <!-- Fixed footer: Log in again + Use a different account -->
    <footer class="s8m__footer">
      <button type="button" class="s8m__primary">
        <span class="ms" aria-hidden="true">login</span>
        Log in again
      </button>
      <button type="button" class="s8m__secondary">Use a different account</button>
    </footer>
  </main>
</template>

<script setup lang="ts">
// No composables — pure visual mirror.
</script>

<style scoped lang="scss">
.s8m {
  background: var(--gala-papel);
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  color: var(--gala-tinta);
  position: relative;
  padding-bottom: 140px;
}

// Centered hero block
.s8m__hero {
  padding: 90px 28px 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  text-align: center;
}
.s8m__ring {
  width: 84px;
  height: 84px;
  border-radius: 50%;
  background: #F1EADB;
  display: inline-flex;
  align-items: center;
  justify-content: center;

  .ms { font-size: 44px; color: var(--gala-tinta); }
}
.s8m__title {
  margin: 12px 0 0;
  font-family: var(--gala-font-title);
  font-weight: 800;
  font-size: 1.625rem; // 26px
  line-height: 1.1;
  color: var(--gala-tinta);
}
.s8m__sub {
  margin: 0;
  font-family: var(--gala-font-ui);
  font-weight: 500;
  font-size: 0.875rem; // 14px
  line-height: 1.5;
  color: #4A453D;
}

.s8m__pad { margin: 18px 20px 0; }

// Pending-sync note (araw-dim tint)
.s8m__note {
  padding: 10px 12px;
  border-radius: 12px;
  background: #F1EADB;
  display: flex;
  gap: 8px;
  align-items: flex-start;
  font-family: var(--gala-font-ui);
  font-weight: 500;
  font-size: 0.75rem;
  line-height: 1.45;
  color: #4A453D;
}
.s8m__noteIcon {
  flex: none;
  margin-top: 1px;
  font-size: 18px;
  color: #4A453D;
  font-variation-settings: 'FILL' 1;
}
.s8m__noteText { flex: 1; min-width: 0; strong { font-weight: 700; } }

// Fixed footer
.s8m__footer {
  position: absolute;
  left: 20px;
  right: 20px;
  bottom: 22px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.s8m__primary,
.s8m__secondary {
  all: unset;
  box-sizing: border-box;
  min-height: 44px;
  padding: 0 14px;
  border-radius: 12px;
  font-family: var(--gala-font-ui);
  font-weight: 700;
  font-size: 0.8125rem;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  width: 100%;
  cursor: pointer;

  &:focus-visible {
    outline: 2px solid var(--gala-dagat);
    outline-offset: 2px;
  }
  .ms { font-size: 18px; color: inherit; }
}
.s8m__primary {
  background: var(--gala-tinta);
  color: var(--gala-papel);
  border: 0;
  min-height: 50px; // design calls for taller primary
}
.s8m__secondary {
  background: #fff;
  color: var(--gala-tinta);
  border: 1px solid #D8CDB6;
}
</style>
