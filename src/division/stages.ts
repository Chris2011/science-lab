/** Three pairs of chromosomes instead of our 23, so that you can follow each one. */
export const PAIRS = 3;

/** One of the two identical halves of a chromosome after copying. */
export interface Chromatid {
  pair: number;
  /** 0 from the mother, 1 from the father. */
  parent: 0 | 1;
  copy: 0 | 1;
}
export const CHROMATIDS: Chromatid[] = Array.from({ length: PAIRS * 4 }, (_, i) => ({
  pair: Math.floor(i / 4),
  parent: (Math.floor(i / 2) % 2) as 0 | 1,
  copy: (i % 2) as 0 | 1,
}));

export interface Pose {
  at: [number, number, number];
  /** Angle of the arms in the picture plane; 0 = upright. */
  turn: number;
  /** How far the arms trail behind, −1 to 1: to the left or right (or down and up when lying). */
  bend: number;
  /** 0 = loose threads, 1 = packed tightly. */
  packed: number;
}
export interface Stage {
  poses: Pose[];
  /** Middle and radius of each cell; several may still be the same one. */
  cells: [x: number, y: number, radius: number][];
  /** 0–1: how clearly the envelope around the nucleus can be seen. */
  nucleus: number;
  /** Poles of the spindle for each chromatid, or none. */
  poles?: [number, number][];
}

export const MITOSIS = ['copied', 'packing', 'lineUp', 'apart', 'nuclei', 'cells'] as const;
export const MEIOSIS = ['copied', 'pairing', 'pairsLineUp', 'pairsApart', 'two', 'lineUp', 'apart', 'four'] as const;
export type MitosisStage = (typeof MITOSIS)[number];
export type MeiosisStage = (typeof MEIOSIS)[number];

/** Fixed scattered places in a nucleus, one for each chromosome. */
const LOOSE: [number, number, number][] = [
  [-0.75, 0.5, 0.2],
  [0.55, -0.7, -0.2],
  [0.75, 0.55, 0.3],
  [-0.6, -0.6, -0.3],
  [0, 0.95, -0.3],
  [0.05, -0.05, 0.5],
];
const chromosomeOf = ({ pair, parent }: Chromatid) => pair * 2 + parent;
const sister = (copy: 0 | 1) => (copy === 0 ? -1 : 1);
const loose = (one: Chromatid, scale = 1): Pose => {
  const place = chromosomeOf(one);
  const [x, y, z] = LOOSE[place]!;
  return { at: [x * scale + sister(one.copy) * 0.09, y * scale, z * scale], turn: place * 1.1, bend: 0, packed: 0 };
};

/** Ordinary division: each new cell gets one half of every chromosome. */
export function mitosisAt(stage: MitosisStage): Stage {
  const one: Stage['cells'] = [[0, 0, 2.2]];
  const poles = CHROMATIDS.map(({ copy }): [number, number] => [sister(copy) * 2, 0]);
  const plate = (each: Chromatid): [number, number] => [(each.pair - 1) * 1.05, each.parent === 0 ? 0.6 : -0.6];
  switch (stage) {
    case 'copied':
      return { poses: CHROMATIDS.map((each) => loose(each)), cells: one, nucleus: 1 };
    case 'packing':
      return { poses: CHROMATIDS.map((each) => ({ ...loose(each, 1.15), packed: 1 })), cells: one, nucleus: 0.25 };
    case 'lineUp':
      return {
        poses: CHROMATIDS.map((each) => ({ at: [sister(each.copy) * 0.11, ...plate(each)], turn: 0, bend: 0, packed: 1 })),
        cells: one,
        nucleus: 0,
        poles,
      };
    case 'apart':
      return {
        poses: CHROMATIDS.map((each) => ({
          at: [sister(each.copy) * 1.15, plate(each)[0] * 0.75, plate(each)[1]],
          turn: 0,
          bend: -sister(each.copy),
          packed: 1,
        })),
        cells: [[0, 0, 2.3]],
        nucleus: 0,
        poles,
      };
    case 'nuclei':
    case 'cells': {
      const [reach, radius] = stage === 'nuclei' ? [1.15, 1.75] : [1.75, 1.6];
      return {
        poses: CHROMATIDS.map((each) => {
          const pose = loose(each, 0.6);
          return {
            ...pose,
            at: [LOOSE[chromosomeOf(each)]![0] * 0.6 + sister(each.copy) * reach, pose.at[1], pose.at[2]],
            packed: stage === 'nuclei' ? 0.6 : 0,
          };
        }),
        cells: [
          [-reach, 0, radius],
          [reach, 0, radius],
        ],
        nucleus: stage === 'nuclei' ? 0.5 : 1,
      };
    }
  }
}

/** What chance decides in one meiosis. */
export interface Draw {
  /** Per pair: does the chromosome from the mother go to the left (0) or to the right (1)? */
  sides: number[];
  /** Per pair and side: which of the halves goes up. */
  halves: [number, number][];
  /** Per pair: do neighbouring halves swap their ends? */
  swapped: boolean[];
  /** The shortest pair stays together in the first division. */
  stuck: boolean;
}
export function drawMeiosis(random: () => number, stuck: boolean): Draw {
  const coin = () => (random() < 0.5 ? 0 : 1);
  return {
    sides: Array.from({ length: PAIRS }, coin),
    halves: Array.from({ length: PAIRS }, () => [coin(), coin()]),
    swapped: Array.from({ length: PAIRS }, () => random() < 0.8),
    stuck,
  };
}

const sideOf = ({ pair, parent }: Chromatid, { sides, stuck }: Draw) => (stuck && pair === PAIRS - 1 ? 1 : parent === sides[pair] ? 0 : 1);
/** The cell (0–3) a chromatid ends up in: left or right first, then top or bottom. */
export function cellOf(each: Chromatid, draw: Draw): number {
  const side = sideOf(each, draw);
  return side * 2 + (each.copy === draw.halves[each.pair]![side] ? 0 : 1);
}
/** Whose end the chromatid carries after the exchange: only the halves that lay next to each other have swapped. */
export function endOf({ pair, parent, copy }: Chromatid, { swapped }: Draw): 0 | 1 {
  const inner = parent === 0 ? copy === 1 : copy === 0;
  return swapped[pair] && inner ? ((1 - parent) as 0 | 1) : parent;
}

/** Division for egg and sperm cells: first the pairs separate, then the halves. */
export function meiosisAt(stage: MeiosisStage, draw: Draw): Stage {
  const REACH = 1.75;
  const RISE = 1.2;
  const one: Stage['cells'] = [[0, 0, 2.2]];
  const two: Stage['cells'] = [
    [-REACH, 0, 1.65],
    [REACH, 0, 1.65],
  ];
  const left = (each: Chromatid) => (sideOf(each, draw) === 0 ? -1 : 1);
  const up = (each: Chromatid) => (cellOf(each, draw) % 2 === 0 ? 1 : -1);
  const row = (pair: number) => (pair - (PAIRS - 1) / 2) * 1.15;
  /** Partners that stay together by mistake must not cover each other. */
  const aside = (each: Chromatid) => (draw.stuck && each.pair === PAIRS - 1 ? (each.parent === 0 ? 0.25 : -0.25) : 0);
  switch (stage) {
    case 'copied':
      return { poses: CHROMATIDS.map((each) => loose(each)), cells: one, nucleus: 1 };
    case 'pairing':
      return {
        poses: CHROMATIDS.map((each) => ({
          at: [(each.parent === 0 ? -0.2 : 0.2) + sister(each.copy) * 0.1 + (each.pair - 1) * 1.05, [0.35, -0.45, 0.4][each.pair]!, 0],
          turn: 0,
          bend: 0,
          packed: 1,
        })),
        cells: one,
        nucleus: 0.25,
      };
    case 'pairsLineUp':
      return {
        poses: CHROMATIDS.map((each) => ({
          at: [(each.parent === draw.sides[each.pair] ? -0.25 : 0.25) + sister(each.copy) * 0.1, row(each.pair), 0],
          turn: 0,
          bend: 0,
          packed: 1,
        })),
        cells: one,
        nucleus: 0,
        poles: CHROMATIDS.map((each) => [left(each) * 2, 0]),
      };
    case 'pairsApart':
      return {
        poses: CHROMATIDS.map((each) => ({
          at: [left(each) * 1.2 + sister(each.copy) * 0.1 + aside(each) * 1.2, row(each.pair) * 0.8, 0],
          turn: 0,
          bend: -left(each) * 0.6,
          packed: 1,
        })),
        cells: [[0, 0, 2.3]],
        nucleus: 0,
        poles: CHROMATIDS.map((each) => [left(each) * 2, 0]),
      };
    case 'two':
      return {
        poses: CHROMATIDS.map((each) => ({
          at: [left(each) * REACH + sister(each.copy) * 0.1 + aside(each) * 1.2, row(each.pair) * 0.7, 0],
          turn: 0,
          bend: 0,
          packed: 0.8,
        })),
        cells: two,
        nucleus: 0.4,
      };
    case 'lineUp':
      return {
        poses: CHROMATIDS.map((each) => ({
          at: [left(each) * REACH + (each.pair - 1) * 0.7, up(each) * 0.1, aside(each) * 2.4],
          turn: Math.PI / 2,
          bend: 0,
          packed: 1,
        })),
        cells: two,
        nucleus: 0,
        poles: CHROMATIDS.map((each) => [left(each) * REACH, up(each) * 1.5]),
      };
    case 'apart':
      return {
        poses: CHROMATIDS.map((each) => ({
          at: [left(each) * REACH + (each.pair - 1) * 0.6, up(each) * 0.8, aside(each) * 2.4],
          turn: Math.PI / 2,
          bend: -up(each),
          packed: 1,
        })),
        cells: two,
        nucleus: 0,
        poles: CHROMATIDS.map((each) => [left(each) * REACH, up(each) * 1.6]),
      };
    case 'four':
      return {
        poses: CHROMATIDS.map((each) => ({
          at: [left(each) * REACH + (each.pair - 1) * 0.42 + aside(each) * 0.7, up(each) * RISE, 0],
          turn: 0,
          bend: 0,
          packed: 0.8,
        })),
        cells: [
          [-REACH, RISE, 1.1],
          [-REACH, -RISE, 1.1],
          [REACH, RISE, 1.1],
          [REACH, -RISE, 1.1],
        ],
        nucleus: 0.7,
      };
  }
}

const smooth = (x: number) => x * x * (3 - 2 * x);
/** Something between two stages; `share` 0–1. */
export function blend(from: Stage, to: Stage, share: number): Required<Stage> & { spindle: number } {
  const ease = smooth(share);
  const mix = (a: number, b: number) => a + (b - a) * ease;
  const cellCount = Math.max(from.cells.length, to.cells.length);
  // a cell that has not divided yet stands for all that will come from it
  const cellsOf = ({ cells }: Stage) => Array.from({ length: cellCount }, (_, i) => cells[Math.floor((i * cells.length) / cellCount)]!);
  const [before, after] = [cellsOf(from), cellsOf(to)];
  const poles = to.poles ?? from.poles;
  return {
    poses: from.poses.map((pose, i) => {
      const next = to.poses[i]!;
      return {
        at: pose.at.map((x, axis) => mix(x, next.at[axis]!)) as Pose['at'],
        turn: mix(pose.turn, next.turn),
        bend: mix(pose.bend, next.bend),
        packed: mix(pose.packed, next.packed),
      };
    }),
    cells: before.map((cell, i) => cell.map((x, k) => mix(x, after[i]![k]!)) as Stage['cells'][number]),
    nucleus: mix(from.nucleus, to.nucleus),
    poles: poles ?? CHROMATIDS.map(() => [0, 0]),
    spindle: mix(from.poles ? 1 : 0, to.poles ? 1 : 0),
  };
}
