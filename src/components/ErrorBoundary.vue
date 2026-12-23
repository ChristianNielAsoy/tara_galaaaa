<template>
  <template v-if="!caught">
    <slot />
  </template>

  <section
    v-else
    class="eb-page"
    role="alert"
    :aria-label="t('errorBoundary.title')"
  >
    <span class="ms ms--lg eb-page__icon" aria-hidden="true"
      >error_outline</span
    >
    <h1 class="eb-page__title">{{ t('errorBoundary.title') }}</h1>
    <p class="eb-page__body">{{ t('errorBoundary.body') }}</p>

    <div class="eb-page__actions">
      <button type="button" class="gala-btn gala-btn--primary" @click="retry">
        {{ t('errorBoundary.retry') }}
      </button>
      <a class="gala-btn gala-btn--outline" :href="reportHref">
        {{ t('errorBoundary.report') }}
      </a>
    </div>

    <details v-if="showDetails" class="eb-page__details">
      <summary>{{ t('errorBoundary.technical') }}</summary>
      <pre class="eb-page__trace">{{ errorText }}</pre>
    </details>
  </section>
</template>

<script setup lang="ts">
import { computed, onErrorCaptured, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRouter } from 'vue-router'

const { t } = useI18n()
const router = useRouter()

const caught = ref(false)
const lastError = ref<unknown>(null)

// Show the dev-mode-only stack trace. In production, users see the friendly
// screen without the noise; devs still get the stack in the console.
const showDetails = ref(import.meta.env?.DEV === true)

const errorText = computed(() => {
  const e = lastError.value
  if (!e) return ''
  if (e instanceof Error) return `${e.name}: ${e.message}\n${e.stack ?? ''}`
  try {
    return JSON.stringify(e, null, 2)
  } catch {
    return String(e)
  }
})

const reportHref = computed(() => {
  // Best-effort mailto. A real Sentry/GlitchTip link slots in here once 7c decides.
  const subject = encodeURIComponent('Gala — error report')
  const body = encodeURIComponent(
    `Path: ${window.location.pathname}\n\nWhat happened:\n\n\n---\n${errorText.value.slice(0, 1500)}`
  )
  return `mailto:support@gala.ph?subject=${subject}&body=${body}`
})

onErrorCaptured(err => {
  caught.value = true
  lastError.value = err
  // Always log so the stack reaches the browser console / Sentry once wired.
  console.error('[ErrorBoundary]', err)
  return false
})

async function retry() {
  caught.value = false
  lastError.value = null
  // Soft refresh the current route so stale state is rebuilt.
  await router.replace(router.currentRoute.value.fullPath)
}
</script>

<style scoped lang="scss">
.eb-page {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 14px;
  padding: 48px 24px calc(48px + env(safe-area-inset-bottom, 0px));
  text-align: center;
  background: var(--gala-papel);
  color: var(--gala-tinta);

  &__icon {
    color: var(--gala-jeep);
    font-size: 56px !important;
  }

  &__title {
    font-family: var(--gala-font-title);
    font-size: 1.5rem;
    font-weight: 800;
    margin: 0;
  }

  &__body {
    font-size: 0.9375rem;
    color: var(--gala-muted);
    max-width: 320px;
    margin: 0;
    line-height: 1.5;
  }

  &__actions {
    display: flex;
    flex-direction: column;
    gap: 10px;
    width: 100%;
    max-width: 300px;
    margin-top: 8px;

    .gala-btn {
      min-height: 48px;
      text-decoration: none;
      display: inline-flex;
      align-items: center;
      justify-content: center;
    }
  }

  &__details {
    width: 100%;
    max-width: 560px;
    margin-top: 12px;
    text-align: left;

    summary {
      font-size: 0.75rem;
      color: var(--gala-muted);
      cursor: pointer;
      min-height: 36px;
      display: inline-flex;
      align-items: center;
    }
  }

  &__trace {
    background: #fff;
    border: 1px solid var(--gala-card-border);
    border-radius: 8px;
    padding: 10px 12px;
    font-family: var(--gala-font-money);
    font-size: 0.75rem;
    color: var(--gala-tinta);
    max-height: 240px;
    overflow: auto;
    white-space: pre-wrap;
    word-break: break-word;
    margin: 6px 0 0;
  }
}
</style>
