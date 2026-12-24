<template>
  <!-- Dev-only mirror of design/screens/6ac.png. Proof upload failed. -->
  <main class="s6ac">
    <header class="s6ac__bar">
      <button type="button" class="s6ac__close" aria-label="Close">
        <span class="ms" aria-hidden="true">close</span>
      </button>
      <h1 class="s6ac__title">Pay Bea</h1>
      <span class="s6ac__tagChip">Ambagan</span>
    </header>

    <div class="s6ac__pad s6ac__pad--spaced">
      <GHeroCard>
        <div class="s6ac__amtRow">
          <span class="s6ac__amtLabel">Amount</span>
          <span class="s6ac__amtValue">₱1,500</span>
        </div>
        <p class="s6ac__amtSub">GCash · 0917 ••• 2210 · Name on QR: BEA S.</p>
      </GHeroCard>
    </div>

    <div class="s6ac__pad s6ac__pad--spaced">
      <div class="s6ac__error" role="alert">
        <span class="ms s6ac__errorIcon" aria-hidden="true">cloud_off</span>
        <p class="s6ac__errorBody">
          <strong>Couldn't send your proof.</strong>
          There's no signal right now.
        </p>
      </div>
    </div>

    <div class="s6ac__pad s6ac__pad--spaced">
      <div class="s6ac__file">
        <span class="s6ac__fileIcon" aria-hidden="true">
          <span class="ms">image</span>
        </span>
        <div class="s6ac__fileMeta">
          <p class="s6ac__fileName">gcash-receipt.jpg</p>
          <p class="s6ac__fileSub">Saved on this phone · 1.2 MB</p>
        </div>
        <span class="s6ac__waiting">Waiting</span>
      </div>
    </div>

    <div class="s6ac__pad s6ac__pad--spaced">
      <GNote tone="info" icon="info">
        Your payment isn't lost. Bea sees "marked paid" only after the proof arrives.
        Gala retries when you're back online.
      </GNote>
    </div>

    <div class="s6ac__footer">
      <GButton variant="dark" icon-left="refresh" class="s6ac__cta">Try again</GButton>
      <div class="s6ac__footRow">
        <GButton variant="outline" class="s6ac__footBtn">Send later</GButton>
        <GButton variant="outline" icon-left="chat" class="s6ac__footBtn">Message Bea</GButton>
      </div>
    </div>
  </main>
</template>

<script setup lang="ts">
import GHeroCard from '@/components/g/GHeroCard.vue'
import GNote from '@/components/g/GNote.vue'
import GButton from '@/components/g/GButton.vue'
</script>

<style scoped lang="scss">
.s6ac {
  background: var(--gala-papel);
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  color: var(--gala-tinta);
  padding-bottom: 200px;
}

.s6ac__bar {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 16px;
}
.s6ac__close {
  all: unset;
  width: 32px; height: 32px;
  display: inline-flex; align-items: center; justify-content: center;
  cursor: pointer;
  .ms { font-size: 22px; }
}
.s6ac__title {
  margin: 0;
  flex: 1;
  font-family: var(--gala-font-ui);
  font-weight: 700;
  font-size: 1rem;
}
.s6ac__tagChip {
  padding: 4px 10px;
  border-radius: 999px;
  border: 1px solid #D8CDB6;
  font-family: var(--gala-font-ui);
  font-weight: 600;
  font-size: 0.75rem;
}

.s6ac__pad { padding: 0 20px; }
.s6ac__pad--spaced { margin-top: 12px; }

.s6ac__amtRow {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: 10px;
}
.s6ac__amtLabel {
  font-family: var(--gala-font-ui);
  font-weight: 500;
  font-size: 1rem;
  color: var(--gala-tinta);
}
.s6ac__amtValue {
  font-family: var(--gala-font-title);
  font-weight: 800;
  font-size: 1.75rem;
  letter-spacing: -0.02em;
  color: var(--gala-tinta);
}
.s6ac__amtSub {
  margin: 4px 0 0;
  font-family: var(--gala-font-ui);
  font-size: 0.875rem;
  color: var(--gala-muted);
}

.s6ac__error {
  background: #F6DAD5;
  border-radius: 12px;
  padding: 12px 14px;
  display: flex;
  align-items: flex-start;
  gap: 10px;
}
.s6ac__errorIcon { font-size: 18px; color: var(--gala-danger-text); margin-top: 2px; }
.s6ac__errorBody {
  margin: 0;
  font-family: var(--gala-font-ui);
  font-size: 0.9375rem;
  line-height: 1.4;
  color: var(--gala-tinta);
  strong { font-weight: 700; color: var(--gala-danger-text); }
}

.s6ac__file {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 14px;
  background: #fff;
  border-radius: 14px;
  border: 1px solid #ECE2CD;
}
.s6ac__fileIcon {
  width: 36px; height: 36px;
  border-radius: 8px;
  background: var(--gala-canvas);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  .ms { font-size: 22px; color: var(--gala-muted); }
}
.s6ac__fileMeta { flex: 1; min-width: 0; }
.s6ac__fileName {
  margin: 0;
  font-family: var(--gala-font-ui);
  font-weight: 700;
  font-size: 0.9375rem;
  color: var(--gala-tinta);
}
.s6ac__fileSub {
  margin: 2px 0 0;
  font-family: var(--gala-font-ui);
  font-size: 0.8125rem;
  color: var(--gala-muted);
}
.s6ac__waiting {
  padding: 4px 10px;
  border-radius: 999px;
  background: #FDF0CC;
  font-family: var(--gala-font-ui);
  font-weight: 600;
  font-size: 0.75rem;
  color: var(--gala-warn-text);
}

.s6ac__footer {
  position: fixed;
  left: 0; right: 0; bottom: 0;
  padding: 10px 20px 16px;
  background: var(--gala-papel);
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.s6ac__cta { width: 100%; }
.s6ac__footRow { display: flex; gap: 10px; }
.s6ac__footBtn { flex: 1; }
</style>
