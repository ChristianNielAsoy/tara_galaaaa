<template>
  <!-- Dev-only mirror of design/screens/5c.png. Trip chat. -->
  <main class="s5c">
    <header class="s5c__bar">
      <button type="button" class="s5c__back" aria-label="Back">
        <span class="ms" aria-hidden="true">arrow_back</span>
      </button>
      <div class="s5c__title">
        <h1 class="s5c__name">Siargao Summer '27</h1>
        <p class="s5c__meta">8 members · 3 online</p>
      </div>
      <button type="button" class="s5c__iconBtn" aria-label="Search">
        <span class="ms" aria-hidden="true">search</span>
      </button>
    </header>

    <div class="s5c__pad s5c__pad--spaced">
      <div class="s5c__seg">
        <button type="button" class="s5c__segBtn s5c__segBtn--active">Chat</button>
        <button type="button" class="s5c__segBtn">
          Activity
          <span class="s5c__badge">3</span>
        </button>
      </div>
    </div>

    <div class="s5c__pad s5c__pad--spaced">
      <div class="s5c__catchup">
        <div class="s5c__catchupHead">
          <span class="s5c__catchupLabel">What did I miss? · Since 6 PM</span>
          <a href="#" class="s5c__seeAll">See all</a>
        </div>
        <p class="s5c__catchupBody">
          Dinner Day 2 moved to Kermit (vote won). Pia added ₱2,480 lunch.
          Ferry time changed to 6:30 AM.
        </p>
      </div>
    </div>

    <!-- Chat scroll area -->
    <div class="s5c__scroll">
      <!-- Incoming from Joanna with thread -->
      <div class="s5c__msgGroup">
        <div class="s5c__bubbleRow">
          <div class="s5c__bubble s5c__bubble--in">
            Anong oras alis papuntang pier? 😅
          </div>
        </div>
        <div class="s5c__threadRow">
          <span class="s5c__avatar" style="background: #267A4C" aria-hidden="true">JO</span>
          <span class="s5c__reactChip">👀 2</span>
        </div>
        <a href="#" class="s5c__threadLink">
          <span class="ms s5c__threadIcon" aria-hidden="true">place</span>
          Thread · Guyam pier 9:00 · 4 replies
        </a>
      </div>

      <!-- Expense card -->
      <div class="s5c__msgGroup">
        <div class="s5c__expCard">
          <div class="s5c__expHead">
            <span class="s5c__expLabel">Expense · Pia paid</span>
            <span class="s5c__expAmt">₱2,480</span>
          </div>
          <p class="s5c__expName">Lunch sa Daku</p>
          <div class="s5c__expFoot">
            <span class="s5c__expShare">Your share <strong>₱354</strong></span>
            <button type="button" class="s5c__claimBtn">Claim items</button>
          </div>
        </div>
      </div>

      <!-- Outgoing dark bubble -->
      <div class="s5c__msgGroup s5c__msgGroup--right">
        <div class="s5c__bubble s5c__bubble--out">
          8:40 tayo, leave-by na sa Today 👆
        </div>
      </div>
    </div>

    <div class="s5c__composer">
      <button type="button" class="s5c__composerIcon" aria-label="Add">
        <span class="ms" aria-hidden="true">add</span>
      </button>
      <div class="s5c__composerInput">"ako nagbayad 500 sa tric…"</div>
      <button type="button" class="s5c__composerMic" aria-label="Voice message">
        <span class="ms" aria-hidden="true">mic</span>
      </button>
    </div>
  </main>
</template>

<script setup lang="ts">
</script>

<style scoped lang="scss">
.s5c {
  background: var(--gala-papel);
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  color: var(--gala-tinta);
}

.s5c__bar {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 20px 8px;
  border-bottom: 1px solid #F1EADB;
}
.s5c__back,
.s5c__iconBtn {
  all: unset;
  width: 44px; height: 44px;
  display: inline-flex; align-items: center; justify-content: center;
  cursor: pointer;
  .ms { font-size: 22px; }
}
.s5c__back { margin-left: -8px; }
.s5c__iconBtn { margin-right: -8px; }
.s5c__title { flex: 1; min-width: 0; }
.s5c__name {
  margin: 0;
  font-family: var(--gala-font-ui);
  font-weight: 700;
  font-size: 1.125rem;
}
.s5c__meta {
  margin: 2px 0 0;
  font-family: var(--gala-font-ui);
  font-weight: 500;
  font-size: 0.875rem;
  color: var(--gala-muted);
}

.s5c__pad { padding: 0 20px; }
.s5c__pad--spaced { margin-top: 12px; }

.s5c__seg {
  display: flex;
  background: #ECE6D8;
  border-radius: 999px;
  padding: 4px;
  gap: 4px;
}
.s5c__segBtn {
  all: unset;
  flex: 1;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  min-height: 44px;
  padding: 0 14px;
  border-radius: 999px;
  font-family: var(--gala-font-ui);
  font-weight: 700;
  font-size: 1rem;
  color: var(--gala-tinta);
  cursor: pointer;

  &--active {
    background: var(--gala-tinta);
    color: #fff;
  }

  &:focus-visible {
    outline: 2px solid var(--gala-dagat);
    outline-offset: 2px;
  }
}
.s5c__badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 24px;
  height: 24px;
  padding: 0 6px;
  border-radius: 999px;
  background: var(--gala-jeep);
  color: #fff;
  font-family: var(--gala-font-ui);
  font-weight: 700;
  font-size: 0.8125rem;
}

.s5c__catchup {
  padding: 14px 16px;
  background: #FDF0CC;
  border-radius: 12px;
}
.s5c__catchupHead {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  margin-bottom: 6px;
}
.s5c__catchupLabel {
  font-family: var(--gala-font-ui);
  font-weight: 700;
  font-size: 0.75rem;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--gala-warn-text);
}
.s5c__seeAll {
  font-family: var(--gala-font-ui);
  font-weight: 700;
  font-size: 0.875rem;
  color: var(--gala-warn-text);
  text-decoration: underline;
}
.s5c__catchupBody {
  margin: 0;
  font-family: var(--gala-font-ui);
  font-size: 0.9375rem;
  line-height: 1.4;
  color: var(--gala-tinta);
}

.s5c__scroll {
  flex: 1;
  padding: 16px 20px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.s5c__msgGroup {
  display: flex;
  flex-direction: column;
  gap: 8px;

  &--right { align-items: flex-end; }
}
.s5c__bubbleRow { display: flex; }
.s5c__bubble {
  max-width: 85%;
  padding: 12px 16px;
  font-family: var(--gala-font-ui);
  font-size: 0.9375rem;
  line-height: 1.4;

  &--in {
    background: #fff;
    color: var(--gala-tinta);
    border-radius: 18px 18px 18px 4px;
    border: 1px solid #EAE2D2;
  }
  &--out {
    background: var(--gala-tinta);
    color: #fff;
    border-radius: 18px 18px 4px 18px;
  }
}

.s5c__threadRow {
  display: flex;
  align-items: center;
  gap: 10px;
}
.s5c__avatar {
  flex-shrink: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  color: #fff;
  font-family: var(--gala-font-ui);
  font-weight: 800;
  font-size: 0.6875rem;
}
.s5c__reactChip {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 4px 10px;
  border-radius: 999px;
  background: #fff;
  border: 1px solid #EAE2D2;
  font-family: var(--gala-font-ui);
  font-weight: 600;
  font-size: 0.8125rem;
  color: var(--gala-tinta);
}
.s5c__threadLink {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-family: var(--gala-font-ui);
  font-weight: 700;
  font-size: 0.875rem;
  color: var(--gala-dagat);
  text-decoration: none;
}
.s5c__threadIcon { font-size: 16px; }

.s5c__expCard {
  padding: 14px 16px;
  background: #fff;
  border: 1.5px solid var(--gala-tinta);
  border-radius: 14px;
}
.s5c__expHead {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: 12px;
}
.s5c__expLabel {
  font-family: var(--gala-font-ui);
  font-weight: 700;
  font-size: 0.75rem;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--gala-muted);
}
.s5c__expAmt {
  font-family: var(--gala-font-money);
  font-weight: 700;
  font-size: 1rem;
  color: var(--gala-tinta);
  font-variant-numeric: tabular-nums;
}
.s5c__expName {
  margin: 6px 0 10px;
  font-family: var(--gala-font-ui);
  font-weight: 700;
  font-size: 1.0625rem;
}
.s5c__expFoot {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
}
.s5c__expShare {
  font-family: var(--gala-font-ui);
  font-size: 0.875rem;
  color: var(--gala-muted);
  strong { font-family: var(--gala-font-money); color: var(--gala-tinta); font-weight: 600; }
}
.s5c__claimBtn {
  all: unset;
  min-height: 36px;
  padding: 0 16px;
  background: #fff;
  border: 1px solid var(--gala-tinta);
  border-radius: 10px;
  font-family: var(--gala-font-ui);
  font-weight: 700;
  font-size: 0.875rem;
  color: var(--gala-tinta);
  cursor: pointer;
}

.s5c__composer {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 20px 12px;
  border-top: 1px solid #F1EADB;
  background: var(--gala-papel);
}
.s5c__composerIcon,
.s5c__composerMic {
  all: unset;
  width: 44px; height: 44px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  background: #fff;
  border: 1px solid #EAE2D2;
  cursor: pointer;
  .ms { font-size: 22px; color: var(--gala-tinta); }
}
.s5c__composerInput {
  flex: 1;
  min-height: 44px;
  padding: 10px 16px;
  background: #fff;
  border: 1px solid #EAE2D2;
  border-radius: 22px;
  font-family: var(--gala-font-ui);
  font-size: 0.9375rem;
  color: var(--gala-muted);
  display: flex;
  align-items: center;
}
</style>
