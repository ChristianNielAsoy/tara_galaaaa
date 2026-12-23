<template>
  <q-page class="auth-page">
    <div class="auth-page__inner">
      <!-- Wordmark -->
      <div class="auth-wordmark" aria-label="Gala">
        <span class="auth-wordmark__text">Gala</span
        ><span class="auth-wordmark__exclaim">!</span>
      </div>

      <div class="auth-card">
        <span class="ms ms--lg verify-icon" aria-hidden="true">mail</span>
        <h1 class="auth-card__title">{{ t('auth.verify.title') }}</h1>
        <p class="auth-card__subtitle">
          {{ t('auth.verify.subtitle') }}<br />
          <strong>{{ email }}</strong>
        </p>
        <p class="verify-info">{{ t('auth.verify.info') }}</p>

        <p v-if="error" class="auth-error" role="alert">{{ error }}</p>

        <!-- Resend -->
        <button
          type="button"
          class="gala-btn gala-btn--outline"
          :disabled="resendCooldown > 0 || resending"
          @click="handleResend"
        >
          {{
            resendCooldown > 0
              ? t('auth.verify.resendIn', { sec: resendCooldown })
              : resending
                ? '…'
                : t('auth.verify.resend')
          }}
        </button>

        <!-- Back -->
        <router-link to="/auth/sign-in" class="verify-back-link">
          {{ t('auth.verify.wrongEmail') }}
        </router-link>
      </div>
    </div>
  </q-page>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRoute, useRouter } from 'vue-router'
import { supabase } from '@/boot/supabase'
import { useAuthStore } from '@/stores/auth'

const { t } = useI18n()
const route = useRoute()
const router = useRouter()
const authStore = useAuthStore()

const email = ref((route.query['email'] as string) ?? '')
const resendCooldown = ref(60)
const resending = ref(false)
const error = ref('')

let cooldownTimer: ReturnType<typeof setInterval> | null = null

function startCooldown() {
  resendCooldown.value = 60
  cooldownTimer = setInterval(() => {
    resendCooldown.value--
    if (resendCooldown.value <= 0 && cooldownTimer) {
      clearInterval(cooldownTimer)
      cooldownTimer = null
    }
  }, 1000)
}

async function handleResend() {
  if (!email.value) return
  resending.value = true
  error.value = ''
  const { error: sbError } = await supabase.auth.signInWithOtp({
    email: email.value,
    options: { emailRedirectTo: `${window.location.origin}/auth/verify` }
  })
  resending.value = false
  if (sbError) {
    error.value = t('auth.signIn.error')
  } else {
    startCooldown()
  }
}

// Listen for the SIGNED_IN event that fires when the magic link is clicked.
// Also handle PKCE: new Supabase projects redirect here with ?code=xxx which
// must be exchanged for a session explicitly.
let unsubscribe: (() => void) | null = null

onMounted(async () => {
  startCooldown()

  // PKCE flow: exchange the code for a session when present in the URL.
  const code = route.query['code'] as string | undefined
  if (code) {
    const { error: exchangeError } =
      await supabase.auth.exchangeCodeForSession(code)
    if (!exchangeError) {
      void router.replace(authStore.needsSetup ? '/auth/setup' : '/')
      return
    }
  }

  const { data } = supabase.auth.onAuthStateChange(event => {
    if (event === 'SIGNED_IN') {
      void router.replace(authStore.needsSetup ? '/auth/setup' : '/')
    }
  })
  unsubscribe = () => data.subscription.unsubscribe()
})

onUnmounted(() => {
  unsubscribe?.()
  if (cooldownTimer) clearInterval(cooldownTimer)
})
</script>

<style scoped lang="scss">
.auth-page {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 100vh;
  padding: 24px 24px env(safe-area-inset-bottom, 0);
  background: var(--gala-papel);
}

.auth-page__inner {
  width: 100%;
  max-width: 400px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 32px;
}

.auth-wordmark {
  font-family: var(--gala-font-title);
  font-size: 3rem;
  font-weight: 800;
  line-height: 1;
  letter-spacing: -0.03em;

  &__text {
    color: var(--gala-tinta);
  }
  &__exclaim {
    color: var(--gala-jeep);
  }
}

.auth-card {
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 16px;
}

.verify-icon {
  color: var(--gala-dagat);
  font-size: 36px;
}

.auth-card__title {
  font-family: var(--gala-font-title);
  font-size: 1.5rem;
  font-weight: 700;
  color: var(--gala-tinta);
  margin: 0;
  line-height: 1.2;
}

.auth-card__subtitle {
  font-size: 0.9375rem;
  color: var(--gala-muted);
  margin: 0;
  line-height: 1.5;

  strong {
    color: var(--gala-tinta);
    font-weight: 600;
  }
}

.verify-info {
  font-size: 0.875rem;
  color: var(--gala-muted);
  margin: 0;
  line-height: 1.5;
}

.auth-error {
  font-size: 0.875rem;
  color: var(--gala-danger-text);
  margin: 0;
}

.verify-back-link {
  font-size: 0.875rem;
  color: var(--gala-dagat);
  text-decoration: none;
  align-self: center;
  min-height: 44px;
  display: flex;
  align-items: center;
}
</style>
