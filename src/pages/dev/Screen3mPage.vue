<template>
  <!-- Dev-only mirror of design/screens/3m.png.
       Opening hours and event dates form. -->
  <main class="s3m">
    <GTopBar title="Hours & dates" back-action back-icon="close" back-label="Close">
      <template #action>
        <span class="s3m__placeChip">Café sa Daku</span>
      </template>
    </GTopBar>

    <!-- Tab segment: Place hours / Event dates -->
    <div class="s3m__pad">
      <div class="s3m__seg" role="tablist" aria-label="Hour type">
        <button
          type="button"
          role="tab"
          class="s3m__segBtn s3m__segBtn--on"
          :aria-selected="true"
        >Place hours</button>
        <button
          type="button"
          role="tab"
          class="s3m__segBtn"
          :aria-selected="false"
        >Event dates</button>
      </div>
    </div>

    <!-- OPEN section -->
    <GSectionLabel label="Open" />
    <div class="s3m__pad s3m__row">
      <div class="s3m__field">
        <label for="s3m-open" class="s3m__label">Opens</label>
        <input id="s3m-open" class="s3m__input" type="text" value="7:00 AM" />
      </div>
      <div class="s3m__field">
        <label for="s3m-close" class="s3m__label">Closes</label>
        <input id="s3m-close" class="s3m__input" type="text" value="5:00 PM" />
      </div>
    </div>
    <div class="s3m__pad s3m__row s3m__row--tight">
      <div class="s3m__field">
        <label for="s3m-last" class="s3m__label">Last order</label>
        <input id="s3m-last" class="s3m__input" type="text" value="4:30 PM" />
      </div>
      <div class="s3m__field">
        <label for="s3m-days" class="s3m__label">Days</label>
        <input id="s3m-days" class="s3m__input" type="text" value="Every day" />
      </div>
    </div>

    <!-- CLOSED ON -->
    <GSectionLabel label="Closed on">
      <template #action>
        <span class="s3m__addDate">Add a date</span>
      </template>
    </GSectionLabel>
    <div class="s3m__pad">
      <GListCard>
        <GRow title="Dec 25 and Jan 1" subtitle="Holidays">
          <template #avatar>
            <span class="ms s3m__closedIcon" aria-hidden="true">event_busy</span>
          </template>
          <template #right>
            <span class="ms s3m__dismiss" aria-hidden="true">close</span>
          </template>
        </GRow>
        <GRow title="Apr 5 · closes early" subtitle="Closes 12:00 NN">
          <template #avatar>
            <span class="ms s3m__closedIcon" aria-hidden="true">schedule</span>
          </template>
          <template #right>
            <span class="ms s3m__dismiss" aria-hidden="true">close</span>
          </template>
        </GRow>
      </GListCard>
    </div>

    <!-- Fit note -->
    <div class="s3m__pad s3m__pad--spaced">
      <div class="s3m__fit">
        <span class="ms s3m__fitIcon" aria-hidden="true">check_circle</span>
        <span class="s3m__fitText">
          You plan to arrive Apr 4, 9:00 AM. That’s inside the hours.
        </span>
      </div>
    </div>

    <!-- Reminders -->
    <GSectionLabel label="Tell the group before it closes" />
    <div class="s3m__pad s3m__reminders">
      <button type="button" class="s3m__rem">30 min</button>
      <button type="button" class="s3m__rem s3m__rem--on">1 hr</button>
      <button type="button" class="s3m__rem">2 hr</button>
    </div>

    <p class="s3m__source">
      From OpenStreetMap, edited by Bea on Mar 2. Not verified: check their page before you go.
    </p>

    <!-- Fixed footer: single big Save hours -->
    <footer class="s3m__footer">
      <button type="button" class="s3m__cta">Save hours</button>
    </footer>
  </main>
</template>

<script setup lang="ts">
import GTopBar from '@/components/g/GTopBar.vue'
import GSectionLabel from '@/components/g/GSectionLabel.vue'
import GListCard from '@/components/g/GListCard.vue'
import GRow from '@/components/g/GRow.vue'
</script>

<style scoped lang="scss">
.s3m {
  background: var(--gala-papel);
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  color: var(--gala-tinta);
  position: relative;
  padding-bottom: 110px;
}

.s3m__placeChip {
  font-family: var(--gala-font-ui);
  font-weight: 600;
  font-size: 0.75rem;
  padding: 5px 9px;
  border-radius: 99px;
  border: 1px solid #D8CDB6;
  color: var(--gala-tinta);
  white-space: nowrap;
}

.s3m__pad { padding: 0 20px; }
.s3m__pad--spaced { margin-top: 12px; }

// Segmented pill: Place hours / Event dates (two-button, inline because
// its visual is distinct from GSegment — flush outer border, split center)
.s3m__seg {
  display: flex;
  border-radius: 12px;
  overflow: hidden;
}
.s3m__segBtn {
  all: unset;
  box-sizing: border-box;
  flex: 1;
  min-height: 44px;
  font-family: var(--gala-font-ui);
  font-weight: 700;
  font-size: 0.75rem;
  color: var(--gala-tinta);
  background: #fff;
  border: 1px solid var(--gala-tinta);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;

  &:focus-visible {
    outline: 2px solid var(--gala-dagat);
    outline-offset: 2px;
  }
}
.s3m__segBtn--on {
  background: var(--gala-tinta);
  color: var(--gala-papel);
}

.s3m__row { display: flex; gap: 10px; }
.s3m__row--tight { margin-top: 10px; }
.s3m__field { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 4px; }

.s3m__label {
  font-family: var(--gala-font-ui);
  font-weight: 600;
  font-size: 0.75rem;
  color: var(--gala-muted);
}
.s3m__input {
  font-family: var(--gala-font-mono);
  font-weight: 600;
  font-size: 0.875rem;
  min-height: 44px;
  padding: 0 10px;
  border-radius: 12px;
  border: 1.5px solid var(--gala-tinta);
  background: #fff;
  color: var(--gala-tinta);
  box-sizing: border-box;
  width: 100%;

  &:focus-visible {
    outline: 2px solid var(--gala-dagat);
    outline-offset: 2px;
  }
}

.s3m__addDate {
  font-family: var(--gala-font-ui);
  font-weight: 600;
  font-size: 0.75rem;
  color: var(--gala-muted);
  text-transform: none;
  letter-spacing: 0;
}

.s3m__closedIcon { font-size: 20px; color: var(--gala-muted); }
.s3m__dismiss { font-size: 18px; color: var(--gala-muted); }

// Fit note
.s3m__fit {
  padding: 10px 12px;
  border-radius: 12px;
  background: #DDF0E4;
  display: flex;
  gap: 8px;
  align-items: center;
  font-family: var(--gala-font-ui);
  font-weight: 600;
  font-size: 0.75rem;
  line-height: 1.4;
  color: #1F6B43;
}
.s3m__fitIcon {
  font-size: 18px;
  color: #1F6B43;
  font-variation-settings: 'FILL' 1;
  flex: none;
}
.s3m__fitText { flex: 1; min-width: 0; }

// Reminder pills
.s3m__reminders { display: flex; gap: 6px; }
.s3m__rem {
  all: unset;
  box-sizing: border-box;
  background: #fff;
  border: 1px solid #D8CDB6;
  color: var(--gala-tinta);
  font-family: var(--gala-font-ui);
  font-weight: 600;
  font-size: 0.75rem;
  min-height: 44px;
  padding: 0 13px;
  border-radius: 99px;
  cursor: pointer;
  white-space: nowrap;
  display: inline-flex;
  align-items: center;

  &:focus-visible {
    outline: 2px solid var(--gala-dagat);
    outline-offset: 2px;
  }
}
.s3m__rem--on {
  background: var(--gala-araw);
  border: 1.5px solid var(--gala-tinta);
  font-weight: 700;
}

.s3m__source {
  margin: 10px 20px 0;
  font-family: var(--gala-font-ui);
  font-weight: 500;
  font-size: 0.75rem;
  line-height: 1.4;
  color: var(--gala-muted);
}

// Fixed footer (single CTA)
.s3m__footer {
  position: absolute;
  left: 20px;
  right: 20px;
  bottom: 22px;
}
.s3m__cta {
  all: unset;
  box-sizing: border-box;
  background: var(--gala-tinta);
  color: var(--gala-papel);
  font-family: var(--gala-font-ui);
  font-weight: 700;
  font-size: 0.9375rem; // 15px per design
  min-height: 50px;
  padding: 0 14px;
  border-radius: 12px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  cursor: pointer;
  text-align: center;

  &:focus-visible {
    outline: 2px solid var(--gala-dagat);
    outline-offset: 2px;
  }
}
</style>
