<template>
  <q-page class="welcome">
    <!-- ── Yellow banner ──────────────────────────────────────────────── -->
    <section class="welcome-hero" :aria-label="t('auth.splash.tagline')">
      <!-- Language toggle, top-right. Cycles through available locales. -->
      <button
        type="button"
        class="lang-chip"
        :aria-label="t('ako.language.title')"
        @click="cycleLocale"
      >
        <span class="ms ms--sm" aria-hidden="true">translate</span>
        {{ localeLabel }}
      </button>

      <div class="hero-text">
        <h1 class="hero-wordmark" aria-label="Gala">
          <span>Gala</span><span class="hero-wordmark__exclaim">!</span>
        </h1>
        <p class="hero-tagline">{{ t('auth.splash.tagline') }}</p>
      </div>
    </section>

    <!-- ── White form card ───────────────────────────────────────────── -->
    <section class="welcome-card">
      <!-- Pill tab toggle: Log in / Create account -->
      <div
        class="auth-tabs"
        role="tablist"
        :aria-label="t('auth.signIn.tabsLabel')"
      >
        <button
          type="button"
          role="tab"
          class="auth-tabs__btn"
          :class="{ 'auth-tabs__btn--active': mode === 'signin' }"
          :aria-selected="mode === 'signin'"
          @click="switchMode('signin')"
        >
          {{ t('auth.signIn.tabLogin') }}
        </button>
        <button
          type="button"
          role="tab"
          class="auth-tabs__btn"
          :class="{ 'auth-tabs__btn--active': mode === 'signup' }"
          :aria-selected="mode === 'signup'"
          @click="switchMode('signup')"
        >
          {{ t('auth.signIn.tabCreate') }}
        </button>
      </div>

      <!-- Email -->
      <div class="auth-field">
        <label class="auth-label" for="email-input">{{
          t('auth.signIn.email')
        }}</label>
        <div class="auth-input-wrap">
          <span class="ms ms--sm auth-input-icon" aria-hidden="true">mail</span>
          <input
            id="email-input"
            v-model="emailVal"
            type="email"
            autocomplete="email"
            inputmode="email"
            class="gala-input auth-input"
            :placeholder="t('auth.signIn.emailPlaceholder')"
            :disabled="emailLoading"
            @keydown.enter="handleEmailSubmit"
          />
        </div>
      </div>

      <!-- Password with forgot-password link on the right (sign-in only) -->
      <div class="auth-field">
        <div class="auth-label-row">
          <label class="auth-label" for="pass-input">{{
            t('auth.signIn.password')
          }}</label>
          <button
            v-if="mode === 'signin'"
            type="button"
            class="auth-forgot"
            :disabled="forgotSending"
            @click="handleForgot"
          >
            {{ t('auth.signIn.forgot') }}
          </button>
        </div>
        <div class="auth-input-wrap">
          <span class="ms ms--sm auth-input-icon" aria-hidden="true">lock</span>
          <input
            id="pass-input"
            v-model="passVal"
            :type="passShown ? 'text' : 'password'"
            :autocomplete="
              mode === 'signup' ? 'new-password' : 'current-password'
            "
            class="gala-input auth-input auth-input--has-trail"
            :placeholder="t('auth.signIn.passwordPlaceholder')"
            :disabled="emailLoading"
            @keydown.enter="handleEmailSubmit"
          />
          <button
            type="button"
            class="auth-input-trail"
            :aria-label="
              passShown
                ? t('auth.signIn.hidePassword')
                : t('auth.signIn.showPassword')
            "
            :aria-pressed="passShown"
            @click="passShown = !passShown"
          >
            <span class="ms ms--sm" aria-hidden="true">{{
              passShown ? 'visibility_off' : 'visibility'
            }}</span>
          </button>
        </div>
      </div>

      <!-- Confirm password — sign-up only -->
      <div v-if="mode === 'signup'" class="auth-field">
        <label class="auth-label" for="confirm-input">{{
          t('auth.signUp.confirm')
        }}</label>
        <div class="auth-input-wrap">
          <span class="ms ms--sm auth-input-icon" aria-hidden="true">lock</span>
          <input
            id="confirm-input"
            v-model="confirmVal"
            type="password"
            autocomplete="new-password"
            class="gala-input auth-input"
            :placeholder="t('auth.signUp.confirmPlaceholder')"
            :disabled="emailLoading"
            @keydown.enter="handleEmailSubmit"
          />
        </div>
      </div>

      <!-- Feedback lines -->
      <p
        v-if="emailError"
        class="auth-feedback auth-feedback--err"
        role="alert"
        >{{ emailError }}</p
      >
      <p
        v-else-if="forgotMsg"
        class="auth-feedback auth-feedback--ok"
        role="status"
        >{{ forgotMsg }}</p
      >
      <p
        v-else-if="emailSent"
        class="auth-feedback auth-feedback--ok"
        role="status"
        >{{ t('auth.signUp.sent') }}</p
      >

      <!-- Primary submit -->
      <button
        type="button"
        class="auth-submit"
        :disabled="emailLoading || !emailVal.trim() || !passVal"
        @click="handleEmailSubmit"
      >
        {{
          emailLoading
            ? mode === 'signin'
              ? t('auth.signIn.sending')
              : t('auth.signUp.creating')
            : mode === 'signin'
              ? t('auth.signIn.tabLogin')
              : t('auth.signUp.cta')
        }}
      </button>

      <!-- OR divider -->
      <div class="auth-or" role="separator" aria-hidden="true">
        <span class="auth-or__line" />
        <span class="auth-or__text">{{ t('auth.signIn.orContinueWith') }}</span>
        <span class="auth-or__line" />
      </div>

      <!-- OAuth row -->
      <div class="auth-oauth">
        <button
          type="button"
          class="oauth-btn"
          :disabled="loading"
          :aria-label="t('auth.continueGoogle')"
          @click="signInWith('google')"
        >
          <span class="oauth-btn__badge oauth-btn__badge--g" aria-hidden="true"
            >G</span
          >
          Google
        </button>
        <button
          type="button"
          class="oauth-btn"
          :disabled="loading"
          :aria-label="t('auth.continueFacebook')"
          @click="signInWith('facebook')"
        >
          <span class="oauth-btn__badge oauth-btn__badge--f" aria-hidden="true"
            >f</span
          >
          Facebook
        </button>
      </div>
      <p
        v-if="oauthError"
        class="auth-feedback auth-feedback--err"
        role="alert"
        >{{ oauthError }}</p
      >

      <!-- Legal footer -->
      <p class="auth-agree">
        <i18n-t keypath="auth.signIn.agreement" tag="span">
          <template #terms>
            <router-link to="/terms" class="auth-agree__link">{{
              t('legal.termsTitle')
            }}</router-link>
          </template>
          <template #privacy>
            <router-link to="/privacy" class="auth-agree__link">{{
              t('legal.privacyTitle')
            }}</router-link>
          </template>
        </i18n-t>
      </p>
    </section>
  </q-page>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRouter } from 'vue-router'
import { supabase } from '@/boot/supabase'
import { useAuthStore } from '@/stores/auth'

const { t, locale } = useI18n()
const router = useRouter()
const authStore = useAuthStore()

// ── Locale cycling ───────────────────────────────────────────────────────
// Design shows a single pill chip that flips through the available languages.
// We cycle through en-US ↔ fil for now; Taglish is a reserved slot until the
// code-switched string set lands.
const LOCALES = ['en-US', 'fil'] as const
const LOCALE_LABELS: Record<string, string> = {
  'en-US': 'English',
  fil: 'Filipino'
}
const localeLabel = computed(() => LOCALE_LABELS[locale.value] ?? 'English')

function cycleLocale() {
  const idx = LOCALES.indexOf(locale.value as (typeof LOCALES)[number])
  const next = LOCALES[(idx + 1) % LOCALES.length]
  locale.value = next
  localStorage.setItem('locale', next)
}

// ── Form state ───────────────────────────────────────────────────────────
const mode = ref<'signin' | 'signup'>('signin')
const emailVal = ref('')
const passVal = ref('')
const confirmVal = ref('')
const passShown = ref(false)
const emailLoading = ref(false)
const emailError = ref('')
const emailSent = ref(false)

// Forgot-password
const forgotSending = ref(false)
const forgotMsg = ref('')

// OAuth
const loading = ref(false)
const oauthError = ref('')

// Redirect if already signed in (e.g. OAuth popup returns)
watch(
  () => authStore.user,
  user => {
    if (user) void router.replace(authStore.needsSetup ? '/auth/setup' : '/')
  },
  { immediate: true }
)

function switchMode(next: 'signin' | 'signup') {
  mode.value = next
  emailError.value = ''
  emailSent.value = false
  forgotMsg.value = ''
}

async function signInWith(provider: 'google' | 'facebook') {
  oauthError.value = ''
  loading.value = true
  const { error } = await supabase.auth.signInWithOAuth({
    provider,
    options: { redirectTo: window.location.origin + '/' }
  })
  loading.value = false
  if (error) oauthError.value = error.message
}

async function handleForgot() {
  const e = emailVal.value.trim()
  forgotMsg.value = ''
  emailError.value = ''
  if (!e) {
    emailError.value = t('auth.signIn.forgotNeedEmail')
    return
  }
  forgotSending.value = true
  const { error } = await supabase.auth.resetPasswordForEmail(e, {
    redirectTo: window.location.origin + '/auth/sign-in'
  })
  forgotSending.value = false
  if (error) {
    emailError.value = t('auth.signIn.forgotError')
    return
  }
  forgotMsg.value = t('auth.signIn.forgotSent')
}

async function handleEmailSubmit() {
  const e = emailVal.value.trim()
  const p = passVal.value
  if (!e || !p) return
  emailError.value = ''
  emailSent.value = false
  forgotMsg.value = ''

  if (mode.value === 'signup') {
    if (p.length < 6) {
      emailError.value = t('auth.signUp.passwordTooShort')
      return
    }
    if (p !== confirmVal.value) {
      emailError.value = t('auth.signUp.passwordMismatch')
      return
    }
  }

  emailLoading.value = true

  if (mode.value === 'signin') {
    const { data, error: sbError } = await supabase.auth.signInWithPassword({
      email: e,
      password: p
    })
    emailLoading.value = false
    if (sbError) {
      emailError.value = t('auth.signIn.error')
      return
    }
    if (data.session) {
      authStore.session = data.session
      authStore.user = data.user
      await authStore.loadProfile()
    }
    void router.replace(authStore.needsSetup ? '/auth/setup' : '/')
  } else {
    const { data, error: sbError } = await supabase.auth.signUp({
      email: e,
      password: p
    })
    emailLoading.value = false
    if (sbError) {
      emailError.value = t('auth.signUp.error')
      return
    }
    if (data.session) {
      authStore.session = data.session
      authStore.user = data.user
      await authStore.loadProfile()
      void router.replace('/auth/setup')
    } else {
      emailSent.value = true
    }
  }
}
</script>

<style scoped lang="scss">
// ── Page shell ──────────────────────────────────────────────────────────
.welcome {
  min-height: 100dvh;
  background: var(--gala-araw);
  display: flex;
  flex-direction: column;
}

// ── Yellow hero ─────────────────────────────────────────────────────────
.welcome-hero {
  position: relative;
  background: var(--gala-araw);
  padding: calc(env(safe-area-inset-top, 0px) + 20px) 24px 28px;
}

.lang-chip {
  position: absolute;
  top: calc(env(safe-area-inset-top, 0px) + 18px);
  right: 18px;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-height: 36px;
  padding: 0 14px;
  background: transparent;
  border: 1.5px solid var(--gala-tinta);
  border-radius: 999px;
  color: var(--gala-tinta);
  font-family: var(--gala-font-ui);
  font-size: 0.8125rem;
  font-weight: 700;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;

  &:focus-visible {
    outline: 2px solid var(--gala-tinta);
    outline-offset: 2px;
  }

  .ms {
    font-size: 16px !important;
  }
}

.hero-text {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding-top: 36px;
}

.hero-wordmark {
  font-family: var(--gala-font-title);
  font-size: clamp(3.75rem, 16vw, 5.5rem);
  font-weight: 800;
  letter-spacing: -0.05em;
  line-height: 0.85;
  color: var(--gala-tinta);
  margin: 0;

  &__exclaim {
    color: var(--gala-jeep);
  }
}

.hero-tagline {
  font-family: var(--gala-font-title);
  font-size: 1.375rem;
  font-weight: 700;
  line-height: 1.2;
  letter-spacing: -0.015em;
  color: var(--gala-tinta);
  max-width: 20rem;
  margin: 0;
}

// ── White card ──────────────────────────────────────────────────────────
.welcome-card {
  flex: 1;
  background: var(--gala-papel);
  border-radius: 28px 28px 0 0;
  padding: 22px 20px calc(24px + env(safe-area-inset-bottom, 0px));
  display: flex;
  flex-direction: column;
  gap: 16px;
  margin-top: -6px; // small overlap for the curve
}

// Pill tab toggle
.auth-tabs {
  display: flex;
  background: #fffdf8;
  border-radius: 999px;
  padding: 4px;
  gap: 2px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.06);

  &__btn {
    flex: 1;
    min-height: 44px;
    border: none;
    background: transparent;
    color: var(--gala-muted);
    font-family: var(--gala-font-ui);
    font-size: 0.9375rem;
    font-weight: 700;
    border-radius: 999px;
    cursor: pointer;
    transition:
      background 0.15s,
      color 0.15s;
    -webkit-tap-highlight-color: transparent;

    &--active {
      background: var(--gala-tinta);
      color: var(--gala-papel);
    }

    &:focus-visible {
      outline: 2px solid var(--gala-dagat);
      outline-offset: 2px;
    }
  }
}

// Field blocks
.auth-field {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.auth-label-row {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  gap: 8px;
}

.auth-label {
  font-family: var(--gala-font-ui);
  font-size: 0.8125rem;
  font-weight: 700;
  color: var(--gala-tinta);
}

.auth-forgot {
  background: none;
  border: none;
  color: var(--gala-tinta);
  font-family: var(--gala-font-ui);
  font-size: 0.75rem;
  font-weight: 700;
  text-decoration: underline;
  cursor: pointer;
  padding: 6px 2px;
  min-height: 32px;
  -webkit-tap-highlight-color: transparent;

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
  &:focus-visible {
    outline: 2px solid var(--gala-dagat);
    outline-offset: 2px;
    border-radius: 4px;
  }
}

// Icon + input combo
.auth-input-wrap {
  position: relative;
  display: flex;
  align-items: center;
}

.auth-input-icon {
  position: absolute;
  left: 14px;
  color: var(--gala-muted);
  pointer-events: none;
}

.auth-input {
  width: 100%;
  min-height: 52px;
  padding-left: 42px !important;
  padding-right: 16px !important;
  background: #fff;
  border: 1px solid var(--gala-card-border);
  border-radius: 12px;
  font-family: var(--gala-font-ui);
  font-size: 0.9375rem;
  color: var(--gala-tinta);

  &--has-trail {
    padding-right: 46px !important;
  }

  &:focus {
    outline: none;
    border-color: var(--gala-dagat);
    box-shadow: 0 0 0 3px rgba(42, 111, 191, 0.15);
  }
  &:disabled {
    background: var(--gala-canvas);
    color: var(--gala-muted);
  }
}

.auth-input-trail {
  position: absolute;
  right: 6px;
  width: 40px;
  height: 40px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: none;
  border: none;
  color: var(--gala-muted);
  cursor: pointer;
  border-radius: 8px;
  -webkit-tap-highlight-color: transparent;

  &:focus-visible {
    outline: 2px solid var(--gala-dagat);
    outline-offset: 2px;
  }
}

// Feedback lines (one place for success, one for errors)
.auth-feedback {
  font-size: 0.8125rem;
  font-weight: 500;
  margin: -4px 0 0;
  line-height: 1.4;

  &--err {
    color: var(--gala-danger-text);
  }
  &--ok {
    color: var(--gala-dahon-text);
  }
}

// Primary submit — big black pill
.auth-submit {
  min-height: 54px;
  background: var(--gala-tinta);
  color: var(--gala-papel);
  border: none;
  border-radius: 14px;
  font-family: var(--gala-font-ui);
  font-size: 1rem;
  font-weight: 700;
  cursor: pointer;
  transition: opacity 0.15s;
  -webkit-tap-highlight-color: transparent;
  margin-top: 4px;

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
  &:focus-visible {
    outline: 2px solid var(--gala-dagat);
    outline-offset: 3px;
  }
}

// Divider
.auth-or {
  display: flex;
  align-items: center;
  gap: 10px;
  margin: 2px 0;

  &__line {
    flex: 1;
    height: 1px;
    background: var(--gala-card-border);
  }

  &__text {
    font-family: var(--gala-font-ui);
    font-size: 0.75rem;
    font-weight: 600;
    color: var(--gala-muted);
    text-transform: lowercase;
  }
}

// OAuth row
.auth-oauth {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
}

.oauth-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  min-height: 52px;
  padding: 0 14px;
  background: #fff;
  border: 1px solid var(--gala-card-border);
  border-radius: 14px;
  font-family: var(--gala-font-ui);
  font-size: 0.9375rem;
  font-weight: 700;
  color: var(--gala-tinta);
  cursor: pointer;
  transition: background 0.15s;
  -webkit-tap-highlight-color: transparent;

  &:hover {
    background: var(--gala-papel);
  }
  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
  &:focus-visible {
    outline: 2px solid var(--gala-dagat);
    outline-offset: 3px;
  }

  &__badge {
    width: 22px;
    height: 22px;
    border-radius: 50%;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    border: 1.5px solid var(--gala-tinta);
    font-family: var(--gala-font-title);
    font-size: 0.8125rem;
    font-weight: 800;
    line-height: 1;
    color: var(--gala-tinta);
    background: #fff;

    &--f {
      font-family: Georgia, serif;
      font-style: italic;
    }
  }
}

// Agreement line
.auth-agree {
  font-size: 0.75rem;
  color: var(--gala-muted);
  text-align: center;
  line-height: 1.5;
  margin: 2px 0 0;

  &__link {
    color: var(--gala-tinta);
    text-decoration: underline;
    font-weight: 600;
  }
}

// ── prefers-reduced-motion ─────────────────────────────────────────────
@media (prefers-reduced-motion: reduce) {
  .auth-tabs__btn,
  .auth-submit,
  .oauth-btn {
    transition: none;
  }
}
</style>
