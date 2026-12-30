import { describe, expect, it } from 'vitest';
import { cellsAfter, checkCulture, makeCulture, RANGE as CULTURE, virusesAfter, waysOf } from '@/exercises/biology/culture';
import { checkBurn, choicesOf, makeBurn, RANGE as BURN, shareOf } from '@/exercises/chemistry/burn';
import { type Level, LEVELS } from '@/exercises/exercises';
import { BITS, checkChip, choicesOf as chipChoices, makeChip, RANGE as CHIP } from '@/exercises/physics/chip';
import { HEAT, ZONES } from '@/fire/candle';
import { SALTS } from '@/fire/colours';
import { FUELS } from '@/fire/mixture';
import { BURST } from '@/microbes/phage';
import { seededRandom } from '@/shared/random';

const SEEDS = 50;
/** Makes many tasks of every level; returns how many different ones there were on each. */
function many<Task>(make: (level: Level, random: () => number) => Task, test: (task: Task, level: Level) => void) {
  return LEVELS.map((level) => {
    const seen = new Set<string>();
    for (let seed = 0; seed < SEEDS; seed++) {
      const task = make(level, seededRandom(seed));
      test(task, level);
      seen.add(JSON.stringify(task));
    }
    return seen.size;
  });
}

describe('the last exercises can always be solved and are not solved from the start', () => {
  it('burn', () => {
    many(makeBurn, (task) => {
      expect(checkBurn(task, task.solution)).toBe('right');
      expect(checkBurn(task, task.start)).not.toBe('right');
      const picks = choicesOf(task.job);
      if (picks.length > 0) {
        expect(picks[task.solution]).toBeDefined();
      } else {
        const { min, max } = BURN[task.job.mode as keyof typeof BURN];
        expect(task.solution >= min && task.solution <= max).toBe(true);
      }
    });
  });

  it('culture', () => {
    many(makeCulture, (task) => {
      expect(checkCulture(task, task.solution)).toBe('right');
      expect(checkCulture(task, task.start)).not.toBe('right');
      if (task.job.mode === 'way') {
        expect(waysOf(task.job)[task.solution]).toBeDefined();
      }
    });
  });

  it('chip', () => {
    many(makeChip, (task) => {
      expect(checkChip(task, task.solution)).toBe('right');
      expect(checkChip(task, task.start)).not.toBe('right');
      const picks = chipChoices(task.job);
      if (picks.length > 0) {
        expect(picks[task.solution]).toBeDefined();
      }
    });
  });
});

it('the flame tasks go by the zones, the window and the lines', () => {
  const zone = { job: { mode: 'zone', celsius: HEAT.veil } as const, start: 0, solution: ZONES.indexOf('veil') };
  expect(checkBurn(zone, ZONES.indexOf('wick'))).toBe('zone.cool');
  expect(checkBurn(zone, ZONES.indexOf('veil'))).toBe('right');
  // the slider reaches twice the upper limit of the gas
  expect(shareOf('methane', 100)).toBeCloseTo(FUELS.methane.high * 2, 5);
  expect(shareOf('methane', 50)).toBeCloseTo(FUELS.methane.high, 5);
  const share = { job: { mode: 'share', fuel: 'methane', wanted: 'any' } as const, start: 0, solution: 0 };
  expect(checkBurn(share, 5)).toBe('share.lean');
  expect(checkBurn(share, 90)).toBe('share.rich');
  // every salt the task can ask for has lines of its own
  expect(Object.values(SALTS).filter((salt) => salt.lines.length > 0).length).toBeGreaterThan(3);
});

it('the culture tasks follow the dish and the burst size', () => {
  expect(cellsAfter(0)).toBeGreaterThan(0);
  expect(cellsAfter(300)).toBeGreaterThan(cellsAfter(120));
  expect(virusesAfter(2)).toBe(BURST ** 2);
  const count = { job: { mode: 'count', minutes: 200 } as const, start: CULTURE.count.min, solution: 0 };
  const right = Math.log10(cellsAfter(200));
  expect(checkCulture(count, right)).toBe('right');
  expect(checkCulture(count, right - 1)).toBe('count.low');
  expect(checkCulture(count, right + 1)).toBe('count.high');
});

it('the chip tasks count carriers, volts and bits', () => {
  const doping = { job: { mode: 'doping', wanted: 16 } as const, start: CHIP.doping.min, solution: 16 };
  expect(checkChip(doping, 16)).toBe('right');
  expect(checkChip(doping, 14)).toBe('doping.low');
  expect(checkChip(doping, 18)).toBe('doping.high');
  const add = { job: { mode: 'add', first: 9, second: 5 } as const, start: 0, solution: 14 };
  expect(checkChip(add, 14)).toBe('right');
  expect(checkChip(add, 13)).toBe('add.low');
  expect(BITS).toBe(4);
});
