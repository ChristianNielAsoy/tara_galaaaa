<template>
  <!-- Dev-only mirror of design/screens/1o.png.
       Organizer · member options sheet — role change, reminder, remove (blocked by balance). -->
  <main class="s1o">
    <!-- Faded members list behind the scrim -->
    <header class="s1o__top">
      <button type="button" class="s1o__back" aria-label="Back">
        <span class="ms" aria-hidden="true">arrow_back</span>
      </button>
      <h2 class="s1o__title">Members · 8</h2>
    </header>

    <div class="s1o__pad s1o__pad--spaced">
      <div class="s1o__listCard">
        <div class="s1o__row">
          <span class="s1o__avatar s1o__avatar--araw" aria-hidden="true">CR</span>
          <div class="s1o__rowText">
            <div class="s1o__nameRow">
              <span class="s1o__name">Carlo</span>
              <span class="s1o__roleTag s1o__roleTag--mem">Member</span>
            </div>
            <div class="s1o__status">Not yet</div>
          </div>
          <span class="s1o__amt s1o__amt--neg">−₱1,860</span>
        </div>
        <div class="s1o__row s1o__row--last">
          <span class="s1o__avatar s1o__avatar--muted" aria-hidden="true">EN</span>
          <div class="s1o__rowText">
            <div class="s1o__nameRow">
              <span class="s1o__name">Ena</span>
              <span class="s1o__roleTag s1o__roleTag--mem">Member</span>
            </div>
            <div class="s1o__status">Not yet</div>
          </div>
          <span class="s1o__amt s1o__amt--neg">−₱450</span>
        </div>
      </div>
    </div>

    <div class="s1o__scrim" aria-hidden="true"></div>

    <!-- Sheet -->
    <section class="s1o__sheet" role="dialog" aria-label="Member options for Carlo">
      <div class="s1o__grabber" aria-hidden="true"></div>

      <div class="s1o__sheetHead">
        <span class="s1o__avatar s1o__avatar--araw" aria-hidden="true">CR</span>
        <div>
          <div class="s1o__sheetName">Carlo</div>
          <div class="s1o__sheetSub">
            Owes <span class="s1o__owes">₱1,860</span> · to Bea
          </div>
        </div>
      </div>

      <div class="s1o__label">Role</div>
      <div class="s1o__chips">
        <button type="button" class="s1o__chip s1o__chip--active">Member</button>
        <button type="button" class="s1o__chip">Co-organizer</button>
        <button type="button" class="s1o__chip">Guest</button>
      </div>

      <div class="s1o__actions">
        <button type="button" class="s1o__act">
          <span class="ms" aria-hidden="true">notifications</span>
          Send a reminder
        </button>
        <button type="button" class="s1o__act s1o__act--danger">
          <span class="ms" aria-hidden="true">person_remove</span>
          Remove from trip
        </button>
      </div>

      <div class="s1o__warn">
        <span class="ms s1o__warnIcon" aria-hidden="true">block</span>
        <span class="s1o__warnText">
          Can’t remove Carlo while he owes ₱1,860. Settle first so everyone’s balance stays right.
        </span>
      </div>
    </section>
  </main>
</template>

<script setup lang="ts">
</script>

<style scoped lang="scss">
.s1o {
  background: var(--gala-papel);
  min-height: 100vh;
  color: var(--gala-tinta);
  font-family: var(--gala-font-ui);
  position: relative;
  overflow: hidden;
}

.s1o__top {
  padding: 8px 14px 0 12px;
  display: flex;
  align-items: center;
  gap: 6px;
  min-height: 48px;
}
.s1o__back {
  all: unset;
  width: 44px;
  height: 44px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  color: var(--gala-tinta);
  .ms { font-size: 24px; }
}
.s1o__title {
  margin: 0;
  flex: 1;
  font-weight: 700;
  font-size: 1rem;
}

.s1o__pad { margin: 0 20px; }
.s1o__pad--spaced { margin-top: 8px; }

.s1o__listCard {
  background: #fff;
  border: 1px solid #EAE2D2;
  border-radius: 14px;
  padding: 0 12px;
}
.s1o__row {
  display: flex;
  gap: 10px;
  align-items: center;
  padding: 10px 0;
  border-bottom: 1px solid #F1EADB;
}
.s1o__row--last { border-bottom: none; }

.s1o__avatar {
  width: 34px;
  height: 34px;
  flex: none;
  border-radius: 50%;
  font-weight: 700;
  font-size: 0.75rem;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}
.s1o__avatar--araw { background: var(--gala-araw); color: var(--gala-tinta); }
.s1o__avatar--muted { background: #E7DFCF; color: var(--gala-tinta); }

.s1o__rowText { flex: 1; min-width: 0; }
.s1o__nameRow { display: flex; gap: 6px; align-items: center; }
.s1o__name {
  font-weight: 600;
  font-size: 0.8125rem;
}
.s1o__roleTag {
  font-weight: 700;
  font-size: 0.75rem;
  padding: 3px 8px;
  border-radius: 99px;
  white-space: nowrap;
}
.s1o__roleTag--mem { background: #fff; color: var(--gala-tinta); border: 1px solid #D8CDB6; }
.s1o__status {
  font-weight: 500;
  font-size: 0.75rem;
  color: #6B6458;
}
.s1o__amt {
  font-family: var(--gala-font-mono);
  font-weight: 700;
  font-size: 0.75rem;
  font-variant-numeric: tabular-nums;
}
.s1o__amt--neg { color: #9E2F20; }

.s1o__scrim {
  position: absolute;
  inset: 0;
  background: rgba(34, 32, 28, 0.45);
}

// Sheet
.s1o__sheet {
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
.s1o__grabber {
  width: 40px;
  height: 4px;
  border-radius: 99px;
  background: #D8CDB6;
  margin: 0 auto 10px;
}
.s1o__sheetHead {
  padding: 0 20px;
  display: flex;
  gap: 10px;
  align-items: center;
}
.s1o__sheetName {
  font-weight: 700;
  font-size: 0.9375rem;
}
.s1o__sheetSub {
  font-weight: 500;
  font-size: 0.75rem;
  color: #6B6458;
}
.s1o__owes {
  font-family: var(--gala-font-mono);
  font-weight: 700;
  color: #9E2F20;
  font-variant-numeric: tabular-nums;
}

.s1o__label {
  padding: 14px 20px 8px;
  font-weight: 700;
  font-size: 0.75rem;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: #6B6458;
}
.s1o__chips {
  display: flex;
  gap: 6px;
  padding: 0 20px;
}
.s1o__chip {
  all: unset;
  box-sizing: border-box;
  background: #fff;
  border: 1px solid #D8CDB6;
  color: var(--gala-tinta);
  font-weight: 600;
  font-size: 0.75rem;
  min-height: 44px;
  padding: 0 13px;
  border-radius: 99px;
  cursor: pointer;
  white-space: nowrap;
  display: inline-flex;
  align-items: center;
  &:focus-visible { outline: 2px solid var(--gala-dagat); outline-offset: 2px; }
}
.s1o__chip--active {
  background: var(--gala-araw);
  border: 1.5px solid var(--gala-tinta);
  font-weight: 700;
}

.s1o__actions {
  margin: 12px 20px 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.s1o__act {
  all: unset;
  box-sizing: border-box;
  background: #fff;
  color: var(--gala-tinta);
  border: 1px solid #D8CDB6;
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
.s1o__act--danger {
  color: #9E2F20;
  opacity: 0.55;
  cursor: not-allowed;
}

.s1o__warn {
  margin: 10px 20px 0;
  padding: 10px 12px;
  border-radius: 12px;
  background: #F6DAD5;
  display: flex;
  gap: 8px;
  align-items: flex-start;
  font-weight: 500;
  font-size: 0.75rem;
  line-height: 1.45;
  color: #5A1B12;
}
.s1o__warnIcon {
  flex: none;
  margin-top: 1px;
  font-size: 18px;
  color: #9E2F20;
  font-variation-settings: 'FILL' 1;
}
.s1o__warnText { flex: 1; }
</style>
