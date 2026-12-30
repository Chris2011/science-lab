import { expect, test } from 'vitest';
import { shareInBalance, shareReached, situationOf as plantSituation } from '@/equilibrium/ammonia';
import { constantOf, pairsInBalance, ratesOf, ratioOf, situationOf } from '@/equilibrium/flask';
import { add, moveGas, newGas, pairsIn, takeSingles } from '@/equilibrium/gas';
import { freshSoda, passSoda, situationOf as sodaSituation } from '@/equilibrium/soda';
import { seededRandom } from '@/shared/random';

const ROOM = { celsius: 25, volume: 1 };

test('in balance both rates are equal; heat and room break pairs', () => {
  expect(constantOf(25)).toBeCloseTo(0.14, 1);
  const pairs = pairsInBalance(140, ROOM);
  const { breaking, joining } = ratesOf(140 - pairs * 2, pairs, ROOM);
  expect(breaking).toBeCloseTo(joining, 6);
  expect((140 - pairs * 2) ** 2 / pairs).toBeCloseTo(ratioOf(ROOM), 6);
  expect(pairsInBalance(140, { celsius: 80, volume: 1 })).toBeLessThan(pairs);
  expect(pairsInBalance(140, { celsius: 25, volume: 0.5 })).toBeGreaterThan(pairs);
  expect(situationOf(140, 0, ROOM)).toBe('joining');
  expect(situationOf(0, 70, ROOM)).toBe('breaking');
});

test('the flying particles reach the computed balance by themselves', () => {
  const gas = newGas(140, seededRandom(1));
  const run = (seconds: number) => {
    let sum = 0;
    for (let i = 0; i < seconds * 30; i++) {
      moveGas(gas, ROOM, 1 / 30);
      sum += i >= seconds * 15 ? pairsIn(gas) : 0;
    }
    return sum / (seconds * 15);
  };
  expect(Math.abs(run(120) - pairsInBalance(140, ROOM))).toBeLessThan(4);
  add(gas, 30);
  expect(gas.halves).toHaveLength(170);
  const [pairs, singles] = [pairsIn(gas), 170 - pairsIn(gas) * 2];
  takeSingles(gas, 20);
  expect(pairsIn(gas)).toBe(pairs);
  expect(gas.halves).toHaveLength(170 - Math.min(20, singles));
});

test('ammonia: cold and pressure favour it, but with iron most is reached near 450 °C', () => {
  expect(shareInBalance(400, 200)).toBeGreaterThan(shareInBalance(500, 200));
  expect(shareInBalance(450, 300)).toBeGreaterThan(shareInBalance(450, 100));
  const heats = Array.from({ length: 61 }, (_, i) => 300 + i * 5);
  const best = heats.reduce((a, b) => (shareReached(b, 200, true) > shareReached(a, 200, true) ? b : a));
  expect(best).toBeGreaterThanOrEqual(420);
  expect(best).toBeLessThanOrEqual(480);
  expect(shareReached(450, 200, false)).toBeLessThan(0.001);
  expect(plantSituation(best, 200, true)).toBe('good');
  expect(plantSituation(320, 200, true)).toBe('slow');
  expect(plantSituation(560, 200, true)).toBe('hot');
  expect(plantSituation(450, 20, true)).toBe('thin');
});

test('soda: closed it is in balance, open it goes flat, closed again pressure builds up', () => {
  const fresh = freshSoda(25);
  expect(fresh.pressure).toBeGreaterThan(3);
  expect(fresh.pressure).toBeLessThan(5);
  expect(freshSoda(5).pressure).toBeLessThan(fresh.pressure);
  const same = passSoda(fresh, { celsius: 25, open: false, shaken: true }, 5);
  expect(same.pressure).toBeCloseTo(fresh.pressure, 6);
  expect(sodaSituation(fresh, 25, false)).toBe('balance');
  const opened = passSoda(fresh, { celsius: 25, open: true, shaken: false }, 5);
  expect(sodaSituation(opened, 25, true)).toBe('fizz');
  expect(sodaSituation(opened, 25, false)).toBe('building');
  const closed = passSoda(opened, { celsius: 25, open: false, shaken: true }, 20);
  expect(sodaSituation(closed, 25, false)).toBe('balance');
  expect(closed.pressure).toBeLessThan(fresh.pressure);
  expect(closed.pressure).toBeGreaterThan(opened.pressure);
  expect(sodaSituation(passSoda(fresh, { celsius: 25, open: true, shaken: true }, 60), 25, true)).toBe('flat');
});
