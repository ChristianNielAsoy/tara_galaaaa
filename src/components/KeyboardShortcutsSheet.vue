<template>
  <q-dialog v-model="visible">
    <q-card class="kbd-sheet" role="dialog" :aria-label="t('shortcuts.title')">
      <header class="kbd-sheet__head">
        <h2 class="kbd-sheet__title">{{ t('shortcuts.title') }}</h2>
        <button
          type="button"
          class="kbd-sheet__close"
          :aria-label="t('common.close')"
          @click="visible = false"
        >
          <span class="ms ms--sm" aria-hidden="true">close</span>
        </button>
      </header>

      <section v-for="group in groups" :key="group.titleKey" class="kbd-group">
        <h3 class="kbd-group__title">{{ t(group.titleKey) }}</h3>
        <ul class="kbd-list" role="list">
          <li v-for="row in group.rows" :key="row.labelKey" class="kbd-row">
            <span class="kbd-row__label">{{ t(row.labelKey) }}</span>
            <span class="kbd-row__keys" aria-hidden="true">
              <kbd v-for="(k, i) in row.keys" :key="i" class="kbd-key">{{
                k
              }}</kbd>
            </span>
          </li>
        </ul>
      </section>

      <p class="kbd-footnote">{{ t('shortcuts.hint') }}</p>
    </q-card>
  </q-dialog>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'

const props = defineProps<{ modelValue: boolean }>()
const emit = defineEmits<{ 'update:modelValue': [boolean] }>()

const { t } = useI18n()

const visible = computed({
  get: () => props.modelValue,
  set: v => emit('update:modelValue', v)
})

// Mac users see ⌘; everyone else sees Ctrl. Detect once at module load.
const isMac =
  typeof navigator !== 'undefined' &&
  /Mac|iPhone|iPad|iPod/.test(navigator.userAgent)
const MOD = isMac ? '⌘' : 'Ctrl'

const groups = [
  {
    titleKey: 'shortcuts.global',
    rows: [
      { labelKey: 'shortcuts.openPalette', keys: [MOD, 'K'] },
      { labelKey: 'shortcuts.toggleHelp', keys: [MOD, '/'] },
      { labelKey: 'shortcuts.closeSheet', keys: ['Esc'] },
      { labelKey: 'shortcuts.submitForm', keys: ['Enter'] }
    ]
  },
  {
    titleKey: 'shortcuts.navigation',
    rows: [
      { labelKey: 'nav.home', keys: [MOD, '1'] },
      { labelKey: 'nav.barkada', keys: [MOD, '2'] },
      { labelKey: 'nav.add', keys: [MOD, '3'] },
      { labelKey: 'nav.inbox', keys: [MOD, '4'] },
      { labelKey: 'nav.ako', keys: [MOD, '5'] }
    ]
  }
] as const
</script>

<style scoped lang="scss">
.kbd-sheet {
  border-radius: 22px !important;
  padding: 20px 24px 24px;
  background: var(--gala-papel);
  display: flex;
  flex-direction: column;
  gap: 18px;
  width: min(520px, calc(100vw - 32px));
  max-height: 85vh;
  overflow-y: auto;
}

.kbd-sheet__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.kbd-sheet__title {
  font-family: var(--gala-font-title);
  font-size: 1.25rem;
  font-weight: 800;
  color: var(--gala-tinta);
  margin: 0;
}

.kbd-sheet__close {
  width: 40px;
  height: 40px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: var(--gala-card-border);
  color: var(--gala-tinta);
  border: none;
  border-radius: 10px;
  cursor: pointer;

  &:focus-visible {
    outline: 2px solid var(--gala-dagat);
    outline-offset: 2px;
  }
}

.kbd-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.kbd-group__title {
  font-family: var(--gala-font-ui);
  font-size: 0.75rem;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: var(--gala-muted);
  margin: 0;
}

.kbd-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 4px;
  background: #fff;
  border: 1px solid var(--gala-card-border);
  border-radius: 12px;
  overflow: hidden;
}

.kbd-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 12px 14px;
  min-height: 44px;
  border-bottom: 1px solid var(--gala-card-border);

  &:last-child {
    border-bottom: none;
  }
}

.kbd-row__label {
  font-size: 0.9375rem;
  color: var(--gala-tinta);
}

.kbd-row__keys {
  display: inline-flex;
  gap: 4px;
}

.kbd-key {
  font-family: var(--gala-font-money);
  font-size: 0.75rem;
  font-weight: 700;
  padding: 3px 8px;
  min-width: 28px;
  min-height: 24px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: 1px solid var(--gala-card-border);
  border-bottom-width: 2px;
  border-radius: 6px;
  background: var(--gala-papel);
  color: var(--gala-tinta);
}

.kbd-footnote {
  font-size: 0.75rem;
  color: var(--gala-muted);
  margin: 0;
  text-align: center;
}
</style>
