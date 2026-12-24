<template>
  <!-- Dev-only mirror of design/screens/1n.png.
       Organizer · members list with join requests on top. -->
  <main class="s1n">
    <!-- Top row -->
    <header class="s1n__top">
      <button type="button" class="s1n__back" aria-label="Back">
        <span class="ms" aria-hidden="true">arrow_back</span>
      </button>
      <h2 class="s1n__title">Members · 8</h2>
      <button type="button" class="s1n__invite">
        <span class="ms" aria-hidden="true">person_add</span>
        Invite
      </button>
    </header>

    <!-- Join requests section label -->
    <div class="s1n__label">
      <span>Want to join · 3</span>
      <span class="s1n__labelMeta">from the SRG27 link</span>
    </div>

    <!-- Join requests card -->
    <div class="s1n__pad">
      <div class="s1n__card">
        <div class="s1n__req">
          <span class="s1n__avatar s1n__avatar--dagat" aria-hidden="true">DR</span>
          <div class="s1n__reqText">
            <div class="s1n__reqName">Dani R.</div>
            <div class="s1n__reqSub">Friend of Joanna</div>
          </div>
          <button type="button" class="s1n__sq s1n__sq--decline" aria-label="Decline Dani R.">
            <span class="ms" aria-hidden="true">close</span>
          </button>
          <button type="button" class="s1n__sq s1n__sq--approve" aria-label="Approve Dani R.">
            <span class="ms" aria-hidden="true">check</span>
          </button>
        </div>
        <div class="s1n__req">
          <span class="s1n__avatar s1n__avatar--dahon" aria-hidden="true">MT</span>
          <div class="s1n__reqText">
            <div class="s1n__reqName">Mika T.</div>
            <div class="s1n__reqSub">Asked on Tue</div>
          </div>
          <button type="button" class="s1n__sq s1n__sq--decline" aria-label="Decline Mika T.">
            <span class="ms" aria-hidden="true">close</span>
          </button>
          <button type="button" class="s1n__sq s1n__sq--approve" aria-label="Approve Mika T.">
            <span class="ms" aria-hidden="true">check</span>
          </button>
        </div>
        <div class="s1n__req s1n__req--last">
          <span class="s1n__avatar s1n__avatar--muted" aria-hidden="true">JY</span>
          <div class="s1n__reqText">
            <div class="s1n__reqName">Jay</div>
            <div class="s1n__reqSub s1n__reqSub--warn">Unknown link · check first</div>
          </div>
          <button type="button" class="s1n__sq s1n__sq--decline" aria-label="Decline Jay">
            <span class="ms" aria-hidden="true">close</span>
          </button>
          <button type="button" class="s1n__sq s1n__sq--approve" aria-label="Approve Jay">
            <span class="ms" aria-hidden="true">check</span>
          </button>
        </div>
      </div>
    </div>

    <!-- People label -->
    <div class="s1n__label s1n__label--spaced">
      <span>People</span>
      <span class="s1n__labelMeta">8 going</span>
    </div>

    <!-- Filter chips -->
    <div class="s1n__chips">
      <button type="button" class="s1n__chip s1n__chip--active">All</button>
      <button type="button" class="s1n__chip">Owe money</button>
      <button type="button" class="s1n__chip">Guests</button>
    </div>

    <!-- People card -->
    <div class="s1n__pad">
      <div class="s1n__card">
        <div class="s1n__person">
          <span class="s1n__avatar s1n__avatar--jeep" aria-hidden="true">BS</span>
          <div class="s1n__personText">
            <div class="s1n__nameRow">
              <span class="s1n__name">Bea</span>
              <span class="s1n__roleTag s1n__roleTag--owner">Owner</span>
            </div>
            <div class="s1n__status">Paid · verified</div>
          </div>
          <span class="s1n__amt s1n__amt--pos">+₱1,860</span>
        </div>
        <div class="s1n__person">
          <span class="s1n__avatar s1n__avatar--dahon" aria-hidden="true">PI</span>
          <div class="s1n__personText">
            <div class="s1n__nameRow">
              <span class="s1n__name">Pia</span>
              <span class="s1n__roleTag s1n__roleTag--co">Co-organizer</span>
            </div>
            <div class="s1n__status">Paid · verified</div>
          </div>
        </div>
        <div class="s1n__person">
          <span class="s1n__avatar s1n__avatar--araw" aria-hidden="true">CR</span>
          <div class="s1n__personText">
            <div class="s1n__nameRow">
              <span class="s1n__name">Carlo</span>
              <span class="s1n__roleTag s1n__roleTag--mem">Member</span>
            </div>
            <div class="s1n__status">Not yet · reminded Fri</div>
          </div>
          <span class="s1n__amt s1n__amt--neg">−₱1,860</span>
        </div>
        <div class="s1n__person s1n__person--last">
          <span class="s1n__avatar s1n__avatar--muted" aria-hidden="true">TL</span>
          <div class="s1n__personText">
            <div class="s1n__nameRow">
              <span class="s1n__name">Tita Lorna</span>
              <span class="s1n__roleTag s1n__roleTag--guest">Guest</span>
            </div>
            <div class="s1n__status">View, claim, pay</div>
          </div>
        </div>
      </div>
    </div>
  </main>
</template>

<script setup lang="ts">
</script>

<style scoped lang="scss">
.s1n {
  background: var(--gala-papel);
  min-height: 100vh;
  color: var(--gala-tinta);
  font-family: var(--gala-font-ui);
  padding-bottom: 32px;
}

.s1n__top {
  padding: 8px 14px 0 12px;
  display: flex;
  align-items: center;
  gap: 6px;
  min-height: 48px;
}
.s1n__back {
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
.s1n__title {
  margin: 0;
  flex: 1;
  font-weight: 700;
  font-size: 1rem;
  color: var(--gala-tinta);
}
.s1n__invite {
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
  gap: 6px;
  white-space: nowrap;
  .ms { font-size: 18px; }
  &:focus-visible { outline: 2px solid var(--gala-dagat); outline-offset: 2px; }
}

.s1n__label {
  padding: 6px 20px 8px;
  font-weight: 700;
  font-size: 0.75rem;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: #6B6458;
  display: flex;
  justify-content: space-between;
  align-items: baseline;
}
.s1n__label--spaced { padding-top: 16px; }
.s1n__labelMeta {
  font-weight: 600;
  text-transform: none;
  letter-spacing: 0;
  color: #6B6458;
}

.s1n__pad { margin: 0 20px; }

.s1n__card {
  background: #fff;
  border: 1px solid #EAE2D2;
  border-radius: 14px;
  padding: 0 12px;
}

// Join requests
.s1n__req {
  display: flex;
  gap: 10px;
  align-items: center;
  padding: 10px 0;
  border-bottom: 1px solid #F1EADB;
}
.s1n__req--last { border-bottom: none; }
.s1n__reqText { flex: 1; min-width: 0; }
.s1n__reqName {
  font-weight: 600;
  font-size: 0.8125rem;
  color: var(--gala-tinta);
}
.s1n__reqSub {
  font-weight: 500;
  font-size: 0.75rem;
  line-height: 1.35;
  color: #6B6458;
}
.s1n__reqSub--warn { color: #7A5600; }

.s1n__sq {
  all: unset;
  width: 44px;
  height: 44px;
  flex: none;
  border-radius: 12px;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  .ms { font-size: 22px; }
  &:focus-visible { outline: 2px solid var(--gala-dagat); outline-offset: 2px; }
}
.s1n__sq--decline {
  background: #fff;
  color: var(--gala-tinta);
  border: 1px solid #D8CDB6;
}
.s1n__sq--approve {
  background: var(--gala-tinta);
  color: var(--gala-papel);
}

// Avatars
.s1n__avatar {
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
.s1n__avatar--dagat { background: var(--gala-dagat); color: #fff; }
.s1n__avatar--dahon { background: #267A4C; color: #fff; }
.s1n__avatar--jeep { background: var(--gala-jeep); color: #fff; }
.s1n__avatar--araw { background: var(--gala-araw); color: var(--gala-tinta); }
.s1n__avatar--muted { background: #E7DFCF; color: var(--gala-tinta); }

// Filter chips
.s1n__chips {
  display: flex;
  gap: 6px;
  padding: 0 20px 8px;
}
.s1n__chip {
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
.s1n__chip--active {
  background: var(--gala-araw);
  border: 1.5px solid var(--gala-tinta);
  font-weight: 700;
}

// People
.s1n__person {
  display: flex;
  gap: 10px;
  align-items: center;
  padding: 10px 0;
  border-bottom: 1px solid #F1EADB;
}
.s1n__person--last { border-bottom: none; }
.s1n__personText { flex: 1; min-width: 0; }
.s1n__nameRow {
  display: flex;
  gap: 6px;
  align-items: center;
}
.s1n__name {
  font-weight: 600;
  font-size: 0.8125rem;
  color: var(--gala-tinta);
}
.s1n__roleTag {
  font-weight: 700;
  font-size: 0.75rem;
  padding: 3px 8px;
  border-radius: 99px;
  white-space: nowrap;
}
.s1n__roleTag--owner { background: var(--gala-tinta); color: var(--gala-papel); }
.s1n__roleTag--co { background: var(--gala-araw); color: var(--gala-tinta); }
.s1n__roleTag--mem { background: #fff; color: var(--gala-tinta); border: 1px solid #D8CDB6; }
.s1n__roleTag--guest { background: #F1EADB; color: #4A453D; }

.s1n__status {
  font-weight: 500;
  font-size: 0.75rem;
  color: #6B6458;
}
.s1n__amt {
  font-family: var(--gala-font-mono);
  font-weight: 700;
  font-size: 0.75rem;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}
.s1n__amt--pos { color: #1F6B43; }
.s1n__amt--neg { color: #9E2F20; }
</style>
