<template>
  <!-- Linear 6-node stepper. Used by 2a, 3y, 4a, 7a only.
       done = black circle with white check
       current = yellow circle with van icon
       upcoming = empty circle + dashed connector
       Each node carries a sr-only "(done | current | upcoming)" label so
       screen readers hear the state alongside the stage name. -->
  <nav class="g-stepper" :aria-label="ariaLabel ?? 'Trip stage'">
    <ol class="g-stepper__list">
      <li
        v-for="(stage, i) in STAGES"
        :key="stage.key"
        class="g-stepper__item"
        :class="[`g-stepper__item--${state(stage.key)}`]"
      >
        <span class="g-stepper__row" aria-hidden="true">
          <span
            v-if="i !== 0"
            class="g-stepper__line g-stepper__line--left"
            :class="`g-stepper__line--${connector(STAGES[i - 1]!.key)}`"
          />
          <span class="g-stepper__dot">
            <span v-if="state(stage.key) === 'done'" class="ms" aria-hidden="true">check</span>
            <span v-else-if="state(stage.key) === 'current'" class="ms g-stepper__van" aria-hidden="true">directions_bus</span>
          </span>
          <span
            v-if="i !== STAGES.length - 1"
            class="g-stepper__line g-stepper__line--right"
            :class="`g-stepper__line--${connector(stage.key)}`"
          />
        </span>
        <span class="g-stepper__label">{{ stage.label }}</span>
        <span class="sr-only">({{ state(stage.key) }})</span>
      </li>
    </ol>
  </nav>
</template>

<script setup lang="ts">
type StageKey = 'decide' | 'plan' | 'collect' | 'go' | 'settle' | 'recap'
type NodeState = 'done' | 'current' | 'upcoming'

const props = defineProps<{
  current: StageKey
  ariaLabel?: string
}>()

const STAGES: ReadonlyArray<{ key: StageKey; label: string }> = [
  { key: 'decide',  label: 'Decide' },
  { key: 'plan',    label: 'Plan' },
  { key: 'collect', label: 'Collect' },
  { key: 'go',      label: 'Go' },
  { key: 'settle',  label: 'Settle' },
  { key: 'recap',   label: 'Recap' }
]

function state(key: StageKey): NodeState {
  const i = STAGES.findIndex(s => s.key === key)
  const c = STAGES.findIndex(s => s.key === props.current)
  if (i < c) return 'done'
  if (i === c) return 'current'
  return 'upcoming'
}

// A connector between node i and i+1 is "solid" if node i is done — i.e. the
// line into the current or into another done node. Otherwise dashed.
function connector(from: StageKey): 'solid' | 'dashed' {
  return state(from) === 'done' ? 'solid' : 'dashed'
}
</script>

<style scoped lang="scss">
.g-stepper {
  width: 100%;
}

.g-stepper__list {
  list-style: none;
  padding: 0;
  margin: 0;
  display: flex;
}

.g-stepper__item {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
}

.g-stepper__row {
  display: flex;
  align-items: center;
  width: 100%;
  min-height: 28px;
}

.g-stepper__dot {
  width: 28px;
  height: 28px;
  flex-shrink: 0;
  border-radius: 50%;
  display: inline-flex;
  align-items: center;
  justify-content: center;

  .ms { font-size: 18px; color: inherit; }
}

.g-stepper__line {
  flex: 1;
  height: 0;
  border-top-width: 2px;
  min-width: 0;
}
.g-stepper__line--solid  { border-top-style: solid;  border-top-color: var(--gala-tinta); }
.g-stepper__line--dashed { border-top-style: dashed; border-top-color: #D8CDB6; }

.g-stepper__label {
  font-family: var(--gala-font-ui);
  font-weight: 600;
  font-size: 0.75rem; // 12px
  color: var(--gala-muted);
  text-align: center;
  line-height: 1.2;
}

// Node states --------------------------------------------------------
.g-stepper__item--done .g-stepper__dot {
  background: var(--gala-tinta);
  color: #fff;
}
.g-stepper__item--done .g-stepper__label {
  color: var(--gala-tinta);
}

.g-stepper__item--current .g-stepper__dot {
  background: var(--gala-araw);
  color: var(--gala-tinta);
}
.g-stepper__item--current .g-stepper__label {
  color: var(--gala-tinta);
  font-weight: 700;
}
.g-stepper__van { font-variation-settings: 'FILL' 1; }

.g-stepper__item--upcoming .g-stepper__dot {
  background: transparent;
  border: 1.5px dashed #D8CDB6;
}

// sr-only helper (local, not global).
.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}
</style>
