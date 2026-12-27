import { expect, test } from '@playwright/test';

test('the start page shows the app and switches the theme', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Science Lab');

  // a page that arrives as finished HTML reacts only once its script runs, so click until it does
  await expect(async () => {
    await page.getByRole('button', { name: 'Dark theme' }).click({ timeout: 1000 });
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'science-lab-dark', { timeout: 1000 });
  }).toPass();
});

test('an unknown address shows the not-found page with a way back', async ({ page }) => {
  await page.goto('/nowhere');
  await page.getByRole('link', { name: 'Back to the start' }).click();
  await expect(page).toHaveURL('/');
});
