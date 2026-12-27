import { createRouter, createWebHistory } from 'vue-router';

/** One route per page; each page lives in its feature folder and loads on demand. */
export const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/', name: 'home', component: () => import('@/home/HomePage.vue') },
    { path: '/chemistry/elements', name: 'elements', component: () => import('@/elements/ElementsPage.vue') },
    { path: '/chemistry/elements/:symbol', name: 'element', component: () => import('@/elements/ElementPage.vue'), props: true },
    { path: '/chemistry/reactions', name: 'reactions', component: () => import('@/reactions/ReactionsPage.vue') },
    { path: '/:pathMatch(.*)*', name: 'not-found', component: () => import('@/home/NotFoundPage.vue') },
  ],
  scrollBehavior: (to, from, saved) => saved ?? (to.hash ? { el: to.hash } : to.path === from.path ? {} : { top: 0 }),
});
