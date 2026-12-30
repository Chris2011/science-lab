import { describe, expect, it } from 'vitest';
import { checkDivide, checkFault, makeDivide, OUTSIDE } from '@/exercises/biology/divide';
import { checkGenes, checkKinds, KINDS, makeFamily, type Person, placesOf, possibleGenes } from '@/exercises/biology/family';
import { checkWeb, makeWeb, run, scaleOf } from '@/exercises/biology/web';
import { checkOrbitals, checkParts, electronsIn, makeAtom, MOST, ROOM } from '@/exercises/chemistry/atom';
import { checkBattery, makeBattery, measure } from '@/exercises/chemistry/battery';
import { checkMix, makeMix, NOTHING, phIn } from '@/exercises/chemistry/mix';
import { type Level, LEVELS } from '@/exercises/exercises';
import { checkDate, makeDate, MOST_HALVES } from '@/exercises/physics/date';
import { checkLens, makeLens, pictureIn, RANGE, screenOf } from '@/exercises/physics/lens';
import { checkOrbit, makeOrbit, SPEED, STAR } from '@/exercises/physics/orbit';
import { seededRandom } from '@/shared/random';

const SEEDS = 150;
/** Makes many tasks of every level. */
function many<Task>(make: (level: Level, random: () => number) => Task, test: (task: Task, level: Level) => void) {
  for (const level of LEVELS) {
    for (let seed = 0; seed < SEEDS; seed++) {
      test(make(level, seededRandom(seed)), level);
    }
  }
}

describe('more exercises can always be solved and are not solved from the start', () => {
  it('mix', () => {
    many(makeMix, (task) => {
      expect(checkMix(task, task.solution)).toBe('right');
      expect(checkMix(task, NOTHING)).not.toBe('right');
      expect(task.solution[task.free]).toBeLessThanOrEqual(task.most);
      expect(task.solution[task.free] % task.step).toBe(0);
    });
  });
  it('battery', () => {
    many(makeBattery, (task) => {
      expect(checkBattery(task, task.solution)).toBe('right');
      expect(checkBattery(task, task.start)).not.toBe('right');
    });
  });
  it('atom', () => {
    many(makeAtom, (task) => {
      if (task.mode === 'parts') {
        expect(checkParts(task.solution, task.solution)).toBe('right');
        expect(checkParts(task.solution, { protons: 1, neutrons: 0, electrons: 0 })).not.toBe('right');
        expect(Object.entries(task.solution).every(([part, count]) => count >= 0 && count <= MOST[part as keyof typeof MOST])).toBe(true);
      } else {
        expect(checkOrbitals(task.solution, task.solution)).toBe('right');
        expect(task.solution.every((count, i) => count >= 0 && count <= ROOM[i]!)).toBe(true);
      }
    });
  });
  it('family', () => {
    many(makeFamily, (task) => {
      const places = placesOf(task.people);
      expect(new Set(places.map(({ x, row }) => `${x} ${row}`)).size).toBe(task.people.length);
      if (task.mode === 'genes') {
        expect(checkGenes(task.solution, task.solution)).toBe('right');
        expect(new Set(task.solution).size).toBeGreaterThan(1);
      } else {
        expect(checkKinds(task.solution, task.solution)).toBe('right');
        expect(checkKinds(task.solution, [])).toBe('kinds');
      }
    });
  });
  it('divide', () => {
    many(makeDivide, (task) => {
      expect(checkDivide(task, task.solution)).toBe('right');
      expect(checkDivide(task, task.start)).not.toBe('right');
      // every fault can be told apart
      if (task.fault) {
        const { step } = task.fault;
        expect(checkDivide({ ...task, fault: { ...task.fault, step: step === 'first' ? 'second' : 'first' } }, task.solution)).not.toBe(
          'right',
        );
      }
    });
  });
  it('web', () => {
    many(makeWeb, (task) => {
      expect(checkWeb(task, task.solution)).toBe('right');
      expect(checkWeb(task, task.start)).not.toBe('right');
      task.chain.forEach((animal, i) => expect(task.solution[i]).toBeLessThanOrEqual(scaleOf(animal).max));
    });
  });
  it('lens', () => {
    many(makeLens, (task) => {
      expect(checkLens(task, task.solution)).toBe('right');
      expect(checkLens(task, task.start)).not.toBe('right');
      expect(screenOf(task, task.solution)).toBeLessThanOrEqual(RANGE.screen[1]);
    });
  });
  it('orbit', () => {
    many(makeOrbit, (task) => {
      expect(checkOrbit(task, task.solution)).toBe('right');
      expect(checkOrbit(task, task.start)).not.toBe('right');
      const { speed, star } = task.solution;
      expect(speed >= SPEED.min && speed <= SPEED.max && star >= STAR.min && star <= STAR.max).toBe(true);
    });
  });
  it('date', () => {
    many(makeDate, (task) => {
      expect(checkDate(task, task.solution)).toBe('right');
      expect(checkDate(task, task.start)).not.toBe('right');
      expect(task.solution.halves).toBeLessThanOrEqual(MOST_HALVES);
    });
  });
});

it('dilutes, neutralises and buffers as in the textbook', () => {
  const liquid = { acid: 'hydrochloric', first: 'acid', ml: 10, strength: 0.1 } as const;
  expect(phIn({ liquid, otherStrength: 0.1 }, { water: 90, other: 0 })).toBeCloseTo(2, 2);
  expect(phIn({ liquid, otherStrength: 0.05 }, { water: 0, other: 20 })).toBeCloseTo(7, 2);
  expect(phIn({ liquid: { ...liquid, acid: 'acetic' }, otherStrength: 0.1 }, { water: 0, other: 5 })).toBeCloseTo(4.76, 1);
  expect(phIn({ liquid: { ...liquid, first: 'base' }, otherStrength: 0.1 }, { water: 0, other: 0 })).toBeCloseTo(13, 2);
});

it('adds up the cells of a battery', () => {
  const one = { left: { metal: 'Zn', concentration: 1 }, right: { metal: 'Cu', concentration: 1 }, cells: 3 } as const;
  expect(measure(one).voltage).toBeCloseTo(3.3, 1);
  expect(measure(one).minus).toBe('left');
});

it('takes electrons from the outermost shell first', () => {
  // 1s 2s 2p 3s 3p 4s 3d 4p
  expect(electronsIn({ symbol: 'Fe', charge: 3 })).toEqual([2, 2, 6, 2, 6, 0, 5, 0]);
  expect(electronsIn({ symbol: 'Cu', charge: 1 })).toEqual([2, 2, 6, 2, 6, 0, 10, 0]);
  expect(electronsIn({ symbol: 'Ga', charge: 3 })).toEqual([2, 2, 6, 2, 6, 0, 10, 0]);
  expect(electronsIn({ symbol: 'O', charge: -2 })).toEqual([2, 2, 6, 0, 0, 0, 0, 0]);
});

describe('family trees', () => {
  const family = (mother: boolean, father: boolean, child: boolean, sex: Person['sex'] = 'female'): Person[] => [
    { sex: 'female', affected: mother },
    { sex: 'male', affected: father },
    { sex, parents: [0, 1], affected: child },
  ];
  const kindsOf = (people: Person[]) => KINDS.filter((kind) => possibleGenes(kind, people));
  it('exclude what cannot be', () => {
    expect(kindsOf(family(false, false, true))).toEqual(['recessive']);
    expect(kindsOf(family(true, true, false))).toEqual(['dominant']);
    expect(kindsOf(family(true, true, false, 'male'))).toEqual(['dominant', 'xDominant']);
    expect(kindsOf(family(false, false, true, 'male'))).toEqual(['recessive', 'xRecessive']);
  });
  it('know who must be a carrier', () => {
    expect(possibleGenes('recessive', family(false, false, true))!.map((genes) => [...genes])).toEqual([['Aa'], ['Aa'], ['aa']]);
    expect(checkGenes(['Aa'], ['AA/Aa'])).toBe('sure');
    expect(checkGenes(['Aa'], ['aa'])).toBe('genes');
  });
});

it('sorts out wrong divisions', () => {
  const task = makeDivide(3, seededRandom(1));
  expect(
    checkDivide(
      task,
      task.pieces.map(() => OUTSIDE),
    ),
  ).toBe('outside');
  expect(
    checkDivide(
      task,
      task.pieces.map(({ copy }) => copy * 2),
    ),
  ).toBe('halves');
  expect(
    checkDivide(
      task,
      task.pieces.map(() => 0),
    ),
  ).toBe('count');
  expect(checkFault({ pair: 1, step: 'first' }, { pair: 1, step: 'second' })).toBe('step');
});

it('a food web in balance stands still, too many hunters bring it down', () => {
  const task = makeWeb(3, seededRandom(2));
  for (const share of run(task, task.solution).at(-1)!) {
    expect(share).toBeCloseTo(1, 6);
  }
  expect(checkWeb(task, [task.solution[0]!, task.solution[1]! * 3])).toBe('fell');
});

it('two lenses turn the picture twice', () => {
  const picture = pictureIn({ object: 20, focal: 10, screen: 0, second: { gap: 40, focal: 10 } })!;
  expect(picture.distance).toBeCloseTo(20);
  expect(picture.size).toBeCloseTo(1);
});
