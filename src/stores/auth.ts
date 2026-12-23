import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { Session, User } from '@supabase/supabase-js'
import { supabase } from '@/boot/supabase'

export interface Profile {
  id: string
  display_name: string
  avatar_url: string | null
  default_currency: string
  is_deleted: boolean
  created_at: string
}

export const useAuthStore = defineStore('auth', () => {
  const session = ref<Session | null>(null)
  const user = ref<User | null>(null)
  const profile = ref<Profile | null>(null)
  const loading = ref(true)
  // Guard: Pinia stores are singletons, but init() may be called twice in dev
  // (boot calls it once before anon sign-in and once after). The listener must
  // only be registered once or auth state changes fire twice per event.
  const listenerRegistered = ref(false)

  // Trigger auto-creates profile with display_name='User'; until changed, setup is needed
  const needsSetup = computed(
    () =>
      !!session.value &&
      (!profile.value || profile.value.display_name === 'User')
  )

  async function loadProfile() {
    if (!user.value) return
    const { data } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.value.id)
      .single()
    if (data) profile.value = data as Profile
  }

  async function init() {
    const { data } = await supabase.auth.getSession()
    session.value = data.session
    user.value = data.session?.user ?? null
    if (user.value) await loadProfile()
    loading.value = false

    if (!listenerRegistered.value) {
      listenerRegistered.value = true
      supabase.auth.onAuthStateChange(async (_event, newSession) => {
        session.value = newSession
        user.value = newSession?.user ?? null
        if (user.value) {
          await loadProfile()
        } else {
          profile.value = null
        }
      })
    }
  }

  async function signOut() {
    await supabase.auth.signOut()
    session.value = null
    user.value = null
    profile.value = null
  }

  return {
    session,
    user,
    profile,
    loading,
    needsSetup,
    init,
    loadProfile,
    signOut
  }
})
