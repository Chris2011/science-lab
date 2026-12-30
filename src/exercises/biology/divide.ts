import type { Chromatid } from '@/division/stages';
import { type Level, pick, type Random, type Verdict, whole } from '../exercises';

/** A pair that does not come apart, in the first or in the second division. */
export interface Fault {
  pair: number;
  step: 'first' | 'second';
}
export interface DivideTask {
  /** `mitosis`: two equal cells. `first`: only the first division for egg and sperm cells. `both`: all of it. `find`: look for the fault. */
  mode: 'mitosis' | 'first' | 'both' | 'find';
  pieces: Chromatid[];
  cells: number;
  fault?: Fault;
  /** What cell 1 has to get: pair and parent. */
  wanted: Pick<Chromatid, 'pair' | 'parent'>[];
  /** The cell of each piece at the beginning and in one right answer. */
  start: number[];
  solution: number[];
}
/** Not in any cell yet. */
export const OUTSIDE = -1;
export const LEAST_PAIRS = 2;

/** Cells 0 and 1 come from the same first division, and so do 2 and 3. */
const sideOf = (cell: number) => Math.floor(cell / 2);

function piecesOf(pairs: number, copies: 1 | 2): Chromatid[] {
  return Array.from({ length: pairs * 2 * copies }, (_, i) => ({
    pair: Math.floor(i / (2 * copies)),
    parent: (Math.floor(i / copies) % 2) as 0 | 1,
    copy: (copies === 1 ? 0 : i % 2) as 0 | 1,
  }));
}

/** Chance decides which partner goes where and which half. */
function deal(pieces: Chromatid[], pairs: number, random: Random, fault?: Fault): number[] {
  const coin = () => whole(random, 0, 1);
  const draws = Array.from({ length: pairs }, () => ({ side: coin(), halves: [coin(), coin()], stuck: coin() }));
  return pieces.map(({ pair, parent, copy }) => {
    const { side, halves, stuck } = draws[pair]!;
    const step = fault?.pair === pair ? fault.step : undefined;
    const goes = step === 'first' ? side : (side + parent) % 2;
    const together = step === 'second' && parent === stuck;
    return goes * 2 + (((together ? 0 : copy) + halves[parent]!) % 2);
  });
}

export function makeDivide(level: Level, random: Random): DivideTask {
  const pairs = whole(random, LEAST_PAIRS, 4);
  if (level === 1) {
    const pieces = piecesOf(pairs, 2);
    const task: DivideTask = { mode: 'mitosis', pieces, cells: 2, wanted: [], start: [], solution: pieces.map(({ copy }) => copy) };
    do {
      // some lie in a cell already, perhaps in the wrong one
      task.start = pieces.map(() => whole(random, OUTSIDE, 1));
    } while (checkDivide(task, task.start) === 'right');
    return task;
  }
  if (level === 2) {
    const pieces = piecesOf(pairs, 1);
    const sides = Array.from({ length: pairs }, () => whole(random, 0, 1));
    const solution = pieces.map(({ pair, parent }) => (sides[pair]! + parent) % 2);
    return {
      mode: 'first',
      pieces,
      cells: 2,
      wanted: pieces.filter((_, i) => solution[i] === 0),
      start: pieces.map(() => OUTSIDE),
      solution,
    };
  }
  const pieces = piecesOf(pairs, 2);
  const fault: Fault | undefined =
    level > 3 ? { pair: whole(random, 0, pairs - 1), step: pick(random, ['first', 'second'] as const) } : undefined;
  const solution = deal(pieces, pairs, random, fault);
  const wanted = level === 4 ? [] : pieces.filter(({ pair }, i) => solution[i] === 0 && pair !== fault?.pair);
  return {
    mode: level === 4 ? 'find' : 'both',
    pieces,
    cells: 4,
    ...(fault && { fault }),
    wanted,
    start: pieces.map(() => OUTSIDE),
    solution,
  };
}

/** How the four halves of one pair have been shared out. */
function shareOut(task: DivideTask, placed: number[], pair: number): 'fine' | Fault['step'] | 'halves' | 'count' {
  const cells = [0, 1].map((parent) => placed.filter((_, i) => task.pieces[i]!.pair === pair && task.pieces[i]!.parent === parent));
  if (cells.some(([one, other]) => sideOf(one!) !== sideOf(other!))) {
    return 'halves';
  }
  const together = cells.filter(([one, other]) => one === other).length;
  if (sideOf(cells[0]![0]!) === sideOf(cells[1]![0]!)) {
    return together === 0 ? 'first' : 'count';
  }
  return together === 0 ? 'fine' : together === 1 ? 'second' : 'count';
}

export function checkDivide(task: DivideTask, placed: number[]): Verdict {
  const { pieces, cells, mode, wanted, fault } = task;
  if (placed.includes(OUTSIDE)) {
    return 'outside';
  }
  if (mode === 'mitosis' || mode === 'first') {
    const kindOf = ({ pair, parent }: Chromatid) => (mode === 'mitosis' ? pair * 2 + parent : pair);
    const complete = Array.from({ length: cells }, (_, cell) => new Set(pieces.filter((_one, i) => placed[i] === cell).map(kindOf)).size);
    if (complete.some((kinds) => kinds !== pieces.length / 2)) {
      return mode === 'mitosis' ? 'same' : 'pairs';
    }
  } else {
    const results = [...new Set(pieces.map(({ pair }) => pair))].map((pair) => ({ pair, result: shareOut(task, placed, pair) }));
    if (results.some(({ result }) => result === 'halves')) {
      return 'halves';
    }
    if (results.some(({ pair, result }) => pair !== fault?.pair && result !== 'fine')) {
      return 'count';
    }
    if (fault && results.some(({ pair, result }) => pair === fault.pair && result !== fault.step)) {
      return 'fault';
    }
  }
  return wanted.every((one) => pieces.some(({ pair, parent }, i) => placed[i] === 0 && pair === one.pair && parent === one.parent))
    ? 'right'
    : 'wanted';
}
export const checkFault = (fault: Fault, { pair, step }: Fault): Verdict =>
  pair !== fault.pair ? 'pair' : step !== fault.step ? 'step' : 'right';
