import { defineConfig, mergeConfig } from 'vitest/config';
import viteConfig from './vite.config.ts';

export default mergeConfig(
  viteConfig,
  defineConfig({
    test: {
      environment: 'happy-dom',
      include: ['test/unit/**/*.test.ts'],
      // A busy machine (a virus scanner reading every file) slows tests that read files; 5 s timed out at random.
      testTimeout: 15_000,
    },
  }),
);
