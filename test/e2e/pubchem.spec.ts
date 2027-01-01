import { expect, test } from '@playwright/test';

/**
 * PubChem is answered from here, not called for real: a test must not depend on someone else's
 * service being up, and CI should send it no traffic.
 */
const CAFFEINE = {
  CID: 2519,
  Title: 'Caffeine',
  MolecularFormula: 'C8H10N4O2',
  MolecularWeight: '194.19',
  IUPACName: '1,3,7-trimethylpurine-2,6-dione',
};

test.beforeEach(async ({ page }) => {
  await page.route('**/pubchem.ncbi.nlm.nih.gov/**', async (route) => {
    const url = route.request().url();
    if (url.includes('/PNG')) {
      // a 1x1 gif is enough: the test checks that the picture is asked for, not what it looks like
      const body = Buffer.from('R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7', 'base64');
      return route.fulfill({ status: 200, contentType: 'image/gif', body });
    }
    if (url.includes('/cids/JSON')) {
      return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ IdentifierList: { CID: [2519] } }) });
    }
    if (url.includes('/property/')) {
      const body = JSON.stringify({ PropertyTable: { Properties: [CAFFEINE] } });
      return route.fulfill({ status: 200, contentType: 'application/json', body });
    }
    return route.fulfill({ status: 404, contentType: 'application/json', body: '{}' });
  });
});

test('searches PubChem and offers the substance that is also here', async ({ page }) => {
  await page.goto('/pubchem');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Every substance there is');

  await page.getByRole('searchbox', { name: 'Search PubChem' }).fill('caffeine');
  await expect(page.getByRole('heading', { name: 'Caffeine' })).toBeVisible();
  await expect(page.getByText('194.19 g/mol')).toBeVisible();

  // caffeine is one of the substances here, so the hit links into the 3D view
  await page.getByRole('link', { name: 'Zoom into it here' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Caffeine');
});

test('says so when PubChem has nothing, without breaking the page', async ({ page }) => {
  await page.route('**/pubchem.ncbi.nlm.nih.gov/**', (route) =>
    route.fulfill({ status: 404, contentType: 'application/json', body: '{}' }),
  );
  await page.goto('/pubchem');
  await page.getByRole('searchbox', { name: 'Search PubChem' }).fill('zzzznothing');
  await expect(page.getByRole('heading', { name: /PubChem has nothing/ })).toBeVisible();
});

test('tells the reader when PubChem cannot be reached', async ({ page }) => {
  await page.route('**/pubchem.ncbi.nlm.nih.gov/**', (route) => route.abort('failed'));
  await page.goto('/pubchem');
  await page.getByRole('searchbox', { name: 'Search PubChem' }).fill('caffeine');
  await expect(page.getByText(/could not be reached/)).toBeVisible();
});
