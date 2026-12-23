<template>
  <q-page class="splash">
    <!-- Brand content -->
    <div class="splash__content">
      <div class="splash__wordmark" aria-label="Gala">
        <span>Gala</span><span class="splash__exclaim">!</span>
      </div>

      <p class="splash__tagline">{{ t('auth.splash.tagline') }}</p>

      <p class="splash__subtitle">{{ t('auth.splash.subtitle') }}</p>

      <div class="splash__badges" role="list">
        <span class="splash__badge" role="listitem">{{ t('auth.splash.badgeNoAds') }}</span>
        <span class="splash__badge" role="listitem">{{ t('auth.splash.badgeFree') }}</span>
        <span class="splash__badge" role="listitem">{{ t('auth.splash.badgePesoFirst') }}</span>
      </div>
    </div>

    <!-- Bottom action strip (gradient overlay) -->
    <div class="splash__bottom">
      <p v-if="oauthError" class="splash__oauth-error" role="alert">{{ oauthError }}</p>

      <!-- Google OAuth — primary CTA -->
      <!-- NOTE: Requires "Google" enabled in Supabase Dashboard → Auth → Providers -->
      <button
        type="button"
        class="splash-cta splash-cta--dark"
        :disabled="loading"
        :aria-label="t('auth.continueGoogle')"
        @click="signInWith('google')"
      >
        <span class="ms" aria-hidden="true">login</span>
        {{ t('auth.continueGoogle') }}
      </button>

      <!-- Facebook OAuth — secondary CTA -->
      <!-- NOTE: Requires "Facebook" enabled in Supabase Dashboard → Auth → Providers -->
      <button
        type="button"
        class="splash-cta splash-cta--light"
        :disabled="loading"
        :aria-label="t('auth.continueFacebook')"
        @click="signInWith('facebook')"
      >
        {{ t('auth.continueFacebook') }}
      </button>

      <!-- Language switcher -->
      <div class="splash__lang" role="group" :aria-label="t('ako.language.title')">
        <button
          type="button"
          :class="['splash__lang-btn', { 'splash__lang-btn--active': locale === 'en-US' }]"
          :aria-pressed="locale === 'en-US'"
          @click="setLocale('en-US')"
        >
          {{ t('ako.language.en') }}
        </button>
        <span class="splash__lang-dot" aria-hidden="true">·</span>
        <button
          type="button"
          :class="['splash__lang-btn', { 'splash__lang-btn--active': locale === 'fil' }]"
          :aria-pressed="locale === 'fil'"
          @click="setLocale('fil')"
        >
          {{ t('ako.language.fil') }}
        </button>
        <span class="splash__lang-dot" aria-hidden="true">·</span>
        <!-- TODO: add formal Filipino locale when translated strings are ready -->
        <button
          type="button"
          class="splash__lang-btn"
          disabled
          aria-disabled="true"
        >
          Filipino
        </button>
      </div>

      <!-- Dev / fallback: email sign-in -->
      <!-- TODO: i18n auth.splash.emailFallback -->
      <button type="button" class="splash__email-link" @click="emailDialog = true">
        {{ t('auth.signIn.tab') }} with email
      </button>
    </div>

    <!-- ── Email + password fallback (dev shortcut) ───────────────────────── -->
    <q-dialog v-model="emailDialog" position="bottom">
      <div class="email-sheet">
        <div class="email-sheet__handle" aria-hidden="true" />

        <template v-if="emailSent">
          <span class="ms ms--lg email-sheet__sent-icon" aria-hidden="true">mark_email_read</span>
          <p class="email-sheet__title">{{ t('auth.signUp.sentTitle') }}</p>
          <p class="email-sheet__hint">{{ t('auth.signUp.sent') }}</p>
          <button type="button" class="gala-btn gala-btn--outline" @click="emailSent = false">
            {{ t('auth.signIn.tab') }}
          </button>
        </template>

        <template v-else>
          <!-- Sign in / Sign up tabs -->
          <div class="email-toggle" role="tablist">
            <button
              role="tab"
              :aria-selected="emailMode === 'signin'"
              :class="['email-toggle__btn', { 'email-toggle__btn--active': emailMode === 'signin' }]"
              @click="emailMode = 'signin'; emailError = ''"
            >
              {{ t('auth.signIn.tab') }}
            </button>
            <button
              role="tab"
              :aria-selected="emailMode === 'signup'"
              :class="['email-toggle__btn', { 'email-toggle__btn--active': emailMode === 'signup' }]"
              @click="emailMode = 'signup'; emailError = ''"
            >
              {{ t('auth.signUp.tab') }}
            </button>
          </div>

          <div class="email-field">
            <label class="email-label" for="email-input">{{ t('auth.signIn.email') }}</label>
            <input
              id="email-input"
              v-model="emailVal"
              type="email"
              autocomplete="email"
              inputmode="email"
              class="gala-input"
              :placeholder="t('auth.signIn.emailPlaceholder')"
              :disabled="emailLoading"
              @keydown.enter="handleEmailSubmit"
            />
          </div>

          <div class="email-field">
            <label class="email-label" for="pass-input">{{ t('auth.signIn.password') }}</label>
            <input
              id="pass-input"
              v-model="passVal"
              type="password"
              :autocomplete="emailMode === 'signup' ? 'new-password' : 'current-password'"
              class="gala-input"
              :placeholder="t('auth.signIn.passwordPlaceholder')"
              :disabled="emailLoading"
              @keydown.enter="handleEmailSubmit"
            />
          </div>

          <div v-if="emailMode === 'signup'" class="email-field">
            <label class="email-label" for="confirm-input">{{ t('auth.signUp.confirm') }}</label>
            <input
              id="confirm-input"
              v-model="confirmVal"
              type="password"
              autocomplete="new-password"
              class="gala-input"
              :placeholder="t('auth.signUp.confirmPlaceholder')"
              :disabled="emailLoading"
              @keydown.enter="handleEmailSubmit"
            />
          </div>

          <p v-if="emailError" class="email-error" role="alert">{{ emailError }}</p>

          <button
            type="button"
            class="gala-btn gala-btn--primary"
            :disabled="emailLoading || !emailVal.trim() || !passVal"
            @click="handleEmailSubmit"
          >
            {{
              emailLoading
                ? (emailMode === 'signin' ? t('auth.signIn.sending') : t('auth.signUp.creating'))
                : (emailMode === 'signin' ? t('auth.signIn.cta') : t('auth.signUp.cta'))
            }}
          </button>
        </template>
      </div>
    </q-dialog>
  </q-page>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRouter } from 'vue-router'
import { supabase } from '@/boot/supabase'
import { useAuthStore } from '@/stores/auth'

const { t, locale } = useI18n()
const router = useRouter()
const authStore = useAuthStore()

// OAuth
const loading = ref(false)
const oauthError = ref('')

// Email bottom sheet
const emailDialog = ref(false)
const emailMode = ref<'signin' | 'signup'>('signin')
const emailVal = ref('')
const passVal = ref('')
const confirmVal = ref('')
const emailLoading = ref(false)
const emailError = ref('')
const emailSent = ref(false)

// Redirect if already signed in (normal flow after OAuth redirect returns)
watch(
  () => authStore.user,
  (user) => {
    if (user) void router.replace(authStore.needsSetup ? '/auth/setup' : '/')
  },
  { immediate: true },
)

function setLocale(lang: string) {
  locale.value = lang
  localStorage.setItem('locale', lang)
}

async function signInWith(provider: 'google' | 'facebook') {
  oauthError.value = ''
  loading.value = true
  const { error } = await supabase.auth.signInWithOAuth({
    provider,
    options: { redirectTo: window.location.origin + '/' },
  })
  loading.value = false
  // On success the browser navigates away; we only reach here on error.
  if (error) oauthError.value = error.message
}

async function handleEmailSubmit() {
  const e = emailVal.value.trim()
  const p = passVal.value
  if (!e || !p) return
  emailError.value = ''

  if (emailMode.value === 'signup') {
    if (p.length < 6) { emailError.value = t('auth.signUp.passwordTooShort'); return }
    if (p !== confirmVal.value) { emailError.value = t('auth.signUp.passwordMismatch'); return }
  }

  emailLoading.value = true

  if (emailMode.value === 'signin') {
    const { data, error: sbError } = await supabase.auth.signInWithPassword({ email: e, password: p })
    emailLoading.value = false
    if (sbError) { emailError.value = t('auth.signIn.error'); return }
    if (data.session) {
      authStore.session = data.session
      authStore.user = data.user
      await authStore.loadProfile()
    }
    emailDialog.value = false
    void router.replace(authStore.needsSetup ? '/auth/setup' : '/')
  } else {
    const { data, error: sbError } = await supabase.auth.signUp({ email: e, password: p })
    emailLoading.value = false
    if (sbError) { emailError.value = t('auth.signUp.error'); return }
    if (data.session) {
      authStore.session = data.session
      authStore.user = data.user
      await authStore.loadProfile()
      emailDialog.value = false
      void router.replace('/auth/setup')
    } else {
      emailSent.value = true
    }
  }
}
</script>

<style scoped lang="scss">
// ── Page ─────────────────────────────────────────────────────────────────────

.splash {
  position: relative;
  min-height: 100dvh;
  background: var(--gala-araw); // yellow — overrides app.scss .q-page default
  overflow: hidden;
}

// ── Brand content ─────────────────────────────────────────────────────────────

.splash__content {
  // Extra padding-bottom reserves space so the badges show above the bottom strip
  padding: calc(env(safe-area-inset-top, 0px) + 60px) 28px 220px;
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.splash__wordmark {
  font-family: var(--gala-font-title);
  font-size: clamp(5.5rem, 20vw, 6.875rem); // 110px at 16px base; shrinks on tiny screens
  font-weight: 800;
  line-height: 0.8;
  letter-spacing: -0.05em;
  color: var(--gala-tinta);
}

.splash__exclaim {
  color: var(--gala-jeep);
}

.splash__tagline {
  font-family: var(--gala-font-title);
  font-size: 1.625rem; // 26px
  font-weight: 700;
  line-height: 1.15;
  letter-spacing: -0.02em;
  max-width: 16.25rem; // 260px
  color: var(--gala-tinta);
  margin: 0;
}

.splash__subtitle {
  font-size: 0.875rem; // 14px
  font-weight: 500;
  line-height: 1.5;
  max-width: 16.875rem; // 270px
  color: var(--gala-tinta);
  margin: 0;
}

.splash__badges {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.splash__badge {
  font-family: var(--gala-font-ui);
  font-size: 0.75rem; // 12px
  font-weight: 700;
  padding: 6px 10px;
  border-radius: 999px;
  border: 1.5px solid var(--gala-tinta);
  color: var(--gala-tinta);
  line-height: 1.2;
}

// ── Bottom strip ──────────────────────────────────────────────────────────────

.splash__bottom {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  padding: 12px 20px calc(22px + env(safe-area-inset-bottom, 0px));
  background: linear-gradient(transparent, var(--gala-papel) 22%);
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.splash__oauth-error {
  font-size: 0.8125rem;
  color: var(--gala-danger-text);
  margin: 0;
  text-align: center;
}

.splash-cta {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  font-family: var(--gala-font-ui);
  font-size: 0.9375rem; // 15px
  font-weight: 700;
  padding: 15px 0;
  border-radius: 14px;
  border: none;
  cursor: pointer;
  min-height: 44px;
  transition: opacity 0.15s;

  &:disabled { opacity: 0.6; cursor: not-allowed; }
  &:focus-visible { outline: 2px solid var(--gala-dagat); outline-offset: 3px; }

  .ms { font-size: 20px; }

  &--dark {
    background: var(--gala-tinta);
    color: var(--gala-papel);
  }

  &--light {
    background: #fff;
    color: var(--gala-tinta);
    border: 1px solid var(--gala-card-border);
  }
}

.splash__lang {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 2px;
  margin-top: 4px;
}

.splash__lang-dot {
  font-family: var(--gala-font-ui);
  font-size: 0.75rem;
  font-weight: 600;
  color: var(--gala-tinta);
  padding: 0 2px;
  user-select: none;
}

.splash__lang-btn {
  font-family: var(--gala-font-ui);
  font-size: 0.75rem; // 12px
  font-weight: 600;
  color: var(--gala-tinta);
  background: none;
  border: none;
  cursor: pointer;
  padding: 10px 8px;
  min-height: 44px;
  opacity: 0.55;
  transition: opacity 0.15s;
  -webkit-tap-highlight-color: transparent;

  &--active {
    font-weight: 800;
    opacity: 1;
  }

  &:disabled {
    opacity: 0.3;
    cursor: not-allowed;
  }
}

.splash__email-link {
  align-self: center;
  font-family: var(--gala-font-ui);
  font-size: 0.75rem;
  font-weight: 600;
  color: var(--gala-tinta);
  background: none;
  border: none;
  cursor: pointer;
  padding: 10px 12px;
  min-height: 44px;
  opacity: 0.55;
  -webkit-tap-highlight-color: transparent;
  transition: opacity 0.15s;

  &:hover, &:focus-visible { opacity: 1; }
}

// ── Email bottom sheet ────────────────────────────────────────────────────────

.email-sheet {
  width: 100%;
  border-radius: 22px 22px 0 0 !important;
  padding: 10px 20px calc(22px + env(safe-area-inset-bottom, 0px));
  background: var(--gala-papel);
  display: flex;
  flex-direction: column;
  gap: 16px;

  &__handle {
    width: 36px;
    height: 4px;
    border-radius: 2px;
    background: var(--gala-card-border);
    align-self: center;
    margin-bottom: 2px;
  }

  &__sent-icon {
    color: var(--gala-dahon);
    align-self: center;
  }

  &__title {
    font-family: var(--gala-font-title);
    font-size: 1.25rem;
    font-weight: 700;
    color: var(--gala-tinta);
    margin: 0;
  }

  &__hint {
    font-size: 0.9375rem;
    color: var(--gala-muted);
    margin: 0;
    line-height: 1.5;
  }
}

.email-toggle {
  display: flex;
  background: var(--gala-tinta);
  border-radius: 999px;
  padding: 3px;
  gap: 2px;

  &__btn {
    flex: 1;
    border: none;
    background: transparent;
    color: rgba(255, 255, 255, 0.55);
    font-family: var(--gala-font-ui);
    font-size: 0.875rem;
    font-weight: 600;
    padding: 8px 20px;
    border-radius: 999px;
    cursor: pointer;
    min-height: 44px;
    transition: background 0.15s, color 0.15s;

    &--active {
      background: #fff;
      color: var(--gala-tinta);
    }
  }
}

.email-field {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.email-label {
  font-size: 0.8125rem;
  font-weight: 600;
  color: var(--gala-tinta);
  letter-spacing: 0.01em;
}

.email-error {
  font-size: 0.875rem;
  color: var(--gala-danger-text);
  margin: 0;
}
</style>
