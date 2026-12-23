<template>
  <q-dialog v-model="visible" persistent>
    <div
      class="pwa-sheet"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pwa-sheet-title"
    >
      <div class="pwa-sheet__handle" aria-hidden="true" />

      <h2 id="pwa-sheet-title" class="pwa-sheet__title">{{
        t('pwa.install.title')
      }}</h2>

      <!-- App info row -->
      <div class="pwa-sheet__app">
        <div class="pwa-sheet__icon" aria-hidden="true">G!</div>
        <div>
          <p class="pwa-sheet__app-name">{{ t('pwa.install.appInfo') }}</p>
          <p class="pwa-sheet__app-hint">{{ t('pwa.install.appHint') }}</p>
        </div>
      </div>

      <!-- Features list (card) -->
      <ul class="pwa-feats" role="list">
        <li class="pwa-feat">
          <span class="ms ms--sm pwa-feat__icon" aria-hidden="true"
            >cloud_off</span
          >
          <div>
            <p class="pwa-feat__title">{{ t('pwa.install.offline.title') }}</p>
            <p class="pwa-feat__hint">{{ t('pwa.install.offline.hint') }}</p>
          </div>
        </li>
        <li class="pwa-feat">
          <span class="ms ms--sm pwa-feat__icon" aria-hidden="true">bolt</span>
          <div>
            <p class="pwa-feat__title">{{
              t('pwa.install.shortcuts.title')
            }}</p>
            <p class="pwa-feat__hint">{{ t('pwa.install.shortcuts.hint') }}</p>
          </div>
        </li>
        <li class="pwa-feat">
          <span class="ms ms--sm pwa-feat__icon" aria-hidden="true"
            >notifications_active</span
          >
          <div>
            <p class="pwa-feat__title">{{
              t('pwa.install.reminders.title')
            }}</p>
            <p class="pwa-feat__hint">{{ t('pwa.install.reminders.hint') }}</p>
          </div>
        </li>
      </ul>

      <!-- Actions -->
      <button type="button" class="pwa-sheet__cta" @click="install">
        {{ t('pwa.install.cta') }}
      </button>
      <button type="button" class="pwa-sheet__dismiss" @click="dismiss">
        {{ t('pwa.install.later') }}
      </button>
    </div>
  </q-dialog>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()

const VISIT_KEY = 'gala_pwa_visits'
const SNOOZED_KEY = 'gala_pwa_snoozed'
const SNOOZE_DAYS = 7

const visible = ref(false)
// BeforeInstallPromptEvent is a browser API not yet in TypeScript's DOM lib
// eslint-disable-next-line @typescript-eslint/no-explicit-any
let deferredPrompt: any = null

function maybeShow(visits: number) {
  if (visits >= 2 && deferredPrompt) visible.value = true
}

onMounted(() => {
  // Don't show if snoozed recently
  const snoozed = localStorage.getItem(SNOOZED_KEY)
  if (snoozed) {
    const daysSince = (Date.now() - Number(snoozed)) / 86_400_000
    if (daysSince < SNOOZE_DAYS) return
  }

  const visits = Number(localStorage.getItem(VISIT_KEY) ?? 0) + 1
  localStorage.setItem(VISIT_KEY, String(visits))

  window.addEventListener('beforeinstallprompt', (e: Event) => {
    e.preventDefault() // stop the browser's native prompt
    deferredPrompt = e
    maybeShow(visits)
  })
})

async function install() {
  if (!deferredPrompt) {
    visible.value = false
    return
  }
  deferredPrompt.prompt()
  const { outcome } = await (
    deferredPrompt as { userChoice: Promise<{ outcome: string }> }
  ).userChoice
  deferredPrompt = null
  visible.value = false
  if (outcome === 'accepted') {
    // Reset visit tracking — the app is installed
    localStorage.removeItem(VISIT_KEY)
    localStorage.removeItem(SNOOZED_KEY)
  }
}

function dismiss() {
  localStorage.setItem(SNOOZED_KEY, String(Date.now()))
  visible.value = false
}

// Parent can call this after the first expense to trigger the prompt
function show() {
  if (deferredPrompt) visible.value = true
}

defineExpose({ show })
</script>

<style scoped lang="scss">
.pwa-sheet {
  width: 100%;
  border-radius: 22px !important;
  padding: 10px 20px calc(22px + env(safe-area-inset-bottom, 0px));
  background: var(--gala-papel);
  display: flex;
  flex-direction: column;
  gap: 14px;

  &__handle {
    width: 36px;
    height: 4px;
    border-radius: 2px;
    background: var(--gala-card-border);
    align-self: center;
    margin-bottom: 2px;
  }

  &__title {
    font-family: var(--gala-font-title);
    font-size: 1.375rem; // 22px
    font-weight: 800;
    letter-spacing: -0.02em;
    color: var(--gala-tinta);
    margin: 0;
  }

  // ── App info ───────────────────────────────────────────────────────────────

  &__app {
    display: flex;
    align-items: center;
    gap: 14px;
  }

  &__icon {
    width: 64px;
    height: 64px;
    flex-shrink: 0;
    border-radius: 16px;
    background: var(--gala-araw);
    border: 2px solid var(--gala-tinta);
    display: flex;
    align-items: center;
    justify-content: center;
    font-family: var(--gala-font-title);
    font-size: 1.625rem; // 26px
    font-weight: 800;
    color: var(--gala-tinta);
  }

  &__app-name {
    font-size: 0.75rem; // 12px
    font-weight: 500;
    color: var(--gala-tinta);
    margin: 0;
    line-height: 1.4;
  }

  &__app-hint {
    font-size: 0.75rem;
    font-weight: 500;
    color: var(--gala-muted);
    margin: 0;
    line-height: 1.4;
  }

  // ── CTA + dismiss ──────────────────────────────────────────────────────────

  &__cta {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 100%;
    min-height: 50px;
    padding: 0 20px;
    font-family: var(--gala-font-ui);
    font-size: 1rem;
    font-weight: 700;
    background: var(--gala-tinta);
    color: var(--gala-papel);
    border: none;
    border-radius: 12px;
    cursor: pointer;
    -webkit-tap-highlight-color: transparent;
    transition: opacity 0.15s;

    &:focus-visible {
      outline: 2px solid var(--gala-dagat);
      outline-offset: 3px;
    }
  }

  &__dismiss {
    align-self: center;
    font-family: var(--gala-font-ui);
    font-size: 0.8125rem; // 13px
    font-weight: 600;
    color: var(--gala-muted);
    background: none;
    border: none;
    cursor: pointer;
    padding: 10px 16px;
    min-height: 44px;
    -webkit-tap-highlight-color: transparent;

    &:focus-visible {
      outline: 2px solid var(--gala-dagat);
      outline-offset: 3px;
    }
  }
}

// ── Features card ──────────────────────────────────────────────────────────────

.pwa-feats {
  list-style: none;
  margin: 0;
  padding: 0 12px;
  background: #fff;
  border: 1px solid var(--gala-card-border);
  border-radius: 14px;
}

.pwa-feat {
  display: flex;
  gap: 10px;
  align-items: center;
  padding: 10px 0;

  & + & {
    border-top: 1px solid #f1eadb;
  }

  &__icon {
    color: var(--gala-dahon-text);
    flex-shrink: 0;
  }

  p {
    margin: 0;
  }

  &__title {
    font-size: 0.8125rem; // 13px
    font-weight: 600;
    color: var(--gala-tinta);
    line-height: 1.3;
  }

  &__hint {
    font-size: 0.75rem; // 12px
    font-weight: 500;
    color: var(--gala-muted);
    line-height: 1.35;
  }
}
</style>
