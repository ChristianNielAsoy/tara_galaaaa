const routes = [
  // ─── Auth (no tab bar) ────────────────────────────────────────────────────
  {
    path: '/auth',
    component: () => import('@/layouts/AuthLayout.vue'),
    children: [
      {
        path: 'sign-in',
        component: () => import('@/pages/auth/SignInPage.vue')
      },
      {
        path: 'verify',
        component: () => import('@/pages/auth/VerifyPage.vue')
      },
      {
        path: 'setup',
        component: () => import('@/pages/auth/ProfileSetupPage.vue')
      }
    ]
  },

  // ─── Home root (tab bar: Home · Barkada · + · Inbox · Ako) ───────────────
  {
    path: '/',
    component: () => import('@/layouts/HomeLayout.vue'),
    meta: { requiresAuth: true },
    children: [
      { path: '', component: () => import('@/pages/home/HomePage.vue') },
      {
        path: 'barkada',
        component: () => import('@/pages/home/BarkadaPage.vue')
      },
      {
        path: 'barkada/:id',
        component: () => import('@/pages/home/BarkadaDetailPage.vue')
      },
      { path: 'inbox', component: () => import('@/pages/home/InboxPage.vue') },
      { path: 'ako', component: () => import('@/pages/home/AkoPage.vue') }
    ]
  },

  // ─── Trip (tab bar: Trip · Pera · + · Chat · Mapa) ───────────────────────
  {
    path: '/trip/:id',
    component: () => import('@/layouts/TripLayout.vue'),
    meta: { requiresAuth: true },
    children: [
      { path: '', redirect: 'byahe' },
      { path: 'byahe', component: () => import('@/pages/trip/TripPage.vue') },
      { path: 'ngayon', component: () => import('@/pages/trip/TodayPage.vue') },
      { path: 'pera', component: () => import('@/pages/trip/PeraPage.vue') },
      { path: 'chat', component: () => import('@/pages/trip/ChatPage.vue') },
      { path: 'mapa', component: () => import('@/pages/trip/MapaRoute.vue') },
      { path: 'recap', component: () => import('@/pages/trip/RecapPage.vue') },
      { path: 'docs', component: () => import('@/pages/trip/DocsPage.vue') }
    ]
  },

  // ─── Join via invite link (public — anon sign-in happens on the page) ─────
  {
    path: '/join/:token',
    component: () => import('@/pages/JoinPage.vue')
  },

  // ─── Legal (public, no tab bar) ───────────────────────────────────────
  // Linked from Ako "About & legal" and from the splash footer. Both pages
  // read bundled markdown — no runtime fetch, works offline.
  {
    path: '/privacy',
    component: () => import('@/pages/legal/PrivacyPage.vue')
  },
  {
    path: '/terms',
    component: () => import('@/pages/legal/TermsPage.vue')
  },

  // ─── 404 ─────────────────────────────────────────────────────────────────
  {
    path: '/:catchAll(.*)*',
    component: () => import('@/pages/ErrorNotFound.vue')
  }
]

// Dev-only routes — the entire branch is dropped from the production bundle
// by Vite's dead-code elimination because the condition is build-time constant.
if (import.meta.env.DEV) {
  routes.splice(routes.length - 1, 0, {
    path: '/dev/ui-kit',
    component: () => import('@/pages/dev/UiKitPage.vue')
  })
  routes.splice(routes.length - 1, 0, {
    path: '/dev/screens/1a',
    component: () => import('@/pages/dev/Screen1aPage.vue')
  })
  routes.splice(routes.length - 1, 0, {
    path: '/dev/screens/2a',
    component: () => import('@/pages/dev/Screen2aPage.vue')
  })
  routes.splice(routes.length - 1, 0, {
    path: '/dev/screens/4a',
    component: () => import('@/pages/dev/Screen4aPage.vue')
  })
  routes.splice(routes.length - 1, 0, {
    path: '/dev/screens/7a',
    component: () => import('@/pages/dev/Screen7aPage.vue')
  })
  routes.splice(routes.length - 1, 0, {
    path: '/dev/screens/3y',
    component: () => import('@/pages/dev/Screen3yPage.vue')
  })
  routes.splice(routes.length - 1, 0, {
    path: '/dev/screens/3a',
    component: () => import('@/pages/dev/Screen3aPage.vue')
  })
  routes.splice(routes.length - 1, 0, {
    path: '/dev/screens/5a',
    component: () => import('@/pages/dev/Screen5aPage.vue')
  })
  routes.splice(routes.length - 1, 0, {
    path: '/dev/screens/6d',
    component: () => import('@/pages/dev/Screen6dPage.vue')
  })
  routes.splice(routes.length - 1, 0, {
    path: '/dev/screens/6a',
    component: () => import('@/pages/dev/Screen6aPage.vue')
  })
  routes.splice(routes.length - 1, 0, {
    path: '/dev/screens/6e',
    component: () => import('@/pages/dev/Screen6ePage.vue')
  })
  routes.splice(routes.length - 1, 0, {
    path: '/dev/screens/1c',
    component: () => import('@/pages/dev/Screen1cPage.vue')
  })
  routes.splice(routes.length - 1, 0, {
    path: '/dev/screens/1v',
    component: () => import('@/pages/dev/Screen1vPage.vue')
  })
  routes.splice(routes.length - 1, 0, {
    path: '/dev/screens/0b',
    component: () => import('@/pages/dev/Screen0bPage.vue')
  })
  routes.splice(routes.length - 1, 0, {
    path: '/dev/screens/8c',
    component: () => import('@/pages/dev/Screen8cPage.vue')
  })
  routes.splice(routes.length - 1, 0, {
    path: '/dev/screens/1w',
    component: () => import('@/pages/dev/Screen1wPage.vue')
  })
  routes.splice(routes.length - 1, 0, {
    path: '/dev/screens/3x',
    component: () => import('@/pages/dev/Screen3xPage.vue')
  })
  routes.splice(routes.length - 1, 0, {
    path: '/dev/screens/3z',
    component: () => import('@/pages/dev/Screen3zPage.vue')
  })
  routes.splice(routes.length - 1, 0, {
    path: '/dev/screens/0d',
    component: () => import('@/pages/dev/Screen0dPage.vue')
  })
  routes.splice(routes.length - 1, 0, {
    path: '/dev/screens/5o',
    component: () => import('@/pages/dev/Screen5oPage.vue')
  })
  routes.splice(routes.length - 1, 0, {
    path: '/dev/screens/5ad',
    component: () => import('@/pages/dev/Screen5adPage.vue')
  })
  routes.splice(routes.length - 1, 0, {
    path: '/dev/screens/6u',
    component: () => import('@/pages/dev/Screen6uPage.vue')
  })
  routes.splice(routes.length - 1, 0, {
    path: '/dev/screens/6ad',
    component: () => import('@/pages/dev/Screen6adPage.vue')
  })
  routes.splice(routes.length - 1, 0, {
    path: '/dev/screens/6af',
    component: () => import('@/pages/dev/Screen6afPage.vue')
  })
  routes.splice(routes.length - 1, 0, {
    path: '/dev/screens/6ae',
    component: () => import('@/pages/dev/Screen6aePage.vue')
  })
  routes.splice(routes.length - 1, 0, {
    path: '/dev/screens/6ac',
    component: () => import('@/pages/dev/Screen6acPage.vue')
  })
  routes.splice(routes.length - 1, 0, {
    path: '/dev/screens/7h',
    component: () => import('@/pages/dev/Screen7hPage.vue')
  })
  routes.splice(routes.length - 1, 0, {
    path: '/dev/screens/8g',
    component: () => import('@/pages/dev/Screen8gPage.vue')
  })
  routes.splice(routes.length - 1, 0, {
    path: '/dev/screens/6aq',
    component: () => import('@/pages/dev/Screen6aqPage.vue')
  })
  // ─── Phase 4: Get in and join ──────────────────────────────────────────
  routes.splice(routes.length - 1, 0, {
    path: '/dev/screens/0a',
    component: () => import('@/pages/dev/Screen0aPage.vue')
  })
  routes.splice(routes.length - 1, 0, {
    path: '/dev/screens/0m',
    component: () => import('@/pages/dev/Screen0mPage.vue')
  })
  routes.splice(routes.length - 1, 0, {
    path: '/dev/screens/0i',
    component: () => import('@/pages/dev/Screen0iPage.vue')
  })
  routes.splice(routes.length - 1, 0, {
    path: '/dev/screens/0k',
    component: () => import('@/pages/dev/Screen0kPage.vue')
  })
  routes.splice(routes.length - 1, 0, {
    path: '/dev/screens/0j',
    component: () => import('@/pages/dev/Screen0jPage.vue')
  })
  routes.splice(routes.length - 1, 0, {
    path: '/dev/screens/0l',
    component: () => import('@/pages/dev/Screen0lPage.vue')
  })
  routes.splice(routes.length - 1, 0, {
    path: '/dev/screens/1b',
    component: () => import('@/pages/dev/Screen1bPage.vue')
  })
  routes.splice(routes.length - 1, 0, {
    path: '/dev/screens/1e',
    component: () => import('@/pages/dev/Screen1ePage.vue')
  })
  routes.splice(routes.length - 1, 0, {
    path: '/dev/screens/0g',
    component: () => import('@/pages/dev/Screen0gPage.vue')
  })
  routes.splice(routes.length - 1, 0, {
    path: '/dev/screens/0c',
    component: () => import('@/pages/dev/Screen0cPage.vue')
  })
  routes.splice(routes.length - 1, 0, {
    path: '/dev/screens/1l',
    component: () => import('@/pages/dev/Screen1lPage.vue')
  })
  routes.splice(routes.length - 1, 0, {
    path: '/dev/screens/1h',
    component: () => import('@/pages/dev/Screen1hPage.vue')
  })
  // ─── Phase 9: Ako ──────────────────────────────────────────────────────
  routes.splice(routes.length - 1, 0, {
    path: '/dev/screens/8a',
    component: () => import('@/pages/dev/Screen8aPage.vue')
  })
  routes.splice(routes.length - 1, 0, {
    path: '/dev/screens/8h',
    component: () => import('@/pages/dev/Screen8hPage.vue')
  })
  routes.splice(routes.length - 1, 0, {
    path: '/dev/screens/8d',
    component: () => import('@/pages/dev/Screen8dPage.vue')
  })
  routes.splice(routes.length - 1, 0, {
    path: '/dev/screens/8f',
    component: () => import('@/pages/dev/Screen8fPage.vue')
  })
  routes.splice(routes.length - 1, 0, {
    path: '/dev/screens/8i',
    component: () => import('@/pages/dev/Screen8iPage.vue')
  })
  routes.splice(routes.length - 1, 0, {
    path: '/dev/screens/8b',
    component: () => import('@/pages/dev/Screen8bPage.vue')
  })
  routes.splice(routes.length - 1, 0, {
    path: '/dev/screens/8k',
    component: () => import('@/pages/dev/Screen8kPage.vue')
  })
  routes.splice(routes.length - 1, 0, {
    path: '/dev/screens/8l',
    component: () => import('@/pages/dev/Screen8lPage.vue')
  })
  routes.splice(routes.length - 1, 0, {
    path: '/dev/screens/8m',
    component: () => import('@/pages/dev/Screen8mPage.vue')
  })
  // ─── Phase 3: Money ────────────────────────────────────────────────────
  routes.splice(routes.length - 1, 0, {
    path: '/dev/screens/6b',
    component: () => import('@/pages/dev/Screen6bPage.vue')
  })
  routes.splice(routes.length - 1, 0, {
    path: '/dev/screens/6l',
    component: () => import('@/pages/dev/Screen6lPage.vue')
  })
  routes.splice(routes.length - 1, 0, {
    path: '/dev/screens/6k',
    component: () => import('@/pages/dev/Screen6kPage.vue')
  })
  routes.splice(routes.length - 1, 0, {
    path: '/dev/screens/6c',
    component: () => import('@/pages/dev/Screen6cPage.vue')
  })
  routes.splice(routes.length - 1, 0, {
    path: '/dev/screens/6n',
    component: () => import('@/pages/dev/Screen6nPage.vue')
  })
  routes.splice(routes.length - 1, 0, {
    path: '/dev/screens/6v',
    component: () => import('@/pages/dev/Screen6vPage.vue')
  })
  routes.splice(routes.length - 1, 0, {
    path: '/dev/screens/6s',
    component: () => import('@/pages/dev/Screen6sPage.vue')
  })
  routes.splice(routes.length - 1, 0, {
    path: '/dev/screens/7c',
    component: () => import('@/pages/dev/Screen7cPage.vue')
  })
  routes.splice(routes.length - 1, 0, {
    path: '/dev/screens/0e',
    component: () => import('@/pages/dev/Screen0ePage.vue')
  })
  routes.splice(routes.length - 1, 0, {
    path: '/dev/screens/6r',
    component: () => import('@/pages/dev/Screen6rPage.vue')
  })
  // ─── Phase 5: People and settings of a trip ────────────────────────────
  routes.splice(routes.length - 1, 0, {
    path: '/dev/screens/1x',
    component: () => import('@/pages/dev/Screen1xPage.vue')
  })
  routes.splice(routes.length - 1, 0, {
    path: '/dev/screens/1f',
    component: () => import('@/pages/dev/Screen1fPage.vue')
  })
  routes.splice(routes.length - 1, 0, {
    path: '/dev/screens/1n',
    component: () => import('@/pages/dev/Screen1nPage.vue')
  })
  routes.splice(routes.length - 1, 0, {
    path: '/dev/screens/1o',
    component: () => import('@/pages/dev/Screen1oPage.vue')
  })
  routes.splice(routes.length - 1, 0, {
    path: '/dev/screens/1u',
    component: () => import('@/pages/dev/Screen1uPage.vue')
  })
  routes.splice(routes.length - 1, 0, {
    path: '/dev/screens/1g',
    component: () => import('@/pages/dev/Screen1gPage.vue')
  })
  routes.splice(routes.length - 1, 0, {
    path: '/dev/screens/1r',
    component: () => import('@/pages/dev/Screen1rPage.vue')
  })
  routes.splice(routes.length - 1, 0, {
    path: '/dev/screens/1s',
    component: () => import('@/pages/dev/Screen1sPage.vue')
  })
  routes.splice(routes.length - 1, 0, {
    path: '/dev/screens/1m',
    component: () => import('@/pages/dev/Screen1mPage.vue')
  })
  routes.splice(routes.length - 1, 0, {
    path: '/dev/screens/1i',
    component: () => import('@/pages/dev/Screen1iPage.vue')
  })
  routes.splice(routes.length - 1, 0, {
    path: '/dev/screens/1j',
    component: () => import('@/pages/dev/Screen1jPage.vue')
  })
  routes.splice(routes.length - 1, 0, {
    path: '/dev/screens/1d',
    component: () => import('@/pages/dev/Screen1dPage.vue')
  })
  // ─── Phase 6: Decide and Collect details ───────────────────────────────
  routes.splice(routes.length - 1, 0, {
    path: '/dev/screens/2b',
    component: () => import('@/pages/dev/Screen2bPage.vue')
  })
  routes.splice(routes.length - 1, 0, {
    path: '/dev/screens/2d',
    component: () => import('@/pages/dev/Screen2dPage.vue')
  })
  routes.splice(routes.length - 1, 0, {
    path: '/dev/screens/2h',
    component: () => import('@/pages/dev/Screen2hPage.vue')
  })
  routes.splice(routes.length - 1, 0, {
    path: '/dev/screens/2i',
    component: () => import('@/pages/dev/Screen2iPage.vue')
  })
  routes.splice(routes.length - 1, 0, {
    path: '/dev/screens/2e',
    component: () => import('@/pages/dev/Screen2ePage.vue')
  })
  routes.splice(routes.length - 1, 0, {
    path: '/dev/screens/2g',
    component: () => import('@/pages/dev/Screen2gPage.vue')
  })
  routes.splice(routes.length - 1, 0, {
    path: '/dev/screens/2c',
    component: () => import('@/pages/dev/Screen2cPage.vue')
  })
  routes.splice(routes.length - 1, 0, {
    path: '/dev/screens/4b',
    component: () => import('@/pages/dev/Screen4bPage.vue')
  })
  routes.splice(routes.length - 1, 0, {
    path: '/dev/screens/4c',
    component: () => import('@/pages/dev/Screen4cPage.vue')
  })
  routes.splice(routes.length - 1, 0, {
    path: '/dev/screens/4d',
    component: () => import('@/pages/dev/Screen4dPage.vue')
  })
  routes.splice(routes.length - 1, 0, {
    path: '/dev/screens/2m',
    component: () => import('@/pages/dev/Screen2mPage.vue')
  })
  routes.splice(routes.length - 1, 0, {
    path: '/dev/screens/4e',
    component: () => import('@/pages/dev/Screen4ePage.vue')
  })
  // ─── Phase 7: Plan details ─────────────────────────────────────────────
  routes.splice(routes.length - 1, 0, {
    path: '/dev/screens/3w',
    component: () => import('@/pages/dev/Screen3wPage.vue')
  })
  routes.splice(routes.length - 1, 0, {
    path: '/dev/screens/3f',
    component: () => import('@/pages/dev/Screen3fPage.vue')
  })
  routes.splice(routes.length - 1, 0, {
    path: '/dev/screens/3o',
    component: () => import('@/pages/dev/Screen3oPage.vue')
  })
  routes.splice(routes.length - 1, 0, {
    path: '/dev/screens/3m',
    component: () => import('@/pages/dev/Screen3mPage.vue')
  })
  routes.splice(routes.length - 1, 0, {
    path: '/dev/screens/3n',
    component: () => import('@/pages/dev/Screen3nPage.vue')
  })
  routes.splice(routes.length - 1, 0, {
    path: '/dev/screens/3c',
    component: () => import('@/pages/dev/Screen3cPage.vue')
  })
  routes.splice(routes.length - 1, 0, {
    path: '/dev/screens/3h',
    component: () => import('@/pages/dev/Screen3hPage.vue')
  })
  routes.splice(routes.length - 1, 0, {
    path: '/dev/screens/3b',
    component: () => import('@/pages/dev/Screen3bPage.vue')
  })
  routes.splice(routes.length - 1, 0, {
    path: '/dev/screens/3d',
    component: () => import('@/pages/dev/Screen3dPage.vue')
  })
  routes.splice(routes.length - 1, 0, {
    path: '/dev/screens/3k',
    component: () => import('@/pages/dev/Screen3kPage.vue')
  })
  // ─── Phase 8: Today, chat and safety ───────────────────────────────────
  routes.splice(routes.length - 1, 0, {
    path: '/dev/screens/5z',
    component: () => import('@/pages/dev/Screen5zPage.vue')
  })
  routes.splice(routes.length - 1, 0, {
    path: '/dev/screens/5c',
    component: () => import('@/pages/dev/Screen5cPage.vue')
  })
  routes.splice(routes.length - 1, 0, {
    path: '/dev/screens/5n',
    component: () => import('@/pages/dev/Screen5nPage.vue')
  })
  routes.splice(routes.length - 1, 0, {
    path: '/dev/screens/5g',
    component: () => import('@/pages/dev/Screen5gPage.vue')
  })
}

export default routes
