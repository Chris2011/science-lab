import { createRouter, createWebHistory } from 'vue-router';

/** One route per page; each page lives in its feature folder and loads on demand. */
export const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/', name: 'home', component: () => import('@/home/HomePage.vue') },
    { path: '/chemistry/inside', name: 'substances', component: () => import('@/substances/SubstancesPage.vue') },
    { path: '/chemistry/inside/:id', name: 'substance', component: () => import('@/substances/SubstancePage.vue'), props: true },
    { path: '/chemistry/elements', name: 'elements', component: () => import('@/elements/ElementsPage.vue') },
    { path: '/chemistry/elements/:symbol', name: 'element', component: () => import('@/elements/ElementPage.vue'), props: true },
    { path: '/chemistry/orbitals', name: 'orbitals', component: () => import('@/orbitals/OrbitalsPage.vue') },
    { path: '/chemistry/build', name: 'bonding', component: () => import('@/bonding/BondingPage.vue') },
    { path: '/chemistry/reactions', name: 'reactions', component: () => import('@/reactions/ReactionsPage.vue') },
    { path: '/chemistry/acids', name: 'acids', component: () => import('@/acids/AcidsPage.vue') },
    { path: '/biology/cell', name: 'cell', component: () => import('@/cell/CellPage.vue') },
    { path: '/biology/leaf', name: 'leaf', component: () => import('@/leaf/LeafPage.vue') },
    { path: '/biology/blood', name: 'blood', component: () => import('@/blood/BloodPage.vue') },
    { path: '/biology/body', name: 'body', component: () => import('@/body/BodyPage.vue') },
    { path: '/biology/dna', name: 'dna', component: () => import('@/dna/DnaPage.vue') },
    { path: '/biology/evolution', name: 'evolution', component: () => import('@/evolution/EvolutionPage.vue') },
    { path: '/physics/motion', name: 'motion', component: () => import('@/motion/MotionPage.vue') },
    { path: '/physics/energy', name: 'energy', component: () => import('@/energy/EnergyPage.vue') },
    { path: '/physics/planets', name: 'planets', component: () => import('@/planets/PlanetsPage.vue') },
    { path: '/physics/waves', name: 'waves', component: () => import('@/waves/WavesPage.vue') },
    { path: '/physics/light', name: 'light', component: () => import('@/light/LightPage.vue') },
    { path: '/physics/circuit', name: 'circuit', component: () => import('@/circuit/CircuitPage.vue') },
    { path: '/paths/sun-to-muscle', name: 'sunToMuscle', component: () => import('@/paths/SunToMusclePage.vue') },
    { path: '/paths/breath', name: 'breath', component: () => import('@/paths/breath/BreathPage.vue') },
    { path: '/paths/stardust', name: 'stardust', component: () => import('@/paths/stardust/StardustPage.vue') },
    { path: '/:pathMatch(.*)*', name: 'not-found', component: () => import('@/home/NotFoundPage.vue') },
  ],
  scrollBehavior: (to, from, saved) => saved ?? (to.hash ? { el: to.hash } : to.path === from.path ? {} : { top: 0 }),
});
