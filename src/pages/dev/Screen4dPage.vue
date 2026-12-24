<template>
  <!-- Dev-only mirror of design/screens/4d.png. Hardcoded sample.
       Back-out bottom-sheet. Private (over dimmed trip title). Monospace
       receipt block shows the exact money math per the group-agreed rule:
       what you paid, non-refundable deductions, two outcomes (owe vs back
       in full if slot filled). Dark "Offer my slot first" primary (good
       next step) + red text-link "Back out anyway" to avoid pressure. -->
  <main class="s4d">
    <div class="s4d__back" aria-hidden="true">
      <h1 class="s4d__title">SIARGAO<br />SUMMER '27</h1>
    </div>
    <div class="s4d__dim" aria-hidden="true" />

    <section class="s4d__sheet" role="dialog" aria-labelledby="s4d-h">
      <div class="s4d__grabber" aria-hidden="true" />

      <h2 id="s4d-h" class="s4d__h">Hindi ka na makakasama?</h2>
      <p class="s4d__sub">Sayang! Here's what happens, per the rule the group agreed on Feb 12.</p>

      <pre class="s4d__receipt">
<span class="s4d__r-row"><span>Ambagan you paid</span><span>5,000.00</span></span>
<span class="s4d__r-row"><span>Ferry (non-refundable)</span><span>−1,200.00</span></span>
<span class="s4d__r-row"><span>Villa share (non-ref.)</span><span>−4,600.00</span></span>
<span class="s4d__r-sep" aria-hidden="true"></span>
<span class="s4d__r-row s4d__r-row--bold"><span>If no replacement</span><span class="s4d__r-owe">you owe ₱800</span></span>
<span class="s4d__r-row s4d__r-row--bold"><span>If someone takes your slot</span><span class="s4d__r-ok">₱5,000 back</span></span>
      </pre>

      <div class="s4d__ctas">
        <GButton variant="dark" size="lg" block>Offer my slot first</GButton>
        <button type="button" class="s4d__anyway">Back out anyway</button>
      </div>
    </section>
  </main>
</template>

<script setup lang="ts">
import GButton from '@/components/g/GButton.vue'
</script>

<style scoped lang="scss">
.s4d {
  background: var(--gala-papel);
  min-height: 100vh;
  color: var(--gala-tinta);
  font-family: var(--gala-font-ui);
  position: relative;
  overflow: hidden;
}

.s4d__back {
  padding: 22px 20px 0;
  opacity: 0.5;
}
.s4d__title {
  margin: 0;
  font-family: var(--gala-font-title);
  font-weight: 800;
  font-size: 2.5rem;
  line-height: 0.92;
  letter-spacing: -0.03em;
}

.s4d__dim {
  position: absolute;
  inset: 0;
  background: rgba(34, 32, 28, 0.45);
}

.s4d__sheet {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  background: var(--gala-papel);
  border-radius: 22px 22px 0 0;
  padding: 10px 0 22px;
  display: flex;
  flex-direction: column;
  box-shadow: 0 -4px 16px rgba(0, 0, 0, 0.1);
}

.s4d__grabber {
  width: 36px;
  height: 4px;
  border-radius: 2px;
  background: #D8CDB6;
  margin: 0 auto 12px;
}

.s4d__h {
  margin: 0;
  padding: 0 20px;
  font-family: var(--gala-font-title);
  font-weight: 800;
  font-size: 1.375rem;
  letter-spacing: -0.02em;
}

.s4d__sub {
  margin: 0;
  padding: 6px 20px 0;
  font-weight: 500;
  font-size: 0.75rem;
  line-height: 1.4;
  color: var(--gala-muted);
}

.s4d__receipt {
  margin: 14px 20px 0;
  padding: 14px;
  background: #fff;
  border: 1px solid var(--gala-card-border);
  border-radius: 4px;
  font-family: var(--gala-font-money);
  font-weight: 500;
  font-size: 0.75rem;
  color: var(--gala-tinta);
  white-space: normal;
  display: flex;
  flex-direction: column;
  gap: 5px;
}
.s4d__r-row {
  display: flex;
  justify-content: space-between;
}
.s4d__r-row--bold {
  font-weight: 600;
  font-size: 0.8125rem;
}
.s4d__r-sep {
  border-top: 1px dashed #b9b09c;
  margin: 4px 0;
  height: 0;
}
.s4d__r-owe { color: var(--gala-jeep); }
.s4d__r-ok  { color: var(--gala-dahon-text); }

.s4d__ctas {
  padding: 16px 20px 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
  align-items: center;
}
.s4d__anyway {
  all: unset;
  min-height: 44px;
  text-align: center;
  font-weight: 600;
  font-size: 0.8125rem;
  color: var(--gala-jeep);
  cursor: pointer;

  &:focus-visible {
    outline: 2px solid var(--gala-dagat);
    outline-offset: 2px;
    border-radius: 6px;
  }
}
</style>
