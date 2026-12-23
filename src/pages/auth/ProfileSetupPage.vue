<template>
  <q-page class="auth-page">
    <div class="auth-page__inner">
      <!-- Avatar preview -->
      <MemberAvatar :name="previewName" size="lg" />

      <div class="auth-card">
        <h1 class="auth-card__title">{{ t('auth.setup.title') }}</h1>
        <p class="auth-card__subtitle">{{ t('auth.setup.subtitle') }}</p>

        <div class="auth-field">
          <label class="auth-label" for="display-name">{{
            t('auth.setup.name')
          }}</label>
          <input
            id="display-name"
            v-model="displayName"
            type="text"
            autocomplete="nickname"
            class="gala-input"
            :placeholder="t('auth.setup.namePlaceholder')"
            :disabled="saving"
            maxlength="40"
            @keydown.enter="handleSubmit"
          />
        </div>

        <p v-if="error" class="auth-error" role="alert">{{ error }}</p>

        <button
          type="button"
          class="gala-btn gala-btn--primary"
          :disabled="saving || !displayName.trim()"
          @click="handleSubmit"
        >
          {{ saving ? t('auth.setup.saving') : t('auth.setup.cta') }}
        </button>
      </div>
    </div>
  </q-page>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRouter } from 'vue-router'
import { supabase } from '@/boot/supabase'
import { useAuthStore } from '@/stores/auth'
import MemberAvatar from '@/components/MemberAvatar.vue'

const { t } = useI18n()
const router = useRouter()
const authStore = useAuthStore()

const displayName = ref('')
const saving = ref(false)
const error = ref('')

const previewName = computed(() => displayName.value.trim() || '?')

async function handleSubmit() {
  const name = displayName.value.trim()
  if (!name) {
    error.value = t('auth.setup.nameRequired')
    return
  }
  if (!authStore.user) return

  saving.value = true
  error.value = ''

  const { error: sbError } = await supabase
    .from('profiles')
    .update({ display_name: name })
    .eq('id', authStore.user.id)

  if (sbError) {
    saving.value = false
    error.value = sbError.message
    return
  }

  await authStore.loadProfile()
  saving.value = false
  void router.replace('/')
}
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
  gap: 28px;
}

.auth-card {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.auth-card__title {
  font-family: var(--gala-font-title);
  font-size: 1.5rem;
  font-weight: 700;
  color: var(--gala-tinta);
  margin: 0;
  line-height: 1.2;
  text-align: center;
}

.auth-card__subtitle {
  font-size: 0.9375rem;
  color: var(--gala-muted);
  margin: 0;
  line-height: 1.4;
  text-align: center;
}

.auth-field {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.auth-label {
  font-size: 0.8125rem;
  font-weight: 600;
  color: var(--gala-tinta);
  letter-spacing: 0.01em;
}

.auth-error {
  font-size: 0.875rem;
  color: var(--gala-danger-text);
  margin: 0;
}
</style>
