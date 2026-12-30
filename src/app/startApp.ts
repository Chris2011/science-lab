import { createPinia } from 'pinia';
import { createApp } from 'vue';
import { router } from '@/app/router';
import { registerServiceWorker, statusOfPage } from '@/offline/serviceWorker';
import { i18n } from '@/shared/i18n/i18n';
import App from './App.vue';

/**
 * Only wires the features together and mounts the app. Each feature sets itself up with its own
 * `start…`/`register…` function; logic does not belong here.
 */
export async function startApp(mount: string | Element = '#app') {
  const app = createApp(App);
  app.use(createPinia());
  app.use(i18n);
  app.use(router);
  await router.isReady();
  app.mount(mount);
  void registerServiceWorker({
    base: import.meta.env.BASE_URL,
    container: navigator.serviceWorker,
    status: statusOfPage(performance.getEntriesByType('navigation')),
  }).catch((error: unknown) => console.warn('[science-lab] offline mode not available', error));
  return app;
}
