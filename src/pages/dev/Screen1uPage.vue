<template>
  <!-- Dev-only mirror of design/screens/1u.png.
       Organizer · upgrade a guest to member. View of 1o. -->
  <main class="s1u">
    <header class="s1u__top">
      <button type="button" class="s1u__close" aria-label="Close">
        <span class="ms" aria-hidden="true">close</span>
      </button>
      <h2 class="s1u__title">Make Tita Lorna a member</h2>
    </header>

    <!-- Guest card -->
    <div class="s1u__pad">
      <div class="s1u__card">
        <div class="s1u__row">
          <span class="s1u__avatar s1u__avatar--muted" aria-hidden="true">TL</span>
          <div class="s1u__rowText">
            <div class="s1u__name">Tita Lorna</div>
            <div class="s1u__sub">Guest · no account · via link</div>
          </div>
        </div>
      </div>
    </div>

    <!-- Before and after -->
    <div class="s1u__label">Before and after</div>
    <div class="s1u__pad">
      <div class="s1u__grid">
        <div class="s1u__ba">
          <div class="s1u__baLabel">GUEST</div>
          <div class="s1u__baBody">View plan<br>Claim items<br>Pay her share</div>
        </div>
        <div class="s1u__ba s1u__ba--member">
          <div class="s1u__baLabel">MEMBER</div>
          <div class="s1u__baBody">All of that, plus<br>Add expenses<br>Vote and chat</div>
        </div>
      </div>
    </div>

    <!-- Role -->
    <div class="s1u__label">Role</div>
    <div class="s1u__chips">
      <button type="button" class="s1u__chip s1u__chip--active">Member</button>
      <button type="button" class="s1u__chip">Co-organizer</button>
    </div>

    <!-- Info note -->
    <div class="s1u__note">
      <span class="ms s1u__noteIcon" aria-hidden="true">info</span>
      <span>She adds a phone or email to keep her trips. Her claimed items and balance move with her.</span>
    </div>

    <!-- Fixed footer -->
    <footer class="s1u__footer">
      <button type="button" class="s1u__cta">
        <span class="ms" aria-hidden="true">send</span>
        Send invite to upgrade
      </button>
    </footer>
  </main>
</template>

<script setup lang="ts">
</script>

<style scoped lang="scss">
.s1u {
  background: var(--gala-papel);
  min-height: 100vh;
  color: var(--gala-tinta);
  font-family: var(--gala-font-ui);
  position: relative;
  padding-bottom: 130px;
}

.s1u__top {
  padding: 8px 14px 0 12px;
  display: flex;
  align-items: center;
  gap: 6px;
  min-height: 48px;
}
.s1u__close {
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
.s1u__title {
  margin: 0;
  flex: 1;
  font-weight: 700;
  font-size: 1rem;
}

.s1u__pad { margin: 0 20px; }

.s1u__card {
  background: #fff;
  border: 1px solid #EAE2D2;
  border-radius: 14px;
  padding: 0 12px;
}
.s1u__row {
  display: flex;
  gap: 10px;
  align-items: center;
  padding: 10px 0;
}
.s1u__avatar {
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
.s1u__avatar--muted { background: #E7DFCF; color: var(--gala-tinta); }
.s1u__rowText { flex: 1; min-width: 0; }
.s1u__name {
  font-weight: 600;
  font-size: 0.8125rem;
}
.s1u__sub {
  font-weight: 500;
  font-size: 0.75rem;
  line-height: 1.35;
  color: #6B6458;
}

.s1u__label {
  padding: 16px 20px 8px;
  font-weight: 700;
  font-size: 0.75rem;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: #6B6458;
}

.s1u__grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
}
.s1u__ba {
  background: #fff;
  border: 1px solid #EAE2D2;
  border-radius: 14px;
  padding: 12px;
}
.s1u__ba--member {
  border: 1.5px solid var(--gala-tinta);
  box-shadow: 3px 3px 0 var(--gala-araw);
}
.s1u__baLabel {
  font-weight: 700;
  font-size: 0.75rem;
  color: #6B6458;
  margin-bottom: 6px;
}
.s1u__baBody {
  font-weight: 500;
  font-size: 0.75rem;
  line-height: 1.6;
  color: var(--gala-tinta);
}

.s1u__chips {
  display: flex;
  gap: 6px;
  padding: 0 20px;
}
.s1u__chip {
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
.s1u__chip--active {
  background: var(--gala-araw);
  border: 1.5px solid var(--gala-tinta);
  font-weight: 700;
}

.s1u__note {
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
.s1u__noteIcon {
  flex: none;
  margin-top: 1px;
  font-size: 18px;
  color: #4A453D;
  font-variation-settings: 'FILL' 1;
}

.s1u__footer {
  position: absolute;
  left: 20px;
  right: 20px;
  bottom: 22px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.s1u__cta {
  all: unset;
  box-sizing: border-box;
  background: var(--gala-tinta);
  color: var(--gala-papel);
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
  white-space: nowrap;
  width: 100%;
  .ms { font-size: 18px; }
  &:focus-visible { outline: 2px solid var(--gala-dagat); outline-offset: 2px; }
}
</style>
