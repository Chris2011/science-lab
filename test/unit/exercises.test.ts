import { describe, expect, it } from 'vitest';
import { allFreeArms, type Draft, MAX_ATOMS } from '@/bonding/draft';
import { elementOf } from '@/elements/elements';
import { checkAim, FASTEST, FLATTEST, makeAim, SLOWEST, STEEPEST } from '@/exercises/physics/aim';
import { makeBalance, MOST } from '@/exercises/chemistry/balance';
import { checkBreed, makeBreed, startOf } from '@/exercises/biology/breed';
import { checkBuild, hydroxylsOf, makeBuild } from '@/exercises/chemistry/build';
import { type Level, LEVELS } from '@/exercises/exercises';
import { checkGene, makeGene, waysToWrite } from '@/exercises/biology/gene';
import { checkWire, makeWire } from '@/exercises/physics/wire';
import { flightOf } from '@/motion/throwing';
import { atomsIn, resultOf } from '@/reactions/reactions';
import { seededRandom } from '@/shared/random';

const SEEDS = 150;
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

describe('exercises can always be solved and are not solved from the start', () => {
  it('build', () => {
    const kinds = many(makeBuild, (task, level) => {
      expect(checkBuild(task, task.solution)).toBe('right');
      expect(checkBuild(task, [])).toBe('formula');
      expect(allFreeArms(task.solution)).toBe(0);
      expect(task.solution.length).toBeLessThanOrEqual(MAX_ATOMS);
      expect(task.hydroxyls !== undefined).toBe(level > 3);
    });
    expect(kinds[0]).toBeGreaterThan(5);
    expect(kinds[4]).toBeGreaterThan(100);
  });

  it('balance', () => {
    const kinds = many(makeBalance, (task) => {
      expect(resultOf(task, task.solution)).toBe('smallest');
      expect(
        resultOf(
          task,
          task.solution.map(() => 1),
        ),
      ).not.toBe('smallest');
      expect(
        resultOf(
          task,
          task.solution.map((number) => number * 2),
        ),
      ).toBe('multiple');
      expect(Math.max(...task.solution)).toBeLessThanOrEqual(MOST);
      for (const { formula } of [...task.left, ...task.right]) {
        expect(Object.keys(atomsIn(formula)).every((symbol) => elementOf(symbol))).toBe(true);
      }
    });
    expect(kinds[4]).toBeGreaterThan(80);
  });

  it('gene', () => {
    many(makeGene, (task) => {
      expect(checkGene(task, task.solution)).toBe('right');
      expect(checkGene(task, task.mode === 'change' ? task.given : [])).not.toBe('right');
    });
  });

  it('breed', () => {
    many(makeBreed, (task) => {
      expect(checkBreed(task, task.solution)).toBe('right');
      expect(checkBreed(task, [startOf(task), startOf(task)])).not.toBe('right');
      expect(Object.values(task.wanted).reduce((sum, count) => sum + count, 0)).toBe(task.total);
      expect(Object.values(task.wanted).every(Number.isInteger)).toBe(true);
    });
  });

  it('aim', () => {
    many(makeAim, (task) => {
      expect(checkAim(task.goal, flightOf(task.solution))).toBe('right');
      expect(checkAim(task.goal, flightOf(task.start))).not.toBe('right');
      const { speed, angle } = task.solution;
      expect(speed >= SLOWEST && speed <= FASTEST && angle >= FLATTEST && angle <= STEEPEST).toBe(true);
    });
  });

  it('wire', () => {
    many(makeWire, (task) => {
      expect(checkWire(task, task.solution)).toBe('right');
      expect(checkWire(task, task.start)).toBe('values');
    });
  });
});

it('tells ethanol from dimethyl ether', () => {
  const methyl = [1, 2, 3].map(() => ({ symbol: 'H', parent: 0, order: 1 }) as const);
  const ether: Draft = [
    { symbol: 'C', parent: -1, order: 1 },
    ...methyl,
    { symbol: 'O', parent: 0, order: 1 },
    { symbol: 'C', parent: 4, order: 1 },
  ];
  const alcohol: Draft = [
    { symbol: 'C', parent: -1, order: 1 },
    { symbol: 'O', parent: 0, order: 1 },
    { symbol: 'H', parent: 1, order: 1 },
  ];
  expect([hydroxylsOf(ether), hydroxylsOf(alcohol)]).toEqual([0, 1]);
});

it('accepts every way to write a gene', () => {
  expect(waysToWrite('M')).toEqual(['ATG']);
  expect(waysToWrite('*').toSorted()).toEqual(['TAA', 'TAG', 'TGA']);
  expect(waysToWrite('L')).toHaveLength(6);
});

it('a wall stops flat throws', () => {
  const flight = flightOf({ speed: 20, angle: 30, world: 'earth', withAir: false });
  const goal = { distance: flight.distance, reach: 1 };
  expect(checkAim(goal, flight)).toBe('right');
  expect(checkAim({ ...goal, wall: { x: flight.distance / 2, height: flight.height + 1 } }, flight)).toBe('wall');
  expect(checkAim({ ...goal, distance: goal.distance + 5 }, flight)).toBe('short');
  expect(checkAim({ ...goal, distance: goal.distance - 5 }, flight)).toBe('far');
});
