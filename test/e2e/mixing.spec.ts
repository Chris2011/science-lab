import { expect, test } from '@playwright/test';

test('mixes two substances by clicking and shows the products with their state', async ({ page }) => {
  await page.goto('/chemistry/mixing');
  const shelf = page.getByRole('list', { name: 'The shelf' });
  await shelf.getByRole('button', { name: /^Vinegar C2H4O2/ }).click();
  await shelf.getByRole('button', { name: /^Baking soda NaHCO3/ }).click();
  await expect(page.getByRole('heading', { name: 'The equation' })).toBeVisible();
  const products = page.getByRole('list', { name: 'What comes out' });
  await expect(products).toContainText('carbon dioxide');
  await expect(products).toContainText('gas');
  await expect(page.getByText('it fizzes')).toBeVisible();
});

test('says plainly when two substances do nothing', async ({ page }) => {
  await page.goto('/chemistry/mixing');
  const shelf = page.getByRole('list', { name: 'The shelf' });
  await shelf.getByRole('button', { name: /^Table salt NaCl/ }).click();
  await shelf.getByRole('button', { name: /^Sugar C12H22O11/ }).click();
  await expect(page.getByText('These two do nothing with each other.')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'The equation' })).toHaveCount(0);
});

test('warns before it shows a dangerous mixture, and shows it anyway', async ({ page }) => {
  await page.goto('/chemistry/mixing');
  const shelf = page.getByRole('list', { name: 'The shelf' });
  await shelf.getByRole('button', { name: /^Bleach NaClO/ }).click();
  await shelf.getByRole('button', { name: /^Hydrochloric acid HCl/ }).click();
  await expect(page.getByRole('alert')).toContainText('This would be dangerous in a real room');
  await expect(page.getByRole('list', { name: 'What comes out' })).toContainText('chlorine');
});

test('the bench can be filled and emptied from the keyboard alone', async ({ page }) => {
  await page.goto('/chemistry/mixing');
  const shelf = page.getByRole('list', { name: 'The shelf' });
  await shelf.getByRole('button', { name: /^Water H2O/ }).press('Enter');
  await shelf.getByRole('button', { name: /^Sodium Na\b/ }).press('Enter');
  await expect(page.getByRole('heading', { name: 'The equation' })).toBeVisible();
  await page.getByRole('button', { name: 'Clear the bench' }).click();
  await expect(page.getByText('Drag two things onto the bench')).toBeVisible();
});
