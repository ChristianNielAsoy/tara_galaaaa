<template>
  <!-- Time-gutter itinerary timeline used by 3a (Itinerary with legs).
       Pairs N stop cards with N-1 leg connectors (each leg sits between
       two stops). The time gutter on the left runs the full column. -->
  <ol class="iti" :aria-label="ariaLabel ?? 'Itinerary'">
    <template v-for="(stop, i) in stops" :key="`stop-${i}`">
      <li class="iti__item iti__item--stop">
        <span class="iti__time">{{ stop.time }}</span>
        <article class="iti__stop">
          <header class="iti__stopHead">
            <h3 class="iti__stopTitle">{{ stop.title }}</h3>
            <button
              v-if="stop.hasMenu"
              type="button"
              class="iti__menuBtn"
              :aria-label="`${stop.title} · more`"
              @click="emit('stop-menu', i)"
            >
              <span class="ms" aria-hidden="true">more_horiz</span>
            </button>
          </header>
          <p v-if="stop.subtitle" class="iti__stopSub">{{ stop.subtitle }}</p>
          <p
            v-if="stop.status"
            class="iti__stopStatus"
            :class="`iti__stopStatus--${stop.statusTone ?? 'open'}`"
          >{{ stop.status }}</p>
          <p v-if="stop.warning" class="iti__stopWarn">{{ stop.warning }}</p>
        </article>
      </li>

      <li
        v-if="i < stops.length - 1 && legs[i]"
        :key="`leg-${i}`"
        class="iti__item iti__item--leg"
        aria-hidden="false"
      >
        <span class="iti__dotcol" aria-hidden="true" />
        <div class="iti__leg">
          <span class="ms iti__legIcon" aria-hidden="true">{{ legs[i]!.icon }}</span>
          <span class="iti__legText">{{ legs[i]!.text }}</span>
        </div>
      </li>
    </template>
  </ol>
</template>

<script setup lang="ts">
export type ItineraryStop = {
  time: string
  title: string
  subtitle?: string
  status?: string
  statusTone?: 'open' | 'warn'
  warning?: string
  hasMenu?: boolean
}
export type ItineraryLeg = {
  icon: string
  text: string
}

defineProps<{
  stops: ItineraryStop[]
  legs: ItineraryLeg[]
  ariaLabel?: string
}>()

const emit = defineEmits<{ 'stop-menu': [number] }>()
</script>

<style scoped lang="scss">
.iti {
  list-style: none;
  padding: 0;
  margin: 0;
  display: flex;
  flex-direction: column;
}

.iti__item {
  display: grid;
  grid-template-columns: 60px 1fr;
  align-items: start;
  column-gap: 10px;
}

.iti__item--leg { min-height: 48px; }

// ── Time gutter ──────────────────────────────────────────────────────────
.iti__time {
  padding-top: 14px;
  font-family: var(--gala-font-money); // IBM Plex Mono aligns the colon
  font-weight: 600;
  font-size: 0.9375rem;
  color: var(--gala-muted);
  text-align: left;
  padding-left: 6px;
}

// ── Stop card ────────────────────────────────────────────────────────────
.iti__stop {
  background: #fff;
  border: 1px solid var(--gala-card-border);
  border-radius: 14px;
  padding: 12px 14px;
  margin: 6px 0;
}
.iti__stopHead {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 10px;
}
.iti__stopTitle {
  margin: 0;
  font-family: var(--gala-font-ui);
  font-weight: 700;
  font-size: 1.0625rem;
  color: var(--gala-tinta);
  line-height: 1.2;
}
.iti__stopSub {
  margin: 2px 0 0;
  font-family: var(--gala-font-ui);
  font-size: 0.875rem;
  color: var(--gala-muted);
}
.iti__stopStatus {
  margin: 4px 0 0;
  font-family: var(--gala-font-ui);
  font-weight: 500;
  font-size: 0.875rem;
  line-height: 1.35;
}
.iti__stopStatus--open {
  // "Open 6:00 AM – 4:00 PM" uses dahon-text (AA on white).
  // Keep the second half (meta like "you arrive 9:00") in muted.
  color: var(--gala-dahon-text);
}
.iti__stopStatus--warn {
  color: var(--gala-danger-text);
}
.iti__stopWarn {
  margin: 4px 0 0;
  font-family: var(--gala-font-ui);
  font-weight: 500;
  font-size: 0.875rem;
  line-height: 1.35;
  color: var(--gala-danger-text);
}
.iti__menuBtn {
  all: unset;
  width: 32px;
  height: 32px;
  border-radius: 8px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: var(--gala-muted);
  cursor: pointer;
  flex-shrink: 0;
  -webkit-tap-highlight-color: transparent;

  &:focus-visible {
    outline: 2px solid var(--gala-dagat);
    outline-offset: 2px;
  }
  .ms { font-size: 20px; }
}

// ── Leg (connector between two stops) ─────────────────────────────────────
.iti__dotcol {
  // Vertical dashed column in the time-gutter space.
  display: block;
  width: 2px;
  margin-left: 18px;
  height: 100%;
  min-height: 32px;
  background-image: linear-gradient(
    to bottom,
    var(--gala-icon-grey) 0 4px,
    transparent 4px 10px
  );
  background-size: 2px 10px;
  background-repeat: repeat-y;
}
.iti__leg {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 2px;
  font-family: var(--gala-font-ui);
  font-weight: 500;
  font-size: 0.875rem;
  color: var(--gala-muted);
}
.iti__legIcon {
  flex-shrink: 0;
  font-size: 22px;
  color: var(--gala-tinta);
}
.iti__legText { line-height: 1.35; }
</style>
