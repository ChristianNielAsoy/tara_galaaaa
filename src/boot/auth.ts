import { defineBoot } from '@quasar/app-vite'
import { useAuthStore } from '@/stores/auth'

export default defineBoot(async () => {
  const authStore = useAuthStore()
  await authStore.init()
})
