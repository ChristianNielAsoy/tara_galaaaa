<template>
  <!-- Dev-only mirror of design/screens/6e.png. Hardcoded sample.
       Pay sheet — hand-off to GCash/Maya/bank/cash with receiver details,
       QR, reference line, and the "I paid" CTA. -->
  <main class="s6e">
    <GTopBar title="Bayad kay Bea" back-to="/" />

    <!-- Receiver + amount hero -->
    <div class="s6e__pad">
      <GHeroCard>
        <div class="s6e__receiver">
          <span class="s6e__badge" aria-hidden="true">BS</span>
          <div class="s6e__receiverText">
            <h2 class="s6e__name">Bea Santos</h2>
            <p class="s6e__handle">GCash · 0917 ••• 4821</p>
          </div>
        </div>
        <div class="s6e__amount">
          <GMoney :centavos="124000" size="lg" />
        </div>
        <div class="s6e__copyRow">
          <GButton variant="outline">Copy number</GButton>
          <GButton variant="outline">Copy amount</GButton>
        </div>
      </GHeroCard>
    </div>

    <!-- QR card -->
    <div class="s6e__pad s6e__pad--spaced">
      <GListCard>
        <div class="s6e__qrRow">
          <div class="s6e__qr" aria-label="InstaPay QR">
            <span class="s6e__qrLabel">InstaPay QR</span>
          </div>
          <div class="s6e__qrText">
            <p class="s6e__qrMatch">
              <span class="ms" aria-hidden="true">verified</span>
              <span>Name on QR matches</span>
            </p>
            <p class="s6e__qrName">BEATRIZ S.</p>
            <a href="#" class="s6e__qrSave">Save QR to gallery</a>
          </div>
        </div>
      </GListCard>
    </div>

    <!-- Reference / breakdown GNote -->
    <div class="s6e__pad s6e__pad--spaced">
      <GNote tone="info">
        Ambagan ₱1,500 – your abono for gas ₱260 =
        <strong>₱1,240</strong>. Reference:
        <span class="s6e__ref">GALA-SRG-0412</span>
      </GNote>
    </div>

    <!-- Fixed footer: I paid -->
    <div class="s6e__footer">
      <GButton variant="dark">
        Nagbayad na ako · add proof
      </GButton>
    </div>
  </main>
</template>

<script setup lang="ts">
import GTopBar from '@/components/g/GTopBar.vue'
import GHeroCard from '@/components/g/GHeroCard.vue'
import GListCard from '@/components/g/GListCard.vue'
import GButton from '@/components/g/GButton.vue'
import GMoney from '@/components/g/GMoney.vue'
import GNote from '@/components/g/GNote.vue'
</script>

<style scoped lang="scss">
.s6e {
  background: var(--gala-papel);
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  color: var(--gala-tinta);
  padding-bottom: 120px;
}

.s6e__pad { margin: 8px 20px 0; }
.s6e__pad--spaced { margin-top: 14px; }

// ── Receiver + amount hero ───────────────────────────────────────────────
.s6e__receiver {
  display: flex;
  align-items: center;
  gap: 14px;
}
.s6e__badge {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  background: var(--gala-araw);
  color: var(--gala-tinta);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-family: var(--gala-font-ui);
  font-weight: 700;
  font-size: 0.875rem;
  flex-shrink: 0;
}
.s6e__receiverText { min-width: 0; }
.s6e__name {
  margin: 0;
  font-family: var(--gala-font-ui);
  font-weight: 700;
  font-size: 1.125rem;
  color: var(--gala-tinta);
}
.s6e__handle {
  margin: 2px 0 0;
  font-family: var(--gala-font-money);
  font-weight: 500;
  font-size: 0.9375rem;
  color: var(--gala-muted);
}
.s6e__amount {
  display: flex;
  align-items: baseline;
  padding: 4px 0 2px;
}

.s6e__copyRow {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
  margin-top: 6px;

  :deep(.g-btn) { width: 100%; }
}

// ── QR card ──────────────────────────────────────────────────────────────
.s6e__qrRow {
  display: flex;
  gap: 16px;
  align-items: center;
  padding: 12px 2px;
}
// Placeholder QR: checkerboard made from a conic gradient
.s6e__qr {
  width: 128px;
  height: 128px;
  flex-shrink: 0;
  border-radius: 8px;
  background-color: #fff;
  background-image:
    repeating-conic-gradient(var(--gala-tinta) 0% 25%, transparent 0% 50%);
  background-size: 16px 16px;
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
}
.s6e__qrLabel {
  position: relative;
  background: var(--gala-papel);
  padding: 2px 6px;
  font-family: var(--gala-font-money);
  font-weight: 700;
  font-size: 0.6875rem;
  color: var(--gala-tinta);
  border-radius: 4px;
}
.s6e__qrText {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.s6e__qrMatch {
  margin: 0;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-family: var(--gala-font-ui);
  font-weight: 700;
  font-size: 0.9375rem;
  color: var(--gala-dahon-text);

  .ms { font-size: 18px; color: inherit; }
}
.s6e__qrName {
  margin: 0;
  font-family: var(--gala-font-money);
  font-weight: 600;
  font-size: 1rem;
  color: var(--gala-tinta);
  letter-spacing: 0.02em;
}
.s6e__qrSave {
  font-family: var(--gala-font-ui);
  font-weight: 700;
  font-size: 0.9375rem;
  color: var(--gala-dagat);
  text-decoration: none;
}

// ── Reference line inside GNote ──────────────────────────────────────────
.s6e__ref {
  font-family: var(--gala-font-money);
  font-weight: 600;
  color: var(--gala-tinta);
}

// ── Fixed footer ─────────────────────────────────────────────────────────
.s6e__footer {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  padding: 10px 20px 20px;
  background: var(--gala-papel);
  border-top: 1px solid var(--gala-card-border);

  :deep(.g-btn) { width: 100%; }
}
</style>
