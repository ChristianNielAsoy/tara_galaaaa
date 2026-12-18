const routes = [
  {
    path: '/',
    component: () => import('@/layouts/HomeLayout.vue'),
    children: [
      { path: '', component: () => import('@/pages/home/HomePage.vue') },
      { path: 'barkada', component: () => import('@/pages/home/BarkadaPage.vue') },
      { path: 'inbox', component: () => import('@/pages/home/InboxPage.vue') },
      { path: 'ako', component: () => import('@/pages/home/AkoPage.vue') },
    ],
  },
  {
    path: '/trip/:id',
    component: () => import('@/layouts/TripLayout.vue'),
    children: [
      { path: '', redirect: 'byahe' },
      { path: 'byahe', component: () => import('@/pages/trip/TripPage.vue') },
      { path: 'pera', component: () => import('@/pages/trip/PeraPage.vue') },
      { path: 'chat', component: () => import('@/pages/trip/ChatPage.vue') },
      { path: 'mapa', component: () => import('@/pages/trip/MapaPage.vue') },
    ],
  },
  {
    path: '/join/:token',
    component: () => import('@/pages/JoinPage.vue'),
  },
  {
    path: '/:catchAll(.*)*',
    component: () => import('@/pages/ErrorNotFound.vue'),
  },
]

export default routes
