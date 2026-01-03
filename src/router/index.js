import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'
import RequestDetails from '../views/RequestDetails.vue'
const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: HomeView,
    },
    {
      path: '/requests/:id',
      name: 'request-detail',
      component: RequestDetails,
      props: true,
    },
  ],
})

export default router
