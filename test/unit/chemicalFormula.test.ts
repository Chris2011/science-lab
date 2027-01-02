import { readFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { mount } from '@vue/test-utils';
import { expect, test } from 'vitest';
import ChemicalFormula from '@/molecules/ChemicalFormula.vue';

const render = (formula: string) => mount(ChemicalFormula, { props: { formula } });

test('sets the numbers low and leaves the letters alone', () => {
  const page = render('H2O');
  expect(page.html()).toContain('<sub>2</sub>');
  // the reader still sees the formula itself, not a string with markup in it
  expect(page.text()).toBe('H2O');
});

test('a formula without a number is shown unchanged', () => {
  const page = render('NaCl');
  expect(page.find('sub').exists()).toBe(false);
  expect(page.text()).toBe('NaCl');
});

test('sets every number low, including the ones after a bracket and the two-digit ones', () => {
  expect(
    render('Ca(OH)2')
      .findAll('sub')
      .map((one) => one.text()),
  ).toEqual(['2']);
  expect(
    render('Fe2(SO4)3')
      .findAll('sub')
      .map((one) => one.text()),
  ).toEqual(['2', '4', '3']);
  expect(
    render('C12H22O11')
      .findAll('sub')
      .map((one) => one.text()),
  ).toEqual(['12', '22', '11']);
});

test('keeps the brackets outside the low numbers, where they belong', () => {
  // "Pb(NO3)2" must not come out as "Pb(NO₃₂" or with the bracket set low
  const page = render('Pb(NO3)2');
  expect(page.text()).toBe('Pb(NO3)2');
  expect(page.findAll('sub').map((one) => one.text())).toEqual(['3', '2']);
});

/**
 * Formulas are stored with plain digits and set low when they are shown. A formula that already
 * carries "₂" in the data cannot be searched for, cannot be compared with another, and is set in
 * whatever font the browser happens to use for those characters. This test is what keeps the two
 * apart, because the mistake is invisible on screen: both look the same.
 */
test('no stored formula carries a low number of its own', async () => {
  const here = dirname(fileURLToPath(import.meta.url));
  const root = join(here, '..', '..', 'src');
  const files = [
    'substances/substances.ts',
    'mixing/mixing.ts',
    'mixing/reagents.ts',
    'reactions/reactions.ts',
    'bonding/knownMolecules.ts',
    'metals/furnace.ts',
  ];
  for (const file of files) {
    const source = await readFile(join(root, file), 'utf8');
    for (const [, formula] of source.matchAll(/formula: '([^']+)'/g)) {
      expect(formula, `${file}: ${formula}`).toMatch(/^[A-Za-z0-9()]+$/);
    }
  }
});
