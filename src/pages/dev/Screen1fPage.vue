<template>
  <!-- Dev-only mirror of design/screens/1f.png.
       Invite — link, QR, role. Shown as a full-screen sheet with a fixed footer. -->
  <main class="s1f">
    <header class="s1f__top">
      <button type="button" class="s1f__close" aria-label="Close">
        <span class="ms" aria-hidden="true">close</span>
      </button>
      <span class="s1f__title">Invite to Siargao</span>
    </header>

    <!-- QR card -->
    <div class="s1f__pad s1f__pad--qr">
      <div class="s1f__qr">
        <div class="s1f__qrPic" aria-hidden="true">
          <span class="s1f__qrLogo">G!</span>
        </div>
        <span class="s1f__qrUrl">gala.app/j/SRG27-tropa</span>
      </div>
    </div>

    <!-- Join as -->
    <div class="s1f__label">Join as</div>
    <div class="s1f__chips">
      <button type="button" class="s1f__chip s1f__chip--active">Member</button>
      <button type="button" class="s1f__chip">Co-organizer</button>
      <button type="button" class="s1f__chip">Guest (no account)</button>
    </div>

    <!-- Link preview -->
    <div class="s1f__label">Link preview in chats</div>
    <div class="s1f__pad">
      <div class="s1f__preview">
        <div class="s1f__cover" aria-hidden="true">cover</div>
        <div class="s1f__previewBody">
          <div class="s1f__previewT">Siargao Summer ’27 · Gala</div>
          <div class="s1f__previewS">Apr 2–6 · 5 going · ≈ ₱14,800/head</div>
        </div>
      </div>
    </div>

    <!-- Expires row -->
    <div class="s1f__pad s1f__pad--spaced">
      <div class="s1f__card">
        <div class="s1f__row">
          <span class="ms s1f__icoMuted" aria-hidden="true">timer</span>
          <div class="s1f__rowText">
            <div class="s1f__rowT">Link expires</div>
            <div class="s1f__rowS">After the trip starts</div>
          </div>
          <span class="s1f__toggle" role="switch" aria-checked="true" aria-label="Link expires toggle">
            <span class="s1f__thumb" />
          </span>
        </div>
      </div>
    </div>

    <!-- Footer -->
    <footer class="s1f__footer">
      <button type="button" class="s1f__share">Share to Messenger</button>
      <button type="button" class="s1f__copy">Copy link</button>
      <button type="button" class="s1f__draft">Not ready? Share the plan as a draft first</button>
    </footer>
  </main>
</template>

<script setup lang="ts">
</script>

<style scoped lang="scss">
.s1f {
  background: var(--gala-papel);
  min-height: 100vh;
  position: relative;
  color: var(--gala-tinta);
  font-family: var(--gala-font-ui);
  padding-bottom: 180px;
}

.s1f__top {
  padding: 12px 20px 0;
  display: flex;
  align-items: center;
  gap: 10px;
}
.s1f__close {
  all: unset;
  min-width: 44px;
  min-height: 44px;
  display: inline-flex;
  align-items: center;
  justify-content: flex-start;
  cursor: pointer;
  .ms { font-size: 24px; color: var(--gala-tinta); }
  &:focus-visible { outline: 2px solid var(--gala-dagat); outline-offset: 2px; border-radius: 6px; }
}
.s1f__title {
  flex: 1;
  font-weight: 700;
  font-size: 0.9375rem;
  color: var(--gala-tinta);
}

.s1f__pad { margin: 0 20px; }
.s1f__pad--qr { margin-top: 18px; }
.s1f__pad--spaced { margin-top: 12px; }

// QR card
.s1f__qr {
  background: #fff;
  border: 1.5px solid var(--gala-tinta);
  border-radius: 16px;
  padding: 12px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
}
.s1f__qrPic {
  width: 110px;
  height: 110px;
  border-radius: 12px;
  background: repeating-conic-gradient(var(--gala-tinta) 0 25%, #fff 0 50%) 0 0 / 14px 14px;
  display: flex;
  align-items: center;
  justify-content: center;
}
.s1f__qrLogo {
  width: 44px;
  height: 44px;
  border-radius: 12px;
  background: var(--gala-araw);
  border: 2px solid var(--gala-tinta);
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: var(--gala-font-title);
  font-weight: 800;
  font-size: 1.25rem;
  color: var(--gala-tinta);
}
.s1f__qrUrl {
  font-family: var(--gala-font-mono);
  font-weight: 600;
  font-size: 0.75rem;
  color: var(--gala-tinta);
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}

.s1f__label {
  padding: 16px 20px 8px;
  font-weight: 700;
  font-size: 0.75rem;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: #6B6458;
}

.s1f__chips {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  padding: 0 20px;
}
.s1f__chip {
  all: unset;
  box-sizing: border-box;
  font-weight: 600;
  font-size: 0.75rem;
  padding: 7px 12px;
  border-radius: 99px;
  white-space: nowrap;
  background: #fff;
  border: 1px solid #D8CDB6;
  min-height: 32px;
  display: inline-flex;
  align-items: center;
  cursor: pointer;
  color: var(--gala-tinta);

  &:focus-visible { outline: 2px solid var(--gala-dagat); outline-offset: 2px; }
}
.s1f__chip--active {
  font-weight: 700;
  background: var(--gala-araw);
  border: 1.5px solid var(--gala-tinta);
}

// Link preview
.s1f__preview {
  background: #fff;
  border: 1px solid #EAE2D2;
  border-radius: 12px;
  overflow: hidden;
}
.s1f__cover {
  height: 50px;
  background: repeating-linear-gradient(135deg, #E7DFCF 0 6px, #F1EADB 6px 12px);
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: var(--gala-font-mono);
  font-weight: 500;
  font-size: 0.5625rem;
  color: #6B6458;
}
.s1f__previewBody { padding: 10px 12px; }
.s1f__previewT {
  font-weight: 700;
  font-size: 0.8125rem;
  color: var(--gala-tinta);
}
.s1f__previewS {
  font-weight: 500;
  font-size: 0.75rem;
  line-height: 1.4;
  color: #6B6458;
}

// Expires card + toggle
.s1f__card {
  background: #fff;
  border: 1px solid #EAE2D2;
  border-radius: 14px;
  padding: 0 12px;
}
.s1f__row {
  display: flex;
  gap: 10px;
  align-items: center;
  padding: 10px 0;
  min-height: 44px;
}
.s1f__icoMuted {
  font-size: 20px;
  color: #6B6458;
}
.s1f__rowText { flex: 1; min-width: 0; }
.s1f__rowT {
  font-weight: 600;
  font-size: 0.8125rem;
  color: var(--gala-tinta);
}
.s1f__rowS {
  font-weight: 500;
  font-size: 0.75rem;
  line-height: 1.35;
  color: #6B6458;
}
.s1f__toggle {
  flex: none;
  width: 38px;
  height: 22px;
  border-radius: 99px;
  background: var(--gala-tinta);
  position: relative;
  display: inline-block;
}
.s1f__thumb {
  position: absolute;
  right: 3px;
  top: 3px;
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background: var(--gala-araw);
}

// Footer
.s1f__footer {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  padding: 12px 20px 14px;
  background: linear-gradient(transparent, var(--gala-papel) 22%);
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.s1f__share,
.s1f__copy,
.s1f__draft {
  all: unset;
  box-sizing: border-box;
  text-align: center;
  padding: 13px 0;
  border-radius: 14px;
  cursor: pointer;
  min-height: 44px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: var(--gala-font-ui);
  font-weight: 700;
  font-size: 0.9375rem;

  &:focus-visible { outline: 2px solid var(--gala-dagat); outline-offset: 2px; }
}
.s1f__share {
  background: var(--gala-tinta);
  color: var(--gala-papel);
}
.s1f__copy {
  background: #fff;
  border: 1px solid #D8CDB6;
  color: var(--gala-tinta);
}
.s1f__draft {
  color: var(--gala-dagat);
  font-size: 0.8125rem;
  font-weight: 700;
}
</style>
