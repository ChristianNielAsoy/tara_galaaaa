<template>
  <q-page class="join-page">
    <div class="join-inner">
      <!-- Loading -->
      <div v-if="state === 'loading'" class="join-state">
        <span class="ms ms--lg" aria-hidden="true">hourglass_top</span>
        <p>{{ t('join.loading') }}</p>
      </div>

      <!-- Error / not found / expired -->
      <div v-else-if="state === 'error'" class="join-state">
        <span class="ms ms--lg join-state__icon--warn" aria-hidden="true"
          >link_off</span
        >
        <p class="join-state__label">{{ errorMsg }}</p>
        <router-link to="/" class="gala-btn gala-btn--outline join-state__btn">
          Go to Home
        </router-link>
      </div>

      <!-- Already a member -->
      <div v-else-if="state === 'already'" class="join-state">
        <span class="ms ms--lg join-state__icon--ok" aria-hidden="true"
          >check_circle</span
        >
        <p class="join-state__label">{{ t('join.alreadyMember') }}</p>
        <router-link
          :to="`/trip/${preview!.trip_id}/byahe`"
          class="gala-btn gala-btn--primary join-state__btn"
        >
          {{ t('join.goToTrip') }}
        </router-link>
      </div>

      <!-- Main join card -->
      <template v-else>
        <!-- Wordmark -->
        <div class="join-wordmark" aria-label="Gala">
          <span class="join-wordmark__text">Gala</span
          ><span class="join-wordmark__exclaim">!</span>
        </div>

        <div class="join-card">
          <div class="join-trip-info">
            <p class="join-trip-info__name">{{ preview!.trip_name }}</p>
            <p v-if="preview!.destination" class="join-trip-info__destination">
              <span class="ms ms--sm" aria-hidden="true">location_on</span>
              {{ preview!.destination }}
            </p>
            <p class="join-trip-info__members">
              {{
                t(
                  'join.members',
                  { n: preview!.member_count },
                  Number(preview!.member_count)
                )
              }}
            </p>
          </div>

          <!-- Authenticated user: show name + join -->
          <template v-if="authStore.session && !authStore.needsSetup">
            <div class="join-user-row">
              <MemberAvatar
                :name="authStore.profile?.display_name ?? '?'"
                size="md"
              />
              <span class="join-user-name">{{
                authStore.profile?.display_name
              }}</span>
            </div>
            <button
              type="button"
              class="gala-btn gala-btn--primary"
              :disabled="joining"
              @click="handleJoin"
            >
              {{ joining ? t('join.joining') : t('join.join') }}
            </button>
          </template>

          <!-- Anonymous: name input + join -->
          <template v-else-if="guestMode">
            <div class="join-field">
              <label class="join-label" for="guest-name">{{
                t('join.yourName')
              }}</label>
              <input
                id="guest-name"
                ref="nameInputRef"
                v-model="guestName"
                type="text"
                class="gala-input"
                :placeholder="t('join.yourNamePlaceholder')"
                :disabled="joining"
                maxlength="40"
                @keydown.enter="handleGuestJoin"
              />
              <p v-if="guestNameError" class="join-error" role="alert">{{
                guestNameError
              }}</p>
            </div>
            <button
              type="button"
              class="gala-btn gala-btn--primary"
              :disabled="joining || !guestName.trim()"
              @click="handleGuestJoin"
            >
              {{ joining ? t('join.joining') : t('join.join') }}
            </button>
          </template>

          <!-- Not authed: prompt to join as guest -->
          <template v-else>
            <button
              type="button"
              class="gala-btn gala-btn--primary"
              :disabled="joining"
              @click="startGuestFlow"
            >
              {{ t('join.joinAsGuest') }}
            </button>
            <router-link to="/auth/sign-in" class="join-signin-link">
              Already have an account? Sign in
            </router-link>
          </template>

          <p v-if="joinError" class="join-error" role="alert">{{
            joinError
          }}</p>
        </div>
      </template>
    </div>
  </q-page>
</template>

<script setup lang="ts">
import { ref, onMounted, nextTick } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { supabase } from '@/boot/supabase'
import { useAuthStore } from '@/stores/auth'
import MemberAvatar from '@/components/MemberAvatar.vue'

const { t } = useI18n()
const route = useRoute()
const router = useRouter()
const authStore = useAuthStore()

const token = route.params['token'] as string

type State = 'loading' | 'error' | 'already' | 'ready'
const state = ref<State>('loading')
const errorMsg = ref('')
const preview = ref<{
  trip_id: string
  trip_name: string
  destination: string | null
  member_count: number
  is_expired: boolean
} | null>(null)

const guestMode = ref(false)
const guestName = ref('')
const guestNameError = ref('')
const joining = ref(false)
const joinError = ref('')
const nameInputRef = ref<HTMLInputElement | null>(null)

onMounted(async () => {
  const { data, error } = await supabase.rpc('get_trip_preview', {
    p_token: token
  })

  if (error || !data || (Array.isArray(data) && data.length === 0)) {
    state.value = 'error'
    errorMsg.value = t('join.notFound')
    return
  }

  const row = Array.isArray(data) ? data[0] : data
  if (row.is_expired) {
    state.value = 'error'
    errorMsg.value = t('join.expired')
    return
  }

  preview.value = row

  // Check if already a member
  if (authStore.user) {
    const { data: member } = await supabase
      .from('trip_members')
      .select('id')
      .eq('trip_id', row.trip_id)
      .eq('profile_id', authStore.user.id)
      .eq('is_active', true)
      .maybeSingle()

    if (member) {
      state.value = 'already'
      return
    }
  }

  state.value = 'ready'
})

async function startGuestFlow() {
  joining.value = true
  const { error } = await supabase.auth.signInAnonymously()
  joining.value = false
  if (error) {
    joinError.value = t('join.errorJoin')
    return
  }
  // onAuthStateChange in auth store updates session; we need to reload profile
  await authStore.loadProfile()
  guestMode.value = true
  await nextTick()
  nameInputRef.value?.focus()
}

async function handleJoin() {
  if (!authStore.user || !preview.value) return
  joining.value = true
  joinError.value = ''

  const { error } = await supabase.from('trip_members').insert({
    trip_id: preview.value.trip_id,
    profile_id: authStore.user.id,
    role: 'member'
  })

  joining.value = false
  if (error) {
    joinError.value = t('join.errorJoin')
    return
  }
  void router.replace(`/trip/${preview.value.trip_id}/byahe`)
}

async function handleGuestJoin() {
  guestNameError.value = ''
  const name = guestName.value.trim()
  if (!name) {
    guestNameError.value = t('join.nameRequired')
    return
  }
  if (!authStore.user || !preview.value) return

  joining.value = true
  joinError.value = ''

  // Save display name
  await supabase
    .from('profiles')
    .update({ display_name: name })
    .eq('id', authStore.user.id)
  await authStore.loadProfile()

  // Join as guest
  const { error } = await supabase.from('trip_members').insert({
    trip_id: preview.value.trip_id,
    profile_id: authStore.user.id,
    role: 'guest'
  })

  joining.value = false
  if (error) {
    joinError.value = t('join.errorJoin')
    return
  }
  void router.replace(`/trip/${preview.value.trip_id}/byahe`)
}
</script>

<style scoped lang="scss">
.join-page {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 100vh;
  padding: 24px 24px env(safe-area-inset-bottom, 0);
  background: var(--gala-papel);
}

.join-inner {
  width: 100%;
  max-width: 400px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 28px;
}

.join-wordmark {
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

.join-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  text-align: center;
  color: var(--gala-muted);

  .ms {
    font-size: 48px !important;
  }
}

.join-state__icon--warn {
  color: var(--gala-danger-text);
}
.join-state__icon--ok {
  color: var(--gala-dahon-text);
}

.join-state__label {
  font-size: 1rem;
  color: var(--gala-tinta);
  margin: 0;
}

.join-state__btn {
  margin-top: 8px;
  max-width: 220px;
  text-decoration: none;
}

.join-card {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.join-trip-info {
  background: #fff;
  border: 1.5px solid var(--gala-card-border);
  border-radius: 16px;
  padding: 16px 20px;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.join-trip-info__name {
  font-family: var(--gala-font-title);
  font-size: 1.25rem;
  font-weight: 700;
  color: var(--gala-tinta);
  margin: 0;
}

.join-trip-info__destination {
  font-size: 0.875rem;
  color: var(--gala-muted);
  margin: 0;
  display: flex;
  align-items: center;
  gap: 2px;

  .ms {
    font-size: 14px !important;
  }
}

.join-trip-info__members {
  font-size: 0.8125rem;
  color: var(--gala-muted);
  margin: 4px 0 0;
}

.join-user-row {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  background: #fff;
  border: 1.5px solid var(--gala-card-border);
  border-radius: 12px;
}

.join-user-name {
  font-weight: 600;
  color: var(--gala-tinta);
  font-size: 0.9375rem;
}

.join-field {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.join-label {
  font-size: 0.875rem;
  font-weight: 600;
  color: var(--gala-tinta);
}

.join-error {
  font-size: 0.875rem;
  color: var(--gala-danger-text);
  margin: 0;
}

.join-signin-link {
  font-size: 0.875rem;
  color: var(--gala-dagat);
  text-decoration: none;
  text-align: center;
  min-height: 44px;
  display: flex;
  align-items: center;
  justify-content: center;
}
</style>
