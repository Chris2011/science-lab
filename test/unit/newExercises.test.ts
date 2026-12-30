import { describe, expect, it } from 'vitest';
import { checkDose, courseOf, JUDGED, makeDose, RANGE as DOSE, WATCH } from '@/exercises/biology/dose';
import { checkAlloy, choicesOf, coatFor, loadOf, makeAlloy, RANGE as ALLOY } from '@/exercises/chemistry/alloy';
import { type Level, LEVELS } from '@/exercises/exercises';
import { checkInsulate, fillingsOf, makeInsulate, outcomeOf, RANGE as HEAT } from '@/exercises/physics/insulate';
import { LIMITS } from '@/hormones/sugar';
import { METALS } from '@/metals/bending';
import { seededRandom } from '@/shared/random';

const SEEDS = 60;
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

describe('the new exercises can always be solved and are not solved from the start', () => {
  it('alloy', () => {
    const kinds = many(makeAlloy, (task) => {
      expect(checkAlloy(task, task.solution)).toBe('right');
      expect(checkAlloy(task, task.start)).not.toBe('right');
      const picks = choicesOf(task.job);
      if (picks.length > 0) {
        expect(task.solution).toBeGreaterThanOrEqual(0);
        expect(task.solution).toBeLessThan(picks.length);
      } else {
        const { min, max } = ALLOY[task.job.mode as keyof typeof ALLOY];
        expect(task.solution >= min && task.solution <= max).toBe(true);
      }
    });
    expect(Math.min(...kinds)).toBeGreaterThan(5);
  });

  it('dose', () => {
    // fewer seeds: every task is found by trying every dose
    const seen = LEVELS.map((level) => {
      const kinds = new Set<string>();
      for (let seed = 0; seed < 12; seed++) {
        const task = makeDose(level, seededRandom(seed));
        expect(checkDose(task, task.solution)).toBe('right');
        expect(checkDose(task, task.start)).not.toBe('right');
        expect(task.solution).toBeGreaterThanOrEqual(DOSE.min);
        expect(task.solution).toBeLessThanOrEqual(DOSE.max);
        expect(task.body).toBe(level >= 4 ? 'type2' : 'type1');
        kinds.add(JSON.stringify(task));
      }
      return kinds.size;
    });
    expect(Math.max(...seen)).toBeGreaterThan(1);
  });

  it('insulate', () => {
    const kinds = many(makeInsulate, (task) => {
      expect(checkInsulate(task, task.solution)).toBe('right');
      expect(checkInsulate(task, task.start)).not.toBe('right');
      const picks = fillingsOf(task.job);
      if (picks.length > 0) {
        expect(picks[task.solution]).toBeDefined();
      } else {
        const { min, max } = HEAT[task.job.mode];
        expect(task.solution >= min && task.solution <= max).toBe(true);
      }
    });
    expect(Math.min(...kinds)).toBeGreaterThan(5);
  });
});

it('a bar carries 10 kg on a square centimetre for each MPa', () => {
  expect(loadOf(1000)).toBeCloseTo(98.1, 1);
  // the soft metals give way under a tonne, steel does not
  expect(loadOf(1000)).toBeGreaterThan(METALS.copper.yields);
  expect(loadOf(1000)).toBeLessThan(METALS.steel.yields);
  expect(coatFor('city', 50)).toBeCloseTo(70, 0);
});

it('the sugar must stay in the band to the end, and may never fall too low', () => {
  const task = { body: 'type1' as const, plan: { mode: 'rest' } as const, start: 0, solution: 12.5 };
  const course = courseOf(task, task.solution);
  expect(course).toHaveLength(WATCH / 5 + 1);
  expect(Math.min(...course)).toBeGreaterThanOrEqual(LIMITS.low);
  expect(Math.max(...course.slice(-(JUDGED / 5 + 1)))).toBeLessThanOrEqual(LIMITS.high);
  // without insulin it stays high, with far too much it falls through the floor
  expect(checkDose(task, 0)).toBe('high');
  expect(checkDose(task, DOSE.max)).toBe('low');
});

it('a thicker wall and a hotter fire give what the task asks for', () => {
  const wall = { job: { mode: 'thickness', filling: 'wool', goal: 0.3 } as const, start: 1, solution: 0 };
  expect(outcomeOf(wall, 30)).toBeLessThan(outcomeOf(wall, 10));
  expect(checkInsulate(wall, 1)).toBe('thickness.thin');
  const engine = { job: { mode: 'engine', cold: 20, goal: 0.5 } as const, start: 20, solution: 0 };
  expect(outcomeOf(engine, 313)).toBeCloseTo(0.5, 2);
  expect(checkInsulate(engine, 100)).toBe('engine.cold');
  expect(checkInsulate(engine, 1000)).toBe('engine.hot');
});
