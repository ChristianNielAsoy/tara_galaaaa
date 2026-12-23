import { defineBoot } from '@quasar/app-vite'
import { useAuthStore } from '@/stores/auth'
import { supabase } from '@/boot/supabase'

export default defineBoot(async () => {
  const authStore = useAuthStore()
  await authStore.init()

  // DEV ONLY — auto anon sign-in so DB foreign keys work without any credentials
  if (import.meta.env.DEV && !authStore.user) {
    await supabase.auth.signInAnonymously()
    await authStore.init()
  }
})
