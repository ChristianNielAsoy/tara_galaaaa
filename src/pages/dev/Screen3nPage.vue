<template>
  <!-- Dev-only mirror of design/screens/3n.png.
       Hours check — per-day comparison of planned arrival vs open hours. -->
  <main class="s3n">
    <GTopBar title="Hours check" back-action back-icon="arrow_back" back-label="Back">
      <template #action>
        <span class="s3n__dayChip">Day 3 · Apr 4</span>
      </template>
    </GTopBar>

    <!-- Summary note (araw tint) -->
    <div class="s3n__pad s3n__pad--top">
      <div class="s3n__note">
        <span class="ms s3n__noteIcon" aria-hidden="true">fact_check</span>
        <span class="s3n__noteText">
          <strong>2 stops</strong> need a look. Everything else is open when you get there.
        </span>
      </div>
    </div>

    <!-- Your day list -->
    <GSectionLabel label="Your day" />
    <div class="s3n__pad">
      <div class="s3n__list">
        <!-- Open / good -->
        <div class="s3n__stop">
          <div class="s3n__stopHead">
            <span class="s3n__stopTitle">Naked Island boat</span>
            <span class="s3n__hours">7:00 AM – 3:00 PM</span>
          </div>
          <div class="s3n__status s3n__status--ok">
            <span class="ms" aria-hidden="true">check_circle</span>
            Open · leave 8:30
          </div>
        </div>
        <!-- Warn -->
        <div class="s3n__stop">
          <div class="s3n__stopHead">
            <span class="s3n__stopTitle">Café sa Daku</span>
            <span class="s3n__hours">7:00 AM – 5:00 PM</span>
          </div>
          <div class="s3n__status s3n__status--warn">
            <span class="ms" aria-hidden="true">warning</span>
            Closes 5:00 · you arrive 4:45, 15 min left
          </div>
        </div>
        <!-- Block -->
        <div class="s3n__stop">
          <div class="s3n__stopHead">
            <span class="s3n__stopTitle">Sugba Lagoon</span>
            <span class="s3n__hours">closes 4:00 PM</span>
          </div>
          <div class="s3n__status s3n__status--block">
            <span class="ms" aria-hidden="true">block</span>
            Last boat 3:30 · you arrive 3:45
          </div>
        </div>
        <!-- Event ok -->
        <div class="s3n__stop">
          <div class="s3n__stopHead">
            <span class="s3n__stopTitle">Beach bonfire night</span>
            <span class="s3n__hours">Apr 4 · 7:00 – 10:00 PM</span>
          </div>
          <div class="s3n__status s3n__status--ok">
            <span class="ms" aria-hidden="true">check_circle</span>
            Event · gates close 9:00 PM
          </div>
        </div>
      </div>
    </div>

    <!-- Actions -->
    <div class="s3n__pad s3n__actions">
      <button type="button" class="s3n__act s3n__act--primary">Move Sugba earlier</button>
      <button type="button" class="s3n__act">Swap with Plan B</button>
      <button type="button" class="s3n__act">Ignore</button>
    </div>

    <!-- Info note -->
    <div class="s3n__pad s3n__pad--spaced">
      <div class="s3n__info">
        <span class="ms s3n__infoIcon" aria-hidden="true">info</span>
        <span class="s3n__infoText">
          Gala never changes a stop by itself. It flags it so the organizer decides.
        </span>
      </div>
    </div>

    <div class="s3n__footer" aria-hidden="true" />
  </main>
</template>

<script setup lang="ts">
import GTopBar from '@/components/g/GTopBar.vue'
import GSectionLabel from '@/components/g/GSectionLabel.vue'
</script>

<style scoped lang="scss">
.s3n {
  background: var(--gala-papel);
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  color: var(--gala-tinta);
}

.s3n__dayChip {
  font-family: var(--gala-font-ui);
  font-weight: 600;
  font-size: 0.75rem;
  padding: 5px 9px;
  border-radius: 99px;
  border: 1px solid #D8CDB6;
  white-space: nowrap;
  color: var(--gala-tinta);
}

.s3n__pad { padding: 0 20px; }
.s3n__pad--top { margin-top: 6px; }
.s3n__pad--spaced { margin-top: 12px; }

// Summary note (araw-dim)
.s3n__note {
  padding: 10px 12px;
  border-radius: 12px;
  background: #FDF0CC;
  display: flex;
  gap: 8px;
  align-items: flex-start;
  font-family: var(--gala-font-ui);
  font-weight: 500;
  font-size: 0.75rem;
  line-height: 1.45;
  color: #4A453D;
}
.s3n__noteIcon { flex: none; margin-top: 1px; font-size: 18px; color: inherit; }
.s3n__noteText { flex: 1; min-width: 0; strong { font-weight: 700; } }

// Stop list (inline — GListCard doesn't fit the two-row-per-stop pattern well)
.s3n__list {
  background: #fff;
  border: 1px solid var(--gala-card-border);
  border-radius: 14px;
  padding: 0 12px;
}
.s3n__stop {
  padding: 10px 0;
  display: flex;
  flex-direction: column;
  gap: 3px;

  & + .s3n__stop { border-top: 1px solid #F1EADB; }
}
.s3n__stopHead {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: 8px;
}
.s3n__stopTitle {
  font-family: var(--gala-font-ui);
  font-weight: 700;
  font-size: 0.8125rem;
  color: var(--gala-tinta);
}
.s3n__hours {
  font-family: var(--gala-font-mono);
  font-weight: 500;
  font-size: 0.75rem;
  color: var(--gala-muted);
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}

.s3n__status {
  display: flex;
  gap: 5px;
  align-items: center;
  font-family: var(--gala-font-ui);
  font-weight: 700;
  font-size: 0.75rem;
  line-height: 1.35;

  .ms {
    font-size: 15px;
    color: inherit;
    font-variation-settings: 'FILL' 1;
  }
}
.s3n__status--ok { color: #1F6B43; }
.s3n__status--warn { color: #7A5600; }
.s3n__status--block { color: #9E2F20; }

// Action pills
.s3n__actions {
  display: flex;
  gap: 6px;
  padding-top: 12px;
  flex-wrap: wrap;
}
.s3n__act {
  all: unset;
  box-sizing: border-box;
  background: #fff;
  color: var(--gala-tinta);
  border: 1px solid #D8CDB6;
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
.s3n__act--primary {
  background: var(--gala-araw);
  border: 1.5px solid var(--gala-tinta);
  font-weight: 700;
}

// Info note (tinta-dim tint)
.s3n__info {
  padding: 10px 12px;
  border-radius: 12px;
  background: #F1EADB;
  display: flex;
  gap: 8px;
  align-items: flex-start;
  font-family: var(--gala-font-ui);
  font-weight: 500;
  font-size: 0.75rem;
  line-height: 1.45;
  color: #4A453D;
}
.s3n__infoIcon { flex: none; margin-top: 1px; font-size: 18px; color: inherit; }
.s3n__infoText { flex: 1; min-width: 0; }

.s3n__footer { height: 80px; }
</style>
