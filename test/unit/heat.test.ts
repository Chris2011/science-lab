import { expect, test } from 'vitest';
import { chanceAllLeft, leftOf, newParticles, openWall, placeOf, situationOf as spread, waysFor } from '@/heat/disorder';
import { bestFlows, gainOf, REAL_PUMP, situationOf } from '@/heat/engine';
import { situationOf as wallSituation, wallOf, waysThrough } from '@/heat/wall';
import { seededRandom } from '@/shared/random';

test('a wall lets less through the thicker and the softer it is', () => {
  const thin = wallOf('brick', 10, 20, 0);
  const thick = wallOf('brick', 30, 20, 0);
  expect(thick.u).toBeLessThan(thin.u);
  expect(wallOf('wool', 20, 20, 0).u).toBeLessThan(wallOf('wood', 20, 20, 0).u);
  expect(wallOf('wood', 20, 20, 0).u).toBeLessThan(wallOf('concrete', 20, 20, 0).u);
  // 20 cm of mineral wool is what a new outer wall has
  expect(wallOf('wool', 20, 20, 0).u).toBeLessThan(0.25);
  // a gap of air is a window pane: around 2.8 W/(m²·K)
  expect(wallOf('air', 1.6, 20, 0).u).toBeGreaterThan(2);
  expect(wallOf('air', 1.6, 20, 0).u).toBeLessThan(3.5);
});

test('heat flows from warm to cold, and the inner face stays cooler than the room', () => {
  const warm = wallOf('brick', 20, 21, -5);
  expect(warm.flow).toBeGreaterThan(0);
  expect(warm.inner).toBeLessThan(21);
  expect(warm.inner).toBeGreaterThan(warm.outer);
  expect(wallOf('brick', 20, 20, 30).flow).toBeLessThan(0);
  expect(wallOf('brick', 20, 20, 20).flow).toBe(0);
  expect(wallSituation('brick', 0)).toBe('even');
  expect(wallSituation('wool', 10)).toBe('wool');
});

test('each way of carrying heat shows up where it belongs', () => {
  expect(waysThrough('brick', 0.2, 293).convection).toBe(0);
  expect(waysThrough('brick', 0.2, 293).radiation).toBe(0);
  // a wide gap of air circles, a narrow one only conducts
  expect(waysThrough('air', 0.2, 293).convection).toBeGreaterThan(0);
  expect(waysThrough('air', 0.005, 293).convection).toBe(0);
  const empty = waysThrough('vacuum', 0.02, 293);
  expect(empty.conduction + empty.convection).toBe(0);
  expect(empty.radiation).toBeGreaterThan(3);
  // silver faces cut the radiation to a fraction
  expect(waysThrough('mirror', 0.02, 293).radiation).toBeLessThan(empty.radiation / 20);
  // radiation grows steeply with temperature
  expect(waysThrough('vacuum', 0.02, 400).radiation).toBeGreaterThan(2 * empty.radiation);
});

test('no engine beats Carnot, and a heat pump gains most on a small step', () => {
  expect(bestFlows(20, 20)).toBeNull();
  const hot = bestFlows(500, 20)!;
  expect(hot.work).toBeCloseTo(62.1, 0);
  expect(hot.hot).toBe(hot.work + hot.cold);
  expect(bestFlows(150, 20)!.work).toBeLessThan(hot.work);
  const easy = bestFlows(35, 0)!;
  const steep = bestFlows(35, -20)!;
  expect(gainOf(easy)).toBeGreaterThan(gainOf(steep));
  expect(gainOf(easy)).toBeCloseTo(8.8, 1);
  expect(gainOf(easy) * REAL_PUMP).toBeGreaterThan(3);
  expect([situationOf('engine', null), situationOf('engine', hot), situationOf('pump', easy), situationOf('pump', steep)]).toEqual([
    'even',
    'strong',
    'easy',
    'steep',
  ]);
});

test('particles spread by themselves, and only going back in time gathers them', () => {
  const start = newParticles(120, seededRandom(31));
  expect(leftOf(start)).toBe(120);
  expect(spread(start, 120)).toBe('closed');
  // closed, they stay in their half however long they fly
  expect(leftOf({ ...start, time: 7 })).toBe(120);
  const open = openWall(start);
  const later = { ...open, time: 12 };
  expect(leftOf(later)).toBeGreaterThan(40);
  expect(leftOf(later)).toBeLessThan(80);
  expect(spread(later, leftOf(later))).toBe('mixed');
  // every particle stays inside the box
  for (let i = 0; i < later.movers.length; i++) {
    const [x, y, z] = placeOf(later, i) as [number, number, number];
    expect(Math.abs(x) <= 2.61 && Math.abs(y) <= 1.31 && Math.abs(z) <= 0.91).toBe(true);
  }
  // running the same flight backwards puts them back where they started
  expect(leftOf({ ...open, time: 0 })).toBe(120);
  expect(waysFor(120, 60)).toBeGreaterThan(waysFor(120, 30));
  expect(waysFor(120, 120)).toBe(0);
  expect(chanceAllLeft(120)).toBeCloseTo(-36.1, 1);
});
