import { carriersIn, intrinsicAt } from '@/chips/crystal';
import { addNumbers, answerOf, type GateId, GATES, TRANSISTORS } from '@/chips/gates';
import { currentAt, type MaterialId, MATERIALS } from '@/chips/junction';
import { type Level, near, pick, type Random, type Verdict, whole } from '../exercises';

/** Each task asks for one number or one choice about a chip. */
export type Job =
  /** How much doping it takes so that the silicon carries this many electrons per cm³ (as a power of ten). */
  | { mode: 'doping'; wanted: number }
  /** Which material opens at this voltage; the list is in `materials`. */
  | { mode: 'material'; volts: number; materials: MaterialId[] }
  /** How much voltage it takes before this much current flows. */
  | { mode: 'voltage'; material: MaterialId; milliamps: number }
  /** Which gate turns these inputs into these outputs. */
  | { mode: 'gate'; rows: { a: boolean; b: boolean; out: boolean }[]; gates: GateId[] }
  /** What two numbers add up to, in a four-bit adder. */
  | { mode: 'add'; first: number; second: number };

export interface ChipTask {
  job: Job;
  start: number;
  solution: number;
}
export const RANGE = {
  doping: { min: 12, max: 19, step: 0.1 },
  voltage: { min: 0, max: 4, step: 0.05 },
  add: { min: 0, max: 15, step: 1 },
} as const;
const [POWERS, VOLTS] = [0.15, 0.06];
export const BITS = 4;

export const choicesOf = (job: Job): readonly string[] => (job.mode === 'material' ? job.materials : job.mode === 'gate' ? job.gates : []);

export function checkChip(task: ChipTask, value: number): Verdict {
  const { job } = task;
  switch (job.mode) {
    case 'doping': {
      const reached = Math.log10(carriersIn('n', 10 ** value, 27).electrons);
      return Math.abs(reached - job.wanted) <= POWERS ? 'right' : `doping.${reached < job.wanted ? 'low' : 'high'}`;
    }
    case 'material':
      return value === task.solution ? 'right' : `material.${MATERIALS[job.materials[value]!].drop < job.volts ? 'early' : 'late'}`;
    case 'voltage': {
      const current = currentAt(job.material, value);
      if (near(current, job.milliamps, 0.1) || Math.abs(value - task.solution) <= VOLTS) {
        return 'right';
      }
      return current < job.milliamps ? 'voltage.low' : 'voltage.high';
    }
    case 'gate': {
      const gate = job.gates[value]!;
      return job.rows.every((row) => answerOf(gate, row.a, row.b) === row.out) ? 'right' : 'gate.wrong';
    }
    case 'add': {
      const { sum } = addNumbers(job.first, job.second, BITS);
      return value === sum ? 'right' : `add.${value < sum ? 'low' : 'high'}`;
    }
  }
}

const MATERIAL_IDS = Object.keys(MATERIALS) as MaterialId[];
/** Finds the value that hits the goal, by halving; the outcome has to grow with it. */
function hunt(aim: (value: number) => number, goal: number, from: number, to: number): number {
  let [low, high] = [from, to];
  for (let i = 0; i < 50; i++) {
    const middle = (low + high) / 2;
    [low, high] = aim(middle) > goal ? [low, middle] : [middle, high];
  }
  return (low + high) / 2;
}

export function makeChip(level: Level, random: Random): ChipTask {
  for (;;) {
    const task = [doping, materialTask, voltage, gateTask, add][level - 1]!(random);
    const span = RANGE[task.job.mode as keyof typeof RANGE];
    const fits = !span || (task.solution >= span.min && task.solution <= span.max);
    if (fits && checkChip(task, task.solution) === 'right' && checkChip(task, task.start) !== 'right') {
      return task;
    }
  }
}

function doping(random: Random): ChipTask {
  const wanted = whole(random, 14, 18);
  return { job: { mode: 'doping', wanted }, start: RANGE.doping.min, solution: Math.round(wanted * 10) / 10 };
}
function materialTask(random: Random): ChipTask {
  const wanted = pick(random, MATERIAL_IDS);
  return {
    job: { mode: 'material', volts: MATERIALS[wanted].drop, materials: MATERIAL_IDS },
    start: MATERIAL_IDS.indexOf(wanted) === 0 ? 1 : 0,
    solution: MATERIAL_IDS.indexOf(wanted),
  };
}
function voltage(random: Random): ChipTask {
  const material = pick(random, MATERIAL_IDS);
  const milliamps = pick(random, [1, 5, 20, 40]);
  const found = hunt((value) => currentAt(material, value), milliamps, 0, 4);
  return { job: { mode: 'voltage', material, milliamps }, start: 0, solution: Math.round(found / 0.05) * 0.05 };
}
function gateTask(random: Random): ChipTask {
  const wanted = pick(
    random,
    GATES.filter((one) => one !== 'not'),
  );
  const rows = [
    [false, false],
    [false, true],
    [true, false],
    [true, true],
  ].map(([a, b]) => ({ a: a!, b: b!, out: answerOf(wanted, a!, b!) }));
  const gates = GATES.filter((one) => one !== 'not');
  return { job: { mode: 'gate', rows, gates }, start: gates.indexOf(wanted) === 0 ? 1 : 0, solution: gates.indexOf(wanted) };
}
function add(random: Random): ChipTask {
  const [first, second] = [whole(random, 3, 12), whole(random, 2, 9)];
  const { sum, overflow } = addNumbers(first, second, BITS);
  return { job: { mode: 'add', first, second }, start: overflow ? sum + 1 : 0, solution: overflow ? -1 : sum };
}
/** Transistors a gate takes, for the text beside the task. */
export const costOf = (gate: GateId) => TRANSISTORS[gate];
export const carriersOf = (power: number) => carriersIn('n', 10 ** power, 27);
export const PURE = intrinsicAt(27);
