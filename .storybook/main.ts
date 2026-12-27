import type { StorybookConfig } from '@storybook/vue3-vite';

// Stories live next to their component; the project's vite.config.ts (Vue, Tailwind, `@` alias) is reused.
const config: StorybookConfig = {
  stories: ['../src/**/*.stories.ts'],
  framework: '@storybook/vue3-vite',
  // Without the app's service worker: it would try to precache Storybook's own large files and fail the build.
  viteFinal: (vite) => ({
    ...vite,
    plugins: (vite.plugins ?? [])
      .flat()
      .filter((p) => !(p && typeof p === 'object' && 'name' in p && p.name.startsWith('vite-plugin-pwa'))),
  }),
};

export default config;
