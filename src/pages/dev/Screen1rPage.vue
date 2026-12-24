<template>
  <!-- Dev-only mirror of design/screens/1r.png.
       Archive or delete — archive is the default, delete is locked by open balances. -->
  <main class="s1r">
    <header class="s1r__top">
      <button type="button" class="s1r__back" aria-label="Back">
        <span class="ms" aria-hidden="true">arrow_back</span>
      </button>
      <h2 class="s1r__title">Archive or delete</h2>
    </header>

    <!-- Archive notable card -->
    <div class="s1r__pad s1r__pad--top">
      <div class="s1r__archive">
        <div class="s1r__archiveHead">
          <span class="ms s1r__archiveIco" aria-hidden="true">inventory_2</span>
          <span class="s1r__archiveT">Archive trip</span>
          <span class="s1r__rec">Recommended</span>
        </div>
        <div class="s1r__archiveBody">
          Read-only. The recap, photos and balances stay, and you can restore it any time.
        </div>
        <button type="button" class="s1r__archiveCta">
          <span class="ms" aria-hidden="true">inventory_2</span>
          Archive Siargao ’27
        </button>
      </div>
    </div>

    <!-- Delete section -->
    <div class="s1r__label">Delete for good</div>
    <div class="s1r__pad">
      <div class="s1r__card">
        <div class="s1r__row">
          <span class="ms s1r__icoDanger" aria-hidden="true">lock</span>
          <div class="s1r__rowText">
            <div class="s1r__rowT">Locked</div>
            <div class="s1r__rowS">2 transfers aren’t verified yet</div>
          </div>
        </div>
        <div class="s1r__row">
          <span class="ms s1r__icoMuted" aria-hidden="true">download</span>
          <div class="s1r__rowText">
            <div class="s1r__rowT">A backup is saved first</div>
            <div class="s1r__rowS">JSON + CSV, sent to the owner</div>
          </div>
        </div>
        <div class="s1r__row s1r__row--last">
          <span class="ms s1r__icoDanger" aria-hidden="true">warning</span>
          <div class="s1r__rowText">
            <div class="s1r__rowT">This can’t be undone</div>
            <div class="s1r__rowS">Everyone loses the recap</div>
          </div>
        </div>
      </div>
    </div>

    <!-- Info note -->
    <div class="s1r__note">
      <span class="ms s1r__noteIcon" aria-hidden="true">info</span>
      <span>Delete unlocks once every transfer is verified. You’ll type the trip name to confirm.</span>
    </div>

    <!-- Fixed footer -->
    <footer class="s1r__footer">
      <button type="button" class="s1r__delete">Delete trip</button>
    </footer>
  </main>
</template>

<script setup lang="ts">
</script>

<style scoped lang="scss">
.s1r {
  background: var(--gala-papel);
  min-height: 100vh;
  color: var(--gala-tinta);
  font-family: var(--gala-font-ui);
  position: relative;
  padding-bottom: 130px;
}

.s1r__top {
  padding: 8px 14px 0 12px;
  display: flex;
  align-items: center;
  gap: 6px;
  min-height: 48px;
}
.s1r__back {
  all: unset;
  width: 44px;
  height: 44px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  color: var(--gala-tinta);
  .ms { font-size: 24px; }
  &:focus-visible { outline: 2px solid var(--gala-dagat); outline-offset: 2px; border-radius: 6px; }
}
.s1r__title {
  margin: 0;
  flex: 1;
  font-weight: 700;
  font-size: 1rem;
}

.s1r__pad { margin: 0 20px; }
.s1r__pad--top { margin-top: 14px; }

// Archive notable card
.s1r__archive {
  background: #fff;
  border: 1.5px solid var(--gala-tinta);
  border-radius: 16px;
  box-shadow: 3px 3px 0 var(--gala-araw);
  padding: 14px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.s1r__archiveHead {
  display: flex;
  gap: 8px;
  align-items: center;
}
.s1r__archiveIco {
  font-size: 22px;
  color: var(--gala-tinta);
  font-variation-settings: 'FILL' 1;
}
.s1r__archiveT {
  font-weight: 700;
  font-size: 0.875rem;
  color: var(--gala-tinta);
}
.s1r__rec {
  font-weight: 700;
  font-size: 0.75rem;
  padding: 3px 8px;
  border-radius: 99px;
  background: #DDF0E4;
  color: #1F6B43;
  white-space: nowrap;
}
.s1r__archiveBody {
  font-weight: 500;
  font-size: 0.75rem;
  line-height: 1.45;
  color: #6B6458;
}
.s1r__archiveCta {
  all: unset;
  box-sizing: border-box;
  background: var(--gala-araw);
  color: var(--gala-tinta);
  border: 1.5px solid var(--gala-tinta);
  font-weight: 700;
  font-size: 0.8125rem;
  min-height: 44px;
  padding: 0 14px;
  border-radius: 12px;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  width: 100%;
  .ms { font-size: 18px; }
  &:focus-visible { outline: 2px solid var(--gala-dagat); outline-offset: 2px; }
}

.s1r__label {
  padding: 16px 20px 8px;
  font-weight: 700;
  font-size: 0.75rem;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: #6B6458;
}

.s1r__card {
  background: #fff;
  border: 1px solid #EAE2D2;
  border-radius: 14px;
  padding: 0 12px;
}
.s1r__row {
  display: flex;
  gap: 10px;
  align-items: center;
  padding: 10px 0;
  border-bottom: 1px solid #F1EADB;
}
.s1r__row--last { border-bottom: none; }
.s1r__rowText { flex: 1; min-width: 0; }
.s1r__rowT {
  font-weight: 600;
  font-size: 0.8125rem;
}
.s1r__rowS {
  font-weight: 500;
  font-size: 0.75rem;
  line-height: 1.35;
  color: #6B6458;
}
.s1r__icoDanger { font-size: 20px; color: #9E2F20; }
.s1r__icoMuted { font-size: 20px; color: #6B6458; }

.s1r__note {
  margin: 12px 20px 0;
  padding: 10px 12px;
  border-radius: 12px;
  background: #F1EADB;
  display: flex;
  gap: 8px;
  align-items: flex-start;
  font-weight: 500;
  font-size: 0.75rem;
  line-height: 1.45;
  color: #4A453D;
}
.s1r__noteIcon {
  flex: none;
  margin-top: 1px;
  font-size: 18px;
  color: #4A453D;
  font-variation-settings: 'FILL' 1;
}

.s1r__footer {
  position: absolute;
  left: 20px;
  right: 20px;
  bottom: 22px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.s1r__delete {
  all: unset;
  box-sizing: border-box;
  background: #fff;
  border: 1px solid #D8CDB6;
  color: #9E2F20;
  opacity: 0.55;
  cursor: not-allowed;
  font-weight: 700;
  font-size: 0.8125rem;
  min-height: 44px;
  padding: 0 14px;
  border-radius: 12px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  width: 100%;
}
</style>
