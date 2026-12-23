<template>
  <!--
    Screen 5ag. The + button in the composer opens this bottom sheet with
    the 6 quick-insert actions. Each is a 48px tap target with an icon and
    a label. The sheet closes after any pick — the caller runs the action.
    Voice note + poll are stubbed to a "Soon" toast in this phase; wired
    properly in later commits.
  -->
  <q-dialog
    :model-value="modelValue"
    position="bottom"
    @update:model-value="close"
  >
    <div class="plus-sheet" role="dialog" :aria-label="t('chat.plus.title')">
      <div class="plus-sheet__handle" aria-hidden="true" />

      <h2 class="plus-sheet__heading">{{ t('chat.plus.title') }}</h2>

      <div class="plus-sheet__grid" role="menu">
        <button
          type="button"
          class="plus-sheet__item"
          role="menuitem"
          @click="pick('expense')"
        >
          <span class="ms plus-sheet__icon" aria-hidden="true">payments</span>
          <span class="plus-sheet__label">{{ t('chat.plus.expense') }}</span>
        </button>

        <button
          type="button"
          class="plus-sheet__item"
          role="menuitem"
          @click="pick('poll')"
        >
          <span class="ms plus-sheet__icon" aria-hidden="true">bar_chart</span>
          <span class="plus-sheet__label">{{ t('chat.plus.poll') }}</span>
        </button>

        <button
          type="button"
          class="plus-sheet__item"
          role="menuitem"
          @click="pick('location')"
        >
          <span class="ms plus-sheet__icon" aria-hidden="true"
            >share_location</span
          >
          <span class="plus-sheet__label">{{ t('chat.plus.location') }}</span>
        </button>

        <button
          type="button"
          class="plus-sheet__item"
          role="menuitem"
          @click="pick('otw')"
        >
          <span class="ms plus-sheet__icon" aria-hidden="true"
            >directions_run</span
          >
          <span class="plus-sheet__label">{{ t('chat.plus.otw') }}</span>
        </button>

        <button
          type="button"
          class="plus-sheet__item"
          role="menuitem"
          @click="pick('photo')"
        >
          <span class="ms plus-sheet__icon" aria-hidden="true"
            >photo_camera</span
          >
          <span class="plus-sheet__label">{{ t('chat.plus.photo') }}</span>
        </button>

        <button
          type="button"
          class="plus-sheet__item"
          role="menuitem"
          @click="pick('voice')"
        >
          <span class="ms plus-sheet__icon" aria-hidden="true">mic</span>
          <span class="plus-sheet__label">{{ t('chat.plus.voice') }}</span>
        </button>
      </div>
    </div>
  </q-dialog>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n'

export type PlusAction =
  | 'expense'
  | 'poll'
  | 'location'
  | 'otw'
  | 'photo'
  | 'voice'

defineProps<{
  modelValue: boolean
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', v: boolean): void
  (e: 'pick', action: PlusAction): void
}>()

const { t } = useI18n()

function pick(action: PlusAction) {
  emit('pick', action)
  close(false)
}

function close(v: boolean) {
  emit('update:modelValue', v)
}
</script>

<style scoped lang="scss">
.plus-sheet {
  width: 100%;
  background: var(--gala-papel);
  border-radius: 22px 22px 0 0 !important;
  padding: 10px 20px calc(24px + env(safe-area-inset-bottom, 0px));
  display: flex;
  flex-direction: column;
  gap: 12px;
  max-width: 480px;
  margin: 0 auto;
}

.plus-sheet__handle {
  width: 36px;
  height: 4px;
  border-radius: 2px;
  background: var(--gala-card-border);
  align-self: center;
  margin-bottom: 2px;
  flex-shrink: 0;
}

.plus-sheet__heading {
  font-family: var(--gala-font-title);
  font-size: 1rem;
  font-weight: 700;
  color: var(--gala-tinta);
  margin: 0;
}

.plus-sheet__grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 10px;
  padding-bottom: 4px;
}

.plus-sheet__item {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 6px;
  min-height: 92px;
  padding: 12px 8px;
  background: #fff;
  border: 1px solid var(--gala-card-border);
  border-radius: 14px;
  font-family: var(--gala-font-ui);
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
  transition:
    transform 0.1s,
    border-color 0.1s;

  &:hover {
    border-color: var(--gala-tinta);
  }

  &:active {
    transform: scale(0.97);
  }

  &:focus-visible {
    outline: 2px solid var(--gala-dagat);
    outline-offset: 2px;
  }
}

.plus-sheet__icon {
  font-size: 26px !important;
  color: var(--gala-jeep);
}

.plus-sheet__label {
  font-size: 0.75rem;
  font-weight: 600;
  color: var(--gala-tinta);
  text-align: center;
  line-height: 1.2;
}

@media (prefers-reduced-motion: reduce) {
  .plus-sheet__item {
    transition: none;
  }
}
</style>
