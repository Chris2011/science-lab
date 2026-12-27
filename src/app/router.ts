import { createRouter, createWebHistory } from 'vue-router';

/** One route per page; each page lives in its feature folder and loads on demand. */
export const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/', name: 'home', component: () => import('@/home/HomePage.vue') },
    { path: '/:pathMatch(.*)*', name: 'not-found', component: () => import('@/home/NotFoundPage.vue') },
  ],
});
