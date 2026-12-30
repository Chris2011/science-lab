import { expect, test } from 'vitest';
import {
  blend,
  cellOf,
  CHROMATIDS,
  drawMeiosis,
  endOf,
  MEIOSIS,
  meiosisAt,
  MITOSIS,
  mitosisAt,
  PAIRS,
  type Stage,
} from '@/division/stages';
import { countOf, FLOOR_SIZE, HEALTHY, MUTANT, mutate, newTissue, step, treat, wound } from '@/division/tissue';
import { seededRandom } from '@/shared/random';

const insideCell = (stage: Stage, i: number) => {
  const [x, y, z] = stage.poses[i]!.at;
  return stage.cells.findIndex(([cx, cy, radius]) => Math.hypot(x - cx, y - cy, z) < radius);
};

test('mitosis gives both cells one half of every chromosome', () => {
  const end = mitosisAt('cells');
  for (const cell of [0, 1]) {
    const inside = CHROMATIDS.filter((_, i) => insideCell(end, i) === cell);
    expect(new Set(inside.map(({ pair, parent }) => `${pair}${parent}`)).size).toBe(PAIRS * 2);
    expect(inside).toHaveLength(PAIRS * 2);
  }
});

test('all chromosomes stay inside a cell at every stage', () => {
  for (let seed = 1; seed <= 20; seed++) {
    const draw = drawMeiosis(seededRandom(seed), seed % 2 === 0);
    for (const stage of [...MITOSIS.map(mitosisAt), ...MEIOSIS.map((name) => meiosisAt(name, draw))]) {
      CHROMATIDS.forEach((_, i) => expect(insideCell(stage, i)).toBeGreaterThanOrEqual(0));
    }
  }
});

test('meiosis gives each of four cells one of every pair, unless a pair gets stuck', () => {
  const draw = drawMeiosis(seededRandom(2), false);
  for (const cell of [0, 1, 2, 3]) {
    const inside = CHROMATIDS.filter((each) => cellOf(each, draw) === cell);
    expect(inside.map(({ pair }) => pair)).toEqual([0, 1, 2]);
  }
  const sizes = [0, 1, 2, 3].map((cell) => CHROMATIDS.filter((each) => cellOf(each, { ...draw, stuck: true }) === cell).length);
  expect(sizes).toEqual([2, 2, 4, 4]);
});

test('an exchange swaps one end of each partner', () => {
  const draw = { ...drawMeiosis(seededRandom(2), false), swapped: [true, false, true] };
  const changed = CHROMATIDS.filter((each) => endOf(each, draw) !== each.parent);
  expect(changed.map(({ pair, parent }) => `${pair}${parent}`)).toEqual(['00', '01', '20', '21']);
});

test('blending starts and ends at the stages', () => {
  const [from, to] = [mitosisAt('lineUp'), mitosisAt('cells')];
  expect(blend(from, to, 0).poses).toEqual(from.poses);
  expect(blend(from, to, 1).cells).toEqual(to.cells);
});

test('healthy cells fill the area, stop and close wounds; mutants go on and can be treated', () => {
  const tissue = newTissue(seededRandom(8));
  const rounds = (count: number) => Array.from({ length: count }, () => step(tissue));
  rounds(120);
  expect(countOf(tissue, HEALTHY)).toBe(FLOOR_SIZE);
  wound(tissue);
  expect(countOf(tissue, HEALTHY)).toBeLessThan(FLOOR_SIZE - 20);
  rounds(60);
  expect(countOf(tissue, HEALTHY)).toBe(FLOOR_SIZE);
  mutate(tissue);
  rounds(60);
  const before = countOf(tissue, MUTANT);
  expect(before + countOf(tissue, HEALTHY)).toBeGreaterThan(FLOOR_SIZE);
  treat(tissue);
  expect(countOf(tissue, MUTANT)).toBeLessThan(before / 3);
});
