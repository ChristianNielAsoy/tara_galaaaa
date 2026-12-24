<template>
  <!-- Dev-only mirror of design/screens/0g.png. Hardcoded sample.
       Guest → account bottom-sheet overlay (shown AFTER the guest has paid or
       claimed items). Shows exactly what they'll keep + one-tap Google / email.
       "Stay as guest" never applies pressure. The dev page composes a dim
       backdrop over a faded trip title + the sheet on top. -->
  <main class="s0g">
    <div class="s0g__back" aria-hidden="true">
      <h1 class="s0g__title">SIARGAO<br />SUMMER '27</h1>
    </div>
    <div class="s0g__dim" aria-hidden="true" />

    <section class="s0g__sheet" role="dialog" aria-labelledby="s0g-h">
      <div class="s0g__grabber" aria-hidden="true" />

      <h2 id="s0g-h" class="s0g__h">Save your Gala history?</h2>
      <p class="s0g__sub">You've paid and claimed as a guest. Make it an account and keep:</p>

      <GListCard class="s0g__list">
        <div class="s0g__row">
          <span class="ms s0g__lead" aria-hidden="true">receipt_long</span>
          <div class="s0g__row-body">
            <div class="s0g__row-title">2 trips, 9 expenses</div>
            <div class="s0g__row-sub">All your shares &amp; claims</div>
          </div>
          <span class="ms s0g__tick" aria-hidden="true">check</span>
        </div>
        <div class="s0g__row">
          <span class="ms s0g__lead" aria-hidden="true">verified</span>
          <div class="s0g__row-body">
            <div class="s0g__row-title">Payment records</div>
            <div class="s0g__row-sub">₱980 paid to Bea, verified</div>
          </div>
          <span class="ms s0g__tick" aria-hidden="true">check</span>
        </div>
        <div class="s0g__row s0g__row--last">
          <span class="ms s0g__lead" aria-hidden="true">photo_library</span>
          <div class="s0g__row-body">
            <div class="s0g__row-title">Photos you uploaded</div>
            <div class="s0g__row-sub">14 photos</div>
          </div>
          <span class="ms s0g__tick" aria-hidden="true">check</span>
        </div>
      </GListCard>

      <GNote tone="info" icon="lock" class="s0g__note">
        Same name in the barkada. Nothing changes for your friends.
      </GNote>

      <div class="s0g__ctas">
        <GButton variant="dark" size="lg" block>Continue with Google</GButton>
        <GButton variant="outline" size="lg" block>Use email and password</GButton>
        <button type="button" class="s0g__stay">Stay as guest</button>
      </div>
    </section>
  </main>
</template>

<script setup lang="ts">
import GButton from '@/components/g/GButton.vue'
import GListCard from '@/components/g/GListCard.vue'
import GNote from '@/components/g/GNote.vue'
</script>

<style scoped lang="scss">
.s0g {
  background: var(--gala-papel);
  min-height: 100vh;
  color: var(--gala-tinta);
  font-family: var(--gala-font-ui);
  position: relative;
  overflow: hidden;
}

.s0g__back {
  padding: 22px 20px 0;
  opacity: 0.5;
}
.s0g__title {
  margin: 0;
  font-family: var(--gala-font-title);
  font-weight: 800;
  font-size: 2.5rem;
  line-height: 0.92;
  letter-spacing: -0.03em;
}

.s0g__dim {
  position: absolute;
  inset: 0;
  background: rgba(34, 32, 28, 0.45);
}

.s0g__sheet {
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

.s0g__grabber {
  width: 36px;
  height: 4px;
  border-radius: 2px;
  background: #D8CDB6;
  margin: 0 auto 12px;
}

.s0g__h {
  margin: 0;
  padding: 0 20px;
  font-family: var(--gala-font-title);
  font-weight: 800;
  font-size: 1.375rem;
  letter-spacing: -0.02em;
}

.s0g__sub {
  margin: 0;
  padding: 6px 20px 0;
  font-weight: 500;
  font-size: 0.75rem;
  line-height: 1.4;
  color: var(--gala-muted);
}

.s0g__list {
  margin: 14px 20px 0;
  padding: 0 12px;
}
.s0g__row {
  display: flex;
  gap: 10px;
  align-items: center;
  padding: 10px 0;
  border-bottom: 1px solid #F1EADB;

  &--last { border-bottom: 0; }
}
.s0g__lead {
  font-size: 20px;
  color: var(--gala-dahon-text);
  flex: none;
}
.s0g__row-body { flex: 1; min-width: 0; }
.s0g__row-title {
  font-weight: 600;
  font-size: 0.8125rem;
  color: var(--gala-tinta);
}
.s0g__row-sub {
  font-weight: 500;
  font-size: 0.75rem;
  line-height: 1.35;
  color: var(--gala-muted);
}
.s0g__tick {
  font-size: 18px;
  color: var(--gala-dahon-text);
  flex: none;
}

.s0g__note { margin: 12px 20px 0; }

.s0g__ctas {
  padding: 16px 20px 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
  align-items: center;
}
.s0g__stay {
  all: unset;
  min-height: 44px;
  text-align: center;
  font-weight: 600;
  font-size: 0.8125rem;
  color: var(--gala-muted);
  cursor: pointer;

  &:focus-visible {
    outline: 2px solid var(--gala-dagat);
    outline-offset: 2px;
    border-radius: 6px;
  }
}
</style>
