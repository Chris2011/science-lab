import { expect, test } from '@playwright/test';

test('zooms from the glass of water to a hydrogen atom and on to the periodic table', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('What is inside water?');
  await page.getByRole('button', { name: 'Zoom in' }).click();
  await expect(page.getByRole('heading', { name: 'Many molecules' })).toBeVisible();
  await page.getByRole('button', { name: 'Zoom in' }).click();
  // wait for the stage to arrive before picking an atom out of it, as every other step here does
  await expect(page.getByRole('heading', { name: 'One molecule' })).toBeVisible();
  await page.getByRole('button', { name: 'Hydrogen' }).click();
  await expect(page.getByRole('heading', { name: 'One atom' })).toBeVisible();
  await page.getByRole('link', { name: 'Hydrogen in the periodic table' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Hydrogen');
});

test('builds water atom by atom', async ({ page }) => {
  await page.goto('/chemistry/build');
  const atoms = page.getByRole('group', { name: 'Add an atom' });
  await atoms.getByRole('button', { name: 'Oxygen' }).click();
  await atoms.getByRole('button', { name: 'Hydrogen' }).click();
  await atoms.getByRole('button', { name: 'Hydrogen' }).click();
  await expect(page.getByRole('heading', { name: 'Water' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Found: 1 of 23' })).toBeVisible();
});

test('keeps a solved quiz question after a reload', async ({ page }) => {
  await page.goto('/chemistry/inside');
  await page.getByRole('button', { name: 'A water molecule' }).click();
  await expect(page.getByText('Solved', { exact: true })).toBeVisible();
  await page.goto('/');
  await expect(page.getByText('Quiz: 1 of 3 solved')).toBeVisible();
});

test('switches the theme', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Dark theme' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'science-lab-dark');
});

// one test per page, so the time limit does not depend on how many pages there are
for (const path of [
  '/',
  '/index',
  '/exercises/build',
  '/exercises/balance',
  '/exercises/gene',
  '/exercises/breed',
  '/exercises/aim',
  '/exercises/wire',
  '/exercises/mix',
  '/exercises/battery',
  '/exercises/atom',
  '/exercises/family',
  '/exercises/divide',
  '/exercises/web',
  '/exercises/lens',
  '/exercises/orbit',
  '/exercises/date',
  '/exercises/shift',
  '/exercises/match',
  '/exercises/float',
  '/exercises/alloy',
  '/exercises/dose',
  '/exercises/insulate',
  '/exercises/burn',
  '/exercises/culture',
  '/exercises/chip',
  '/chemistry/elements',
  '/chemistry/orbitals',
  '/chemistry/build',
  '/chemistry/reactions',
  '/chemistry/mixing',
  '/chemistry/acids',
  '/chemistry/battery',
  '/chemistry/states',
  '/chemistry/rates',
  '/chemistry/carbon',
  '/chemistry/solutions',
  '/chemistry/equilibrium',
  '/biology/cell',
  '/biology/leaf',
  '/biology/blood',
  '/biology/body',
  '/biology/nerves',
  '/biology/senses',
  '/biology/immunity',
  '/biology/protein',
  '/biology/division',
  '/biology/dna',
  '/biology/heredity',
  '/biology/ecosystems',
  '/physics/motion',
  '/physics/energy',
  '/physics/pressure',
  '/chemistry/metals',
  '/chemistry/fire',
  '/biology/microbes',
  '/physics/chips',
  '/biology/hormones',
  '/physics/heat',
  '/physics/planets',
  '/physics/light',
  '/physics/circuit',
  '/physics/magnets',
  '/physics/radioactivity',
  '/physics/sound',
  '/physics/relativity',
  '/physics/quantum',
  '/paths/sun-to-muscle',
  '/paths/breath',
  '/paths/stardust',
]) {
  test(`${path} does not scroll sideways`, async ({ page }) => {
    await page.goto(path);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
  });
}

test('an unknown address shows the not-found page with a way back', async ({ page }) => {
  await page.goto('/nowhere');
  await page.getByRole('link', { name: 'Back to the start' }).click();
  await expect(page).toHaveURL('/');
});

test('offers no account when the build has no keys for one', async ({ page }) => {
  // CI builds without VITE_SUPABASE_URL, so the whole feature must be absent – not merely hidden (ADR-009)
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Your progress' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Your account' })).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Sign in with GitHub' })).toHaveCount(0);
});
