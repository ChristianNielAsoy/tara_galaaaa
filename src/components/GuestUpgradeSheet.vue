<template>
  <q-dialog
    :model-value="modelValue"
    @update:model-value="emit('update:modelValue', $event)"
  >
    <div
      class="upgrade-sheet"
      role="dialog"
      :aria-label="t('auth.guestUpgrade.title')"
    >
      <div class="upgrade-sheet__handle" aria-hidden="true" />

      <!-- Success state -->
      <template v-if="sent">
        <span
          class="ms ms--lg upgrade-sheet__icon upgrade-sheet__icon--success"
          aria-hidden="true"
          >mark_email_read</span
        >
        <h2 class="upgrade-sheet__heading">{{ t('auth.signUp.sentTitle') }}</h2>
        <p class="upgrade-sheet__body">{{ t('auth.signUp.sent') }}</p>

        <div class="upgrade-sheet__actions">
          <button
            type="button"
            class="gala-btn gala-btn--primary"
            @click="emit('update:modelValue', false)"
          >
            {{ t('common.close') }}
          </button>
        </div>
      </template>

      <!-- Default state -->
      <template v-else>
        <span class="ms ms--lg upgrade-sheet__icon" aria-hidden="true"
          >account_circle</span
        >
        <h2 class="upgrade-sheet__heading">{{
          t('auth.guestUpgrade.title')
        }}</h2>
        <p class="upgrade-sheet__body">{{ t('auth.guestUpgrade.body') }}</p>

        <!-- OAuth buttons -->
        <button
          type="button"
          class="upgrade-sheet__btn upgrade-sheet__btn--google"
          :disabled="busy"
          :aria-label="t('auth.continueGoogle')"
          @click="doOAuth('google')"
        >
          <span class="ms ms--sm" aria-hidden="true">login</span>
          {{ t('auth.continueGoogle') }}
        </button>

        <button
          type="button"
          class="upgrade-sheet__btn upgrade-sheet__btn--facebook"
          :disabled="busy"
          :aria-label="t('auth.continueFacebook')"
          @click="doOAuth('facebook')"
        >
          <span class="ms ms--sm" aria-hidden="true">login</span>
          {{ t('auth.continueFacebook') }}
        </button>

        <!-- Divider -->
        <div class="upgrade-sheet__sep">
          <span>{{ t('auth.orEmail') }}</span>
        </div>

        <!-- Email form -->
        <label class="upgrade-sheet__label" for="upgrade-email">{{
          t('auth.signIn.email')
        }}</label>
        <input
          id="upgrade-email"
          v-model="email"
          type="email"
          autocomplete="email"
          class="upgrade-sheet__input"
          :placeholder="t('auth.signIn.emailPlaceholder')"
          :disabled="busy"
        />

        <label class="upgrade-sheet__label" for="upgrade-pw">{{
          t('auth.signIn.password')
        }}</label>
        <input
          id="upgrade-pw"
          v-model="password"
          type="password"
          autocomplete="new-password"
          class="upgrade-sheet__input"
          :placeholder="t('auth.signIn.passwordPlaceholder')"
          :disabled="busy"
          minlength="6"
        />

        <p v-if="error" class="upgrade-sheet__error" role="alert">{{
          error
        }}</p>

        <div class="upgrade-sheet__actions">
          <button
            type="button"
            class="gala-btn gala-btn--primary"
            :disabled="busy || !canSubmit"
            @click="doEmailUpgrade"
          >
            {{ busy ? t('auth.signUp.creating') : t('auth.guestUpgrade.cta') }}
          </button>
          <button
            type="button"
            class="gala-btn gala-btn--ghost"
            :disabled="busy"
            @click="emit('update:modelValue', false)"
          >
            {{ t('auth.guestUpgrade.skip') }}
          </button>
        </div>
      </template>
    </div>
  </q-dialog>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { supabase } from '@/boot/supabase'

defineProps<{ modelValue: boolean }>()

const emit = defineEmits<{
  'update:modelValue': [v: boolean]
  upgraded: []
}>()

const { t } = useI18n()

const email = ref('')
const password = ref('')
const busy = ref(false)
const error = ref('')
const sent = ref(false)

const canSubmit = computed(() => {
  return email.value.trim().length > 3 && password.value.length >= 6
})

async function doOAuth(provider: 'google' | 'facebook') {
  busy.value = true
  error.value = ''
  const { error: authErr } = await supabase.auth.signInWithOAuth({
    provider,
    options: { redirectTo: window.location.origin }
  })
  busy.value = false
  if (authErr) error.value = t('auth.signIn.error')
  // OAuth redirects away from the page, so we don't need to close the sheet here
}

async function doEmailUpgrade() {
  busy.value = true
  error.value = ''
  // For anon users, updateUser({ email, password }) triggers email confirm.
  // Supabase links the new credentials to the same user id so existing trip membership stays.
  const { error: upErr } = await supabase.auth.updateUser({
    email: email.value.trim(),
    password: password.value
  })
  busy.value = false
  if (upErr) {
    error.value = upErr.message || t('auth.signUp.error')
    return
  }
  sent.value = true
  emit('upgraded')
}
</script>

<style scoped lang="scss">
.upgrade-sheet {
  width: 100%;
  border-radius: 22px !important;
  padding: 10px 24px calc(24px + env(safe-area-inset-bottom, 0px));
  background: var(--gala-papel);
  display: flex;
  flex-direction: column;
  gap: 12px;
  max-height: 92vh;
  overflow-y: auto;

  &__handle {
    width: 36px;
    height: 4px;
    border-radius: 2px;
    background: var(--gala-card-border);
    align-self: center;
    margin-bottom: 4px;
    flex-shrink: 0;
  }

  &__icon {
    align-self: center;
    font-size: 48px !important;
    color: var(--gala-araw);
    margin: 4px 0 2px;

    &--success {
      color: var(--gala-dahon-text);
    }
  }

  &__heading {
    font-family: var(--gala-font-title);
    font-size: 1.25rem;
    font-weight: 800;
    letter-spacing: -0.02em;
    color: var(--gala-tinta);
    margin: 0;
    text-align: center;
  }

  &__body {
    font-size: 0.875rem;
    color: var(--gala-muted);
    margin: 0 0 4px;
    text-align: center;
  }

  &__btn {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    width: 100%;
    font-family: var(--gala-font-ui);
    font-size: 0.9375rem;
    font-weight: 700;
    border: 1px solid var(--gala-card-border);
    border-radius: 12px;
    background: #fff;
    color: var(--gala-tinta);
    cursor: pointer;
    min-height: 48px;
    padding: 10px 14px;
    -webkit-tap-highlight-color: transparent;

    &--google {
      border-color: var(--gala-tinta);
    }
    &--facebook {
      background: #1877f2;
      color: #fff;
      border-color: #1877f2;
    }

    &:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }
    &:focus-visible {
      outline: 2px solid var(--gala-dagat);
      outline-offset: 2px;
    }
  }

  &__sep {
    display: flex;
    align-items: center;
    gap: 10px;
    font-size: 0.75rem;
    color: var(--gala-muted);
    margin: 2px 0;

    &::before,
    &::after {
      content: '';
      flex: 1;
      height: 1px;
      background: var(--gala-card-border);
    }
  }

  &__label {
    font-size: 0.75rem;
    font-weight: 700;
    color: var(--gala-muted);
    text-transform: uppercase;
    letter-spacing: 0.05em;
    margin-bottom: -4px;
  }

  &__input {
    width: 100%;
    height: 48px;
    border: 1px solid var(--gala-card-border);
    border-radius: 12px;
    padding: 0 14px;
    font-family: var(--gala-font-ui);
    font-size: 0.9375rem;
    color: var(--gala-tinta);
    background: #fff;
    box-sizing: border-box;

    &:focus {
      outline: 2px solid var(--gala-dagat);
      outline-offset: -2px;
      border-color: transparent;
    }
  }

  &__error {
    font-size: 0.8125rem;
    color: var(--gala-danger-text);
    background: rgba(200, 64, 47, 0.08);
    border-radius: 8px;
    padding: 8px 12px;
    margin: 0;
  }

  &__actions {
    display: flex;
    flex-direction: column;
    gap: 8px;
    padding-top: 4px;
  }
}
</style>
