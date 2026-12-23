import { defineRouter } from '@quasar/app-vite'
import {
  createMemoryHistory,
  createRouter,
  createWebHashHistory,
  createWebHistory,
} from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import routes from './routes.js'

export default defineRouter(() => {
  const createHistory = import.meta.env.QUASAR_SERVER
    ? createMemoryHistory
    : import.meta.env.QUASAR_VUE_ROUTER_MODE === 'history'
      ? createWebHistory
      : createWebHashHistory

  const Router = createRouter({
    scrollBehavior: () => ({ left: 0, top: 0 }),
    routes,
    history: createHistory(import.meta.env.QUASAR_VUE_ROUTER_BASE),
  })

  // Auth guard: routes with meta.requiresAuth need a signed-in user.
  // Public routes (/auth/*, /join/:token, 404) pass through.
  Router.beforeEach((to) => {
    const authStore = useAuthStore()
    if (to.meta?.requiresAuth && !authStore.user) {
      return { path: '/auth/sign-in', query: { redirect: to.fullPath } }
    }
    return true
  })

  return Router
})
