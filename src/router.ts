import { createRouter, createWebHistory } from 'vue-router'
import PetsView from './views/PetsView.vue'
import AuthView from './views/AuthView.vue'
import ProfileView from './views/ProfileView.vue'
import SponsorsView from './views/SponsorsView.vue'
import { getTokenRole } from './api'
export const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', name: 'pets', component: PetsView },
    {
      path: '/login',
      name: 'login',
      component: AuthView,
      props: { mode: 'login' },
    },
    {
      path: '/register',
      name: 'register',
      component: AuthView,
      props: { mode: 'register' },
    },
    { path: '/profile', name: 'profile', component: ProfileView },
    {
      path: '/admin/sponsors',
      name: 'admin-sponsors',
      component: SponsorsView,
      meta: { requiresAdmin: true },
    },
  ],
  scrollBehavior: () => ({ top: 0 }),
})
router.beforeEach((to) => {
  if (to.meta.requiresAdmin && getTokenRole() !== 'admin') {
    return getTokenRole() ? '/' : '/login'
  }
})
