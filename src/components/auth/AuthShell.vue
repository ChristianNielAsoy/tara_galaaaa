<template>
  <!-- Auth-screen shell shared by 0a, 0i, 0j, 0k, 0l, 0m.
       Yellow Gala! header + language toggle + tagline/title, then a rounded
       white sheet for the form. Each screen passes its own form via the default
       slot and its own tagline via the `tagline` prop (or #tagline slot). Form
       styling (.auth-tabs .auth-field .auth-input .auth-link .auth-rule
       .auth-oauth .auth-terms) is provided here with :deep() so the pages
       stay body-only. -->
  <main class="auth">
    <header class="auth__head" :class="{ 'auth__head--compact': compactHead }">
      <div class="auth__brand">
        <div class="auth__wordmark" aria-label="Gala">
          Gala<span class="auth__bang">!</span>
        </div>
        <button
          type="button"
          class="auth__lang"
          aria-label="Language: Taglish"
        >
          <span class="ms" aria-hidden="true">translate</span>
          <span>Taglish</span>
        </button>
      </div>
      <div v-if="hasTagline" class="auth__tagline">
        <slot name="tagline">
          <p :class="taglineClass">{{ tagline }}</p>
        </slot>
      </div>
    </header>

    <section class="auth__sheet">
      <slot />
    </section>
  </main>
</template>

<script setup lang="ts">
import { computed, useSlots } from 'vue'

const props = withDefaults(
  defineProps<{
    tagline?: string
    taglineSize?: 'lg' | 'sm'
    compactHead?: boolean
  }>(),
  { tagline: '', taglineSize: 'lg', compactHead: false }
)

const slots = useSlots()
const hasTagline = computed(() => !!(props.tagline || slots.tagline))
const taglineClass = computed(() =>
  props.taglineSize === 'sm' ? 'auth__tagline-text auth__tagline-text--sm' : 'auth__tagline-text'
)
</script>

<style scoped lang="scss">
.auth {
  background: var(--gala-papel);
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  color: var(--gala-tinta);
  font-family: var(--gala-font-ui);
}

.auth__head {
  background: var(--gala-araw);
  padding-bottom: 40px;
  color: var(--gala-tinta);
}
.auth__head--compact { padding-bottom: 28px; }

.auth__brand {
  padding: 18px 28px 0;
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 12px;
}

.auth__wordmark {
  font-family: var(--gala-font-title);
  font-weight: 800;
  font-size: 4rem;
  line-height: 0.8;
  letter-spacing: -0.05em;
}
.auth__bang { color: var(--gala-jeep); }

.auth__lang {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  min-height: 44px;
  padding: 0 12px;
  border-radius: 99px;
  border: 1.5px solid var(--gala-tinta);
  background: none;
  color: var(--gala-tinta);
  font-family: var(--gala-font-ui);
  font-weight: 700;
  font-size: 0.75rem;
  cursor: pointer;

  .ms { font-size: 16px; color: inherit; }

  &:focus-visible {
    outline: 2px solid var(--gala-dagat);
    outline-offset: 2px;
  }
}

.auth__tagline {
  padding: 12px 28px 0;
}
.auth__tagline-text {
  margin: 0;
  font-family: var(--gala-font-title);
  font-weight: 700;
  font-size: 1.3125rem; // 21px
  line-height: 1.2;
  letter-spacing: -0.02em;
  max-width: 250px;
  color: var(--gala-tinta);
}
.auth__tagline-text--sm {
  font-size: 1.0625rem; // 17px
  line-height: 1.2;
  letter-spacing: -0.01em;
  max-width: none;
}

.auth__sheet {
  flex: 1;
  margin-top: -26px;
  background: var(--gala-papel);
  border-radius: 28px 28px 0 0;
  padding: 18px 20px 14px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  box-shadow: 0 -1px 0 rgba(34, 32, 28, 0.14);
  overflow: hidden;
}

// ── Form primitives applied to slot content (0a, 0i, 0j, 0k, 0l, 0m) ────
.auth__sheet :deep(.auth-tabs) {
  display: flex;
  gap: 3px;
  padding: 3px;
  background: #F1EADB;
  border-radius: 14px;
}
.auth__sheet :deep(.auth-tab) {
  all: unset;
  flex: 1;
  min-height: 44px;
  border-radius: 11px;
  font-family: var(--gala-font-ui);
  font-weight: 700;
  font-size: 0.875rem;
  color: var(--gala-tinta);
  text-align: center;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}
.auth__sheet :deep(.auth-tab.is-active) {
  background: var(--gala-tinta);
  color: var(--gala-papel);
}
.auth__sheet :deep(.auth-tab:focus-visible) {
  outline: 2px solid var(--gala-dagat);
  outline-offset: 2px;
}

.auth__sheet :deep(.auth-field) {
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.auth__sheet :deep(.auth-field__row) {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  min-height: 44px;
}
.auth__sheet :deep(.auth-field__label) {
  font-family: var(--gala-font-ui);
  font-weight: 700;
  font-size: 0.75rem;
  color: #4A453D;
}
.auth__sheet :deep(.auth-field__hint) {
  margin: 0;
  font-family: var(--gala-font-ui);
  font-weight: 500;
  font-size: 0.75rem;
  line-height: 1.4;
  color: var(--gala-muted);
}

.auth__sheet :deep(.auth-input) {
  display: flex;
  align-items: center;
  gap: 8px;
  min-height: 52px;
  padding: 0 4px 0 14px;
  background: #fff;
  border: 1.5px solid #8A8170;
  border-radius: 14px;
}
.auth__sheet :deep(.auth-input--error) {
  border-color: var(--gala-jeep);
  box-shadow: 0 0 0 1px var(--gala-jeep);
}
.auth__sheet :deep(.auth-input:focus-within) {
  border-color: var(--gala-dagat);
  box-shadow: 0 0 0 1px var(--gala-dagat);
}
.auth__sheet :deep(.auth-input input) {
  flex: 1;
  min-width: 0;
  border: 0;
  background: none;
  outline: 0;
  font-family: var(--gala-font-ui);
  font-weight: 500;
  font-size: 0.9375rem;
  color: var(--gala-tinta);
  height: 48px;
  padding: 0;
}
.auth__sheet :deep(.auth-input__lead) {
  font-size: 20px;
  color: var(--gala-muted);
}
.auth__sheet :deep(.auth-input__trail) {
  all: unset;
  width: 44px;
  height: 44px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #4A453D;
  cursor: pointer;
}
.auth__sheet :deep(.auth-input__trail .ms) { font-size: 22px; }
.auth__sheet :deep(.auth-input__trail:focus-visible) {
  outline: 2px solid var(--gala-dagat);
  outline-offset: 2px;
  border-radius: 8px;
}

.auth__sheet :deep(.auth-link) {
  all: unset;
  min-height: 44px;
  padding: 0 0 4px 12px;
  color: var(--gala-tinta);
  font-family: var(--gala-font-ui);
  font-weight: 800;
  font-size: 0.75rem;
  text-decoration: underline;
  text-underline-offset: 3px;
  cursor: pointer;
}
.auth__sheet :deep(.auth-link:focus-visible) {
  outline: 2px solid var(--gala-dagat);
  outline-offset: 2px;
  border-radius: 6px;
}

.auth__sheet :deep(.auth-error) {
  display: flex;
  gap: 6px;
  align-items: flex-start;
  margin: 0;
  font-family: var(--gala-font-ui);
  font-weight: 500;
  font-size: 0.75rem;
  line-height: 1.4;
  color: var(--gala-danger-text);

  .ms {
    font-size: 16px;
    color: var(--gala-danger-text);
    font-variation-settings: 'FILL' 1;
    flex: none;
  }
}

.auth__sheet :deep(.auth-rule) {
  display: flex;
  align-items: center;
  gap: 10px;
  font-family: var(--gala-font-ui);
  font-weight: 600;
  font-size: 0.75rem;
  color: var(--gala-muted);
}
.auth__sheet :deep(.auth-rule::before),
.auth__sheet :deep(.auth-rule::after) {
  content: '';
  flex: 1;
  height: 1px;
  background: #D8CDB6;
}

.auth__sheet :deep(.auth-oauth) { display: flex; gap: 10px; }
.auth__sheet :deep(.auth-oauth__btn) {
  all: unset;
  flex: 1;
  min-height: 52px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  border-radius: 14px;
  background: #fff;
  border: 1.5px solid #8A8170;
  color: var(--gala-tinta);
  font-family: var(--gala-font-ui);
  font-weight: 700;
  font-size: 0.875rem;
  cursor: pointer;
}
.auth__sheet :deep(.auth-oauth__btn:focus-visible) {
  outline: 2px solid var(--gala-dagat);
  outline-offset: 2px;
}
.auth__sheet :deep(.auth-oauth__glyph) {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  border: 1.5px solid var(--gala-tinta);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-family: var(--gala-font-title);
  font-weight: 800;
  font-size: 0.8125rem;
  flex: none;
}

.auth__sheet :deep(.auth-terms) {
  text-align: center;
  margin: 0;
  font-family: var(--gala-font-ui);
  font-weight: 500;
  font-size: 0.75rem;
  line-height: 1.45;
  color: var(--gala-muted);
}

.auth__sheet :deep(.auth-consent) {
  display: flex;
  gap: 10px;
  align-items: center;
  min-height: 44px;
  font-family: var(--gala-font-ui);
  font-weight: 500;
  font-size: 0.8125rem;
  line-height: 1.35;
  color: var(--gala-tinta);
}
.auth__sheet :deep(.auth-consent__box) {
  width: 24px;
  height: 24px;
  border-radius: 7px;
  flex: none;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--gala-tinta);
  border: 1.5px solid var(--gala-tinta);

  .ms {
    font-size: 18px;
    color: var(--gala-papel);
  }
}
</style>
