<template>
  <!-- Dev-only mirror of design/screens/3c.png.
       Stay & rides — Rooms tab. -->
  <main class="s3c">
    <!-- Lightweight top row -->
    <header class="s3c__top">
      <span class="ms" aria-hidden="true">arrow_back</span>
      <h1 class="s3c__title">Stay & rides</h1>
    </header>

    <!-- Tabs: Rooms / Rides -->
    <div class="s3c__pad s3c__pad--tabs">
      <GSegment
        v-model="tab"
        :options="tabs"
        aria-label="Stay type"
        variant="light"
      />
    </div>

    <!-- Lodging summary notable card -->
    <div class="s3c__pad s3c__pad--spaced">
      <div class="s3c__summary">
        <div class="s3c__summaryHead">
          <span class="s3c__summaryLabel">Kalinaw Villa · 4 nights</span>
          <span class="s3c__summaryAmt">₱32,000</span>
        </div>
        <p class="s3c__summarySub">Split by room size × nights stayed</p>
      </div>
    </div>

    <!-- Room cards -->
    <div class="s3c__pad s3c__rooms">
      <article class="s3c__room">
        <div class="s3c__roomHead">
          <span class="s3c__roomTitle">Room A · aircon, queen</span>
          <span class="s3c__roomAmt">₱12,000</span>
        </div>
        <div class="s3c__roomBody">
          <div class="s3c__avatars">
            <span class="s3c__av s3c__av--gold">BS</span>
            <span class="s3c__av s3c__av--green">JO</span>
            <button type="button" class="s3c__add" aria-label="Add person">
              <span class="ms" aria-hidden="true">add</span>
            </button>
          </div>
          <span class="s3c__each">₱6,000 each</span>
        </div>
      </article>

      <article class="s3c__room">
        <div class="s3c__roomHead">
          <span class="s3c__roomTitle">Room B · aircon, 2 singles</span>
          <span class="s3c__roomAmt">₱10,000</span>
        </div>
        <div class="s3c__roomBody">
          <div class="s3c__avatars">
            <span class="s3c__av s3c__av--blue">PI</span>
            <span class="s3c__av s3c__av--red">KT</span>
            <button type="button" class="s3c__add" aria-label="Add person">
              <span class="ms" aria-hidden="true">add</span>
            </button>
          </div>
          <span class="s3c__each">₱5,000 each</span>
        </div>
      </article>

      <article class="s3c__room">
        <div class="s3c__roomHead">
          <span class="s3c__roomTitle">Loft · fan, mattresses</span>
          <span class="s3c__roomAmt">₱10,000</span>
        </div>
        <div class="s3c__roomBody">
          <div class="s3c__avatars">
            <span class="s3c__av s3c__av--dark">MG</span>
            <span class="s3c__av s3c__av--blue">CR</span>
            <span class="s3c__av s3c__av--gold">RF</span>
            <span class="s3c__av s3c__av--green">EN</span>
            <button type="button" class="s3c__add" aria-label="Add person">
              <span class="ms" aria-hidden="true">add</span>
            </button>
          </div>
          <span class="s3c__each">Enzo 3 nights · ₱2,105</span>
        </div>
      </article>
    </div>

    <!-- Back-out rule note -->
    <div class="s3c__pad s3c__pad--spaced">
      <div class="s3c__rule">
        <span class="ms s3c__ruleIcon" aria-hidden="true">event_busy</span>
        <span class="s3c__ruleText">
          Back-out rule (agreed Feb 12): non-refundable costs stay with the person until a replacement is found.
        </span>
      </div>
    </div>

    <div class="s3c__footer" aria-hidden="true" />
  </main>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import GSegment from '@/components/g/GSegment.vue'

const tab = ref<'rooms' | 'rides'>('rooms')
const tabs = [
  { value: 'rooms', label: 'Rooms' },
  { value: 'rides', label: 'Rides' }
]
</script>

<style scoped lang="scss">
.s3c {
  background: var(--gala-papel);
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  color: var(--gala-tinta);
}

.s3c__top {
  padding: 12px 20px 0;
  display: flex;
  justify-content: flex-start;
  align-items: center;
  gap: 10px;

  .ms { font-size: 24px; color: var(--gala-tinta); }
}
.s3c__title {
  margin: 0;
  flex: 1;
  min-width: 0;
  font-family: var(--gala-font-ui);
  font-weight: 700;
  font-size: 0.9375rem;
  color: var(--gala-tinta);
}

.s3c__pad { padding: 0 20px; }
.s3c__pad--tabs { margin-top: 14px; }
.s3c__pad--spaced { margin-top: 12px; }

// Lodging summary notable card
.s3c__summary {
  background: #fff;
  border: 1.5px solid var(--gala-tinta);
  border-radius: 16px;
  box-shadow: 3px 3px 0 var(--gala-araw);
  padding: 14px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.s3c__summaryHead {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: 8px;
}
.s3c__summaryLabel {
  font-family: var(--gala-font-ui);
  font-weight: 700;
  font-size: 0.75rem;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--gala-muted);
}
.s3c__summaryAmt {
  font-family: var(--gala-font-mono);
  font-weight: 600;
  font-size: 0.8125rem;
  color: var(--gala-tinta);
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}
.s3c__summarySub {
  margin: 0;
  font-family: var(--gala-font-ui);
  font-weight: 500;
  font-size: 0.75rem;
  line-height: 1.4;
  color: var(--gala-muted);
}

// Room list
.s3c__rooms { margin-top: 12px; display: flex; flex-direction: column; gap: 8px; }
.s3c__room {
  background: #fff;
  border: 1px solid var(--gala-card-border);
  border-radius: 14px;
  padding: 10px 12px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.s3c__roomHead {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: 8px;
}
.s3c__roomTitle {
  font-family: var(--gala-font-ui);
  font-weight: 700;
  font-size: 0.8125rem;
  color: var(--gala-tinta);
}
.s3c__roomAmt {
  font-family: var(--gala-font-mono);
  font-weight: 600;
  font-size: 0.75rem;
  color: var(--gala-muted);
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}
.s3c__roomBody {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
}
.s3c__avatars {
  display: flex;
  gap: 4px;
  flex-wrap: wrap;
}
.s3c__av {
  width: 26px;
  height: 26px;
  flex: none;
  border-radius: 50%;
  color: #fff;
  font-family: var(--gala-font-ui);
  font-weight: 700;
  font-size: 0.5rem; // 8px
  display: flex;
  align-items: center;
  justify-content: center;
}
.s3c__av--gold { background: var(--gala-araw); color: var(--gala-tinta); }
.s3c__av--green { background: #267A4C; }
.s3c__av--blue { background: var(--gala-dagat); }
.s3c__av--red { background: var(--gala-jeep); }
.s3c__av--dark { background: var(--gala-tinta); }

.s3c__add {
  all: unset;
  box-sizing: border-box;
  width: 26px;
  height: 26px;
  border-radius: 50%;
  border: 1.5px dashed #D8CDB6;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;

  .ms { font-size: 14px; color: var(--gala-muted); }

  &:focus-visible {
    outline: 2px solid var(--gala-dagat);
    outline-offset: 2px;
  }
}

.s3c__each {
  font-family: var(--gala-font-ui);
  font-weight: 500;
  font-size: 0.75rem;
  line-height: 1.4;
  color: var(--gala-tinta);
}

// Back-out rule note
.s3c__rule {
  padding: 10px 12px;
  border-radius: 12px;
  background: #F1EADB;
  display: flex;
  gap: 8px;
  align-items: center;
  font-family: var(--gala-font-ui);
  font-weight: 500;
  font-size: 0.75rem;
  line-height: 1.4;
  color: #4A453D;
}
.s3c__ruleIcon { font-size: 18px; color: inherit; flex: none; }
.s3c__ruleText { flex: 1; min-width: 0; }

.s3c__footer { height: 80px; }
</style>
