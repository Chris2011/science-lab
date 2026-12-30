type Point = readonly [celsius: number, grams: number];

/** Grams that dissolve in 100 ml of water (Wikipedia, Solubility table and Sucrose). */
export const SUBSTANCES = {
  salt: {
    points: [
      [0, 35.65],
      [20, 35.89],
      [40, 36.37],
      [60, 37.04],
      [80, 37.93],
      [100, 38.99],
    ],
    colors: ['#b18cff', '#7be07b'],
  },
  saltpetre: {
    points: [
      [0, 13.3],
      [10, 20.9],
      [20, 31.6],
      [30, 45.8],
      [40, 63.9],
      [50, 85.5],
      [60, 110],
      [70, 138],
      [80, 169],
      [90, 202],
      [100, 246],
    ],
    colors: ['#c58cff', '#ffb0a0'],
  },
  vitriol: {
    points: [
      [0, 23.1],
      [10, 27.5],
      [20, 32],
      [30, 37.8],
      [40, 44.6],
      [60, 61.8],
      [80, 83.8],
      [100, 114],
    ],
    colors: ['#3d8bff', '#ffe066'],
  },
  sugar: {
    points: [
      [0, 181.9],
      [20, 201.9],
      [40, 235.6],
      [60, 288.8],
      [80, 365.1],
      [100, 476],
    ],
    colors: ['#ffffff', '#ffffff'],
  },
  lime: {
    points: [
      [0, 0.189],
      [10, 0.182],
      [20, 0.173],
      [30, 0.16],
      [40, 0.141],
      [60, 0.121],
      [80, 0.086],
      [90, 0.076],
      [100, 0.068],
    ],
    colors: ['#ff9d5c', '#ff6b6b'],
  },
} as const satisfies Record<string, { points: readonly Point[]; colors: readonly [string, string] }>;
export type SubstanceId = keyof typeof SUBSTANCES;
export const SUBSTANCE_IDS = Object.keys(SUBSTANCES) as SubstanceId[];

/** Straight lines between the table values. */
export function solubilityAt(id: SubstanceId, celsius: number): number {
  const points: readonly Point[] = SUBSTANCES[id].points;
  const next = points.findIndex(([at]) => at >= celsius);
  if (next <= 0) {
    return points[next === 0 ? 0 : points.length - 1]![1];
  }
  const [[t0, g0], [t1, g1]] = [points[next - 1]!, points[next]!];
  return g0 + ((g1 - g0) * (celsius - t0)) / (t1 - t0);
}

/** A round amount a little above everything that ever dissolves; end of slider and chart. */
export const MOST: Record<SubstanceId, number> = { salt: 50, saltpetre: 250, vitriol: 120, sugar: 500, lime: 0.25 };

export function mixOf(id: SubstanceId, celsius: number, grams: number) {
  const dissolved = Math.min(grams, solubilityAt(id, celsius));
  return { dissolved, solid: grams - dissolved };
}
