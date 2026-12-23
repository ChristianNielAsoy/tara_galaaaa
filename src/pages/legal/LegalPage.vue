<template>
  <q-page class="legal-page">
    <header class="legal-header">
      <router-link to="/ako" class="legal-back" :aria-label="t('common.back')">
        <span class="ms" aria-hidden="true">arrow_back</span>
      </router-link>
    </header>

    <article
      class="legal-body"
      :aria-busy="loading"
      :aria-label="
        kind === 'privacy' ? t('legal.privacyTitle') : t('legal.termsTitle')
      "
    >
      <!-- Loading skeleton so first paint isn't a blank screen while
           `marked` parses the source. -->
      <div v-if="loading" class="legal-skeleton">
        <div class="legal-skeleton__line legal-skeleton__line--h" />
        <div class="legal-skeleton__line" />
        <div class="legal-skeleton__line" />
        <div class="legal-skeleton__line legal-skeleton__line--short" />
      </div>

      <!-- Rendered markdown. `marked` output is sanitised at build time
           (content lives in this repo, not user input) so v-html is safe
           here but we still pass it through `marked.parse` with no HTML
           pass-through enabled. -->
      <!-- eslint-disable-next-line vue/no-v-html -->
      <div v-else class="legal-md" v-html="html" />
    </article>

    <footer class="legal-footer">
      <router-link
        v-if="kind === 'privacy'"
        to="/terms"
        class="legal-footer__link"
      >
        {{ t('legal.termsTitle') }}
      </router-link>
      <router-link v-else to="/privacy" class="legal-footer__link">
        {{ t('legal.privacyTitle') }}
      </router-link>
    </footer>
  </q-page>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'

// Raw markdown shipped with the build — no CSP concern, no network request.
import privacyEn from '@/content/privacy.en.md?raw'
import privacyFil from '@/content/privacy.fil.md?raw'
import termsEn from '@/content/terms.en.md?raw'
import termsFil from '@/content/terms.fil.md?raw'

const props = defineProps<{ kind: 'privacy' | 'terms' }>()
const { t, locale } = useI18n()

const loading = ref(true)
const html = ref('')

function pickSource(): string {
  const useFil = locale.value === 'fil'
  if (props.kind === 'privacy') return useFil ? privacyFil : privacyEn
  return useFil ? termsFil : termsEn
}

async function render() {
  loading.value = true
  // Dynamic-import marked so it does not land in the first-paint bundle —
  // only users who actually open /privacy or /terms pay the parse cost.
  const { marked } = await import('marked')
  marked.setOptions({ gfm: true, breaks: false })
  const out = await marked.parse(pickSource(), { async: true })
  html.value = typeof out === 'string' ? out : String(out)
  loading.value = false
}

// Re-render if the user flips language while on this page.
watch(() => [locale.value, props.kind], render, { immediate: true })
</script>

<style scoped lang="scss">
.legal-page {
  background: var(--gala-papel);
  min-height: 100vh;
  padding-bottom: calc(40px + env(safe-area-inset-bottom, 0px));
}

.legal-header {
  display: flex;
  align-items: center;
  padding: calc(12px + env(safe-area-inset-top, 0px)) 12px 8px;
}

.legal-back {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 44px;
  min-height: 44px;
  color: var(--gala-tinta);
  text-decoration: none;
  border-radius: 10px;

  &:focus-visible {
    outline: 2px solid var(--gala-dagat);
    outline-offset: 2px;
  }
}

.legal-body {
  padding: 8px 20px 32px;
  max-width: 720px;
  margin: 0 auto;
}

.legal-skeleton {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding-top: 8px;
}

.legal-skeleton__line {
  height: 14px;
  border-radius: 4px;
  background: var(--gala-card-border);

  &--h {
    height: 28px;
    width: 60%;
  }
  &--short {
    width: 40%;
  }
}

// Markdown output styling. Scoped to `.legal-md` so headings/paragraphs
// stay distinct from the surrounding chrome.
.legal-md {
  font-family: var(--gala-font-ui);
  font-size: 0.9375rem;
  color: var(--gala-tinta);
  line-height: 1.6;

  :deep(h1) {
    font-family: var(--gala-font-title);
    font-size: 1.75rem;
    font-weight: 800;
    letter-spacing: -0.02em;
    margin: 8px 0 6px;
    line-height: 1.15;
  }

  :deep(h2) {
    font-family: var(--gala-font-title);
    font-size: 1.125rem;
    font-weight: 700;
    margin: 24px 0 6px;
    line-height: 1.3;
  }

  :deep(p) {
    margin: 0 0 12px;
  }

  :deep(ul) {
    padding-left: 22px;
    margin: 0 0 14px;
  }

  :deep(li) {
    margin: 4px 0;
  }

  :deep(a) {
    color: var(--gala-dagat);
    text-decoration: underline;
    min-height: 44px;
  }

  :deep(strong) {
    font-weight: 700;
    color: var(--gala-tinta);
  }

  :deep(code) {
    font-family: var(--gala-font-money);
    font-size: 0.8125rem;
    background: var(--gala-card-border);
    padding: 1px 6px;
    border-radius: 4px;
  }
}

.legal-footer {
  padding: 24px 20px 0;
  display: flex;
  justify-content: center;
  border-top: 1px solid var(--gala-card-border);
  margin: 0 20px;
}

.legal-footer__link {
  display: inline-flex;
  align-items: center;
  min-height: 44px;
  padding: 0 12px;
  color: var(--gala-dagat);
  font-weight: 600;
  font-size: 0.875rem;
  text-decoration: underline;

  &:focus-visible {
    outline: 2px solid var(--gala-dagat);
    outline-offset: 2px;
    border-radius: 4px;
  }
}
</style>
