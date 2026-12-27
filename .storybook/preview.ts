import { createPinia } from 'pinia';
import { setup, type Preview } from '@storybook/vue3-vite';
import { createMemoryHistory, createRouter } from 'vue-router';
import '../src/app/styles.css';
import { i18n } from '../src/shared/i18n/i18n';

// The app's plugins, so components that use them render as in the app.
setup((app) => {
  app.use(createPinia());
  app.use(i18n);
  // SlButton renders router links; any path resolves to an empty page.
  app.use(createRouter({ history: createMemoryHistory(), routes: [{ path: '/:path(.*)*', component: { render: () => null } }] }));
});

const preview: Preview = {
  globalTypes: {
    theme: {
      description: 'Theme',
      toolbar: { title: 'Theme', icon: 'mirror', items: ['science-lab-light', 'science-lab-dark'], dynamicTitle: true },
    },
  },
  initialGlobals: { theme: 'science-lab-light' },
  decorators: [
    (story, context) => {
      document.documentElement.dataset.theme = context.globals.theme as string;
      return { components: { story }, template: '<div class="bg-base-100 p-4 text-base-content"><story /></div>' };
    },
  ],
  parameters: { layout: 'fullscreen', controls: { expanded: true } },
};

export default preview;
