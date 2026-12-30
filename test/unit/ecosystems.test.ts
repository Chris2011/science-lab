import { expect, test } from 'vitest';
import { countOf, fertilise, harvest, newCycle, PARTICLES, type Place, situationOf as cycleSituation, step } from '@/ecosystems/cycle';
import { BALANCE, DROUGHT_YEARS, type Meadow, pass, situationOf } from '@/ecosystems/meadow';
import { energyOf, FLOWS, LEVELS, sidesOf, valuesOf } from '@/ecosystems/pyramid';
import { seededRandom } from '@/shared/random';

const expectBalance = ({ grass, hares, foxes }: Meadow) => {
  expect(grass).toBeCloseTo(BALANCE.grass, 1);
  expect(hares).toBeCloseTo(1, 1);
  expect(foxes).toBeCloseTo(1, 1);
};

test('the meadow stays in balance and returns to it after a disturbance', () => {
  expectBalance(pass(BALANCE, 20));
  expect(situationOf(BALANCE)).toBe('balance');
  expectBalance(pass({ ...BALANCE, foxes: 4 / 3, hares: 1.25 }, 60));
  const dry = pass({ ...BALANCE, drought: DROUGHT_YEARS }, 1);
  expect(situationOf(dry)).toBe('drought');
  expect(dry.grass).toBeLessThan(0.4);
  expectBalance(pass(dry, 80));
});

test('without foxes hares graze the meadow bare, returning foxes bring the grass back', () => {
  const alone = pass({ ...BALANCE, foxes: 0 }, 12);
  expect(alone.foxes).toBe(0);
  expect(alone.hares).toBeGreaterThan(1.6);
  expect(situationOf(alone)).toBe('bare');
  expectBalance(pass({ ...alone, foxes: 1 / 3 }, 80));
});

test('nobody lives without food', () => {
  const none = pass({ ...BALANCE, hares: 0 }, 15);
  expect(none).toMatchObject({ hares: 0, foxes: 0 });
  expect(none.grass).toBeCloseTo(1, 1);
  expect(situationOf(none)).toBe('empty');
});

test('what a level hands on is what the next one takes in', () => {
  LEVELS.slice(1).forEach((level, i) => expect(energyOf(level)).toBe(FLOWS[LEVELS[i]!].eaten));
  expect(valuesOf('energy', 10)[0]).toBe(20810);
  expect(valuesOf('rule', 10).map(Math.round)).toEqual([1000, 100, 10, 1]);
  expect(sidesOf([4, 1])).toEqual([1, 0.5]);
});

test('nutrients go round, pile up without decomposers and leave with the harvest', () => {
  const random = seededRandom(3);
  const rounds = (cycle: Place[], decomposers: boolean, count = 200) => {
    let now = cycle;
    for (let i = 0; i < count; i++) {
      now = step(now, decomposers, random);
    }
    return now;
  };
  const turning = rounds(newCycle(), true);
  expect(turning).toHaveLength(PARTICLES);
  for (const place of ['soil', 'plants', 'animals', 'dead'] as const) {
    expect(countOf(turning, place)).toBeGreaterThan(0);
  }
  expect(countOf(rounds(turning, false), 'dead')).toBe(PARTICLES);
  let field = turning;
  for (let i = 0; i < 3; i++) {
    field = rounds(harvest(field), true, 15);
  }
  expect(cycleSituation(field, true)).toBe('poor');
  expect(countOf(fertilise(field), 'gone')).toBe(0);
});
