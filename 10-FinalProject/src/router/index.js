import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '@/views/HomeView.vue'
import ApartmentsView from '@/views/ApartmentsView.vue'
import ApartmentDetailView from '@/views/ApartmentDetailView.vue'
import ReservationsView from '@/views/ReservationsView.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: HomeView,
      meta: { title: 'Domov | Apartmány' },
    },
    {
      path: '/apartments',
      name: 'apartments',
      component: ApartmentsView,
      meta: { title: 'Apartmány' },
    },
    {
      path: '/apartments/:slug',
      name: 'apartment-detail',
      component: ApartmentDetailView,
      props: true,
      meta: { title: 'Detail apartmánu' },
    },
    {
      path: '/reservations',
      name: 'reservations',
      component: ReservationsView,
      meta: { title: 'Moje rezervácie' },
    },
    {
      path: '/:pathMatch(.*)*',
      redirect: { name: 'home' },
    },
  ],
  scrollBehavior(_to, _from, savedPosition) { 
    if (savedPosition) {
      return savedPosition
    }
    return { top: 0 }
  },
})

router.afterEach((to) => {
  if (to.meta?.title) {
    document.title = to.meta.title
  }
})

export default router