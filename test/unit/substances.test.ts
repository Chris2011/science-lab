import { flushPromises, mount } from '@vue/test-utils';
import { createPinia } from 'pinia';
import { createMemoryHistory, createRouter } from 'vue-router';
import { beforeAll, describe, expect, it } from 'vitest';
import { i18n } from '@/shared/i18n/i18n';
import { matterOf } from '@/substances/particles';
import {
  chargeOf,
  crystalOf,
  elementsOf,
  findSubstance,
  loadShapesOf,
  SUBSTANCES,
  temperatureRange,
  unitOf,
} from '@/substances/substances';
import { registerSubstanceTexts } from '@/substances/substanceTexts';
import ZoomViewer from '@/substances/ZoomViewer.vue';
import { atomsIn } from '@/reactions/reactions';

const count = (atoms: [string, ...number[]][]) => {
  const result: Record<string, number> = {};
  for (const [symbol] of atoms) {
    result[symbol] = (result[symbol] ?? 0) + 1;
  }
  return result;
};
const nearest = (id: string) => {
  const { block } = crystalOf(findSubstance(id)!)!;
  const center = block.toSorted((a, b) => Math.hypot(a[1], a[2], a[3]) - Math.hypot(b[1], b[2], b[3]))[0]!;
  const ways = block.map((b) => Math.hypot(b[1] - center[1], b[2] - center[2], b[3] - center[3])).filter((way) => way > 0.01);
  const shortest = Math.min(...ways);
  return { shortest, neighbours: ways.filter((way) => way < shortest * 1.02).length };
};

describe('substances', () => {
  // one file per shape (ADR-010), so warming up all of them takes longer than the default hook timeout
  beforeAll(async () => {
    await loadShapesOf(SUBSTANCES);
  }, 60_000);

  it.each(SUBSTANCES.filter((s) => s.bond === 'molecule'))('the molecule of $id has the atoms of its formula $formula', (substance) => {
    expect(count(unitOf(substance))).toEqual(atomsIn(substance.formula));
  });

  it.each([
    // id, distance to the next atom in Å, number of neighbours
    ['salt', 2.82, 6],
    ['iron', 2.48, 8],
    ['gold', 2.88, 12],
    ['copper', 2.56, 12],
    ['diamond', 1.54, 4],
    ['graphite', 1.42, 3],
  ])('the crystal of %s has the right neighbours', (id, distance, neighbours) => {
    const found = nearest(id);
    expect(found.shortest).toBeCloseTo(distance, 1);
    expect(found.neighbours).toBe(neighbours);
  });

  it.each([
    ['water', -5, 'solid'],
    ['water', 20, 'liquid'],
    ['water', 101, 'gas'],
    ['carbonDioxide', -80, 'solid'],
    ['carbonDioxide', -70, 'gas'],
    ['sugar', 100, 'solid'],
  ])('%s at %i °C is %s', (id, celsius, matter) => {
    expect(matterOf(findSubstance(id)!, celsius)).toBe(matter);
  });

  it('the thermometer reaches past every change of state', () => {
    for (const substance of SUBSTANCES) {
      const { max } = temperatureRange(substance);
      expect(max).toBeGreaterThanOrEqual(substance.decomposes ?? substance.boils ?? 0);
    }
  });

  it('salt is built from ions whose charges cancel out', () => {
    const salt = findSubstance('salt')!;
    expect(elementsOf(salt).map((symbol) => chargeOf(salt, symbol))).toEqual([1, -1]);
  });

  it('leads from the thing to the quarks with buttons alone', async () => {
    registerSubstanceTexts();
    const router = createRouter({ history: createMemoryHistory(), routes: [{ path: '/:path(.*)*', component: { render: () => null } }] });
    const viewer = mount(ZoomViewer, {
      props: { substance: findSubstance('water')! },
      global: { plugins: [createPinia(), i18n, router] },
    });
    const heading = () => viewer.get('h2').text();
    const button = (text: string) => viewer.findAll('button').find((one) => one.text() === text)!;
    expect(heading()).toBe('What you see');
    await button('Zoom in').trigger('click');
    expect(heading()).toBe('Many molecules');
    await viewer.get('input[type=range]').setValue(120);
    expect(viewer.get('[role=status]').text()).toBe('Gas');
    await button('Zoom in').trigger('click');
    expect(heading()).toBe('One molecule');
    await button('Hydrogen').trigger('click');
    expect(viewer.text()).toContain('An atom of Hydrogen');
    await button('Zoom in').trigger('click');
    await button('Zoom in').trigger('click');
    await flushPromises();
    expect(heading()).toBe('In a proton');
  });
});
