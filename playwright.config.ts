import { defineConfig, devices } from '@playwright/test';

/**
 * Browser tests against the dev server, in the installed Google Chrome (PW_CHANNEL=chromium uses Playwright's own
 * browser after `npx playwright install chromium`). Desktop and phone width, as the rules ask.
 */
const PORT = 5199;
const channel = process.env.PW_CHANNEL ?? 'chrome';

export default defineConfig({
  testDir: 'test/e2e',
  fullyParallel: true,
  reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : 'list',
  retries: process.env.CI ? 1 : 0,
  use: { baseURL: `http://localhost:${PORT}`, trace: 'retain-on-failure', locale: 'en-US' },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], channel } },
    { name: 'phone', use: { ...devices['Desktop Chrome'], channel, viewport: { width: 375, height: 812 } } },
  ],
  webServer: { command: `npm run dev -- --port ${PORT}`, url: `http://localhost:${PORT}`, reuseExistingServer: !process.env.CI },
});
