import { KELVIN } from '@/states/phases';

/** Measured constants x(NH₃)² / (x(N₂) · x(H₂)³ · p²), p in bar. */
const CONSTANTS: readonly (readonly [celsius: number, constant: number])[] = [
  [300, 434e-5],
  [400, 16.4e-5],
  [450, 4.51e-5],
  [500, 1.45e-5],
  [550, 0.538e-5],
  [600, 0.225e-5],
];
export const HEAT_RANGE = { min: 300, max: 600 } as const;

/** Between the measured points ln K runs straight over 1/T. */
export function constantAt(celsius: number): number {
  const after = Math.max(
    1,
    CONSTANTS.findIndex(([at]) => at >= celsius),
  );
  const [[from, first], [to, second]] = [CONSTANTS[after - 1]!, CONSTANTS[after]!];
  const inverse = (value: number) => 1 / (value + KELVIN);
  const share = (inverse(celsius) - inverse(from)) / (inverse(to) - inverse(from));
  return Math.exp(Math.log(first) + share * (Math.log(second) - Math.log(first)));
}

/** Share of ammonia in balance, starting from one part nitrogen and three parts hydrogen, as an ideal gas. */
export function shareInBalance(celsius: number, bar: number): number {
  const goal = Math.sqrt(constantAt(celsius)) * bar;
  let [low, high] = [0, 1];
  for (let i = 0; i < 40; i++) {
    const middle = (low + high) / 2;
    const rest = 1 - middle;
    const reached = middle / (Math.sqrt(rest / 4) * ((rest * 3) / 4) ** 1.5);
    [low, high] = reached < goal ? [middle, high] : [low, middle];
  }
  return low;
}

/** Barriers in J/mol with and without iron; chosen so that the best temperature lies where it does in real plants. */
const BARRIER = { iron: 140_000, none: 330_000 } as const;
const GAS = 8.314462618;

/** Share that is reached in the short time the gas spends in the reactor. */
export function shareReached(celsius: number, bar: number, iron: boolean): number {
  const barrier = iron ? BARRIER.iron : BARRIER.none;
  // same factor before both, set so that iron is fairly quick at 450 °C
  const pace = 1.1 * Math.exp(BARRIER.iron / (GAS * (450 + KELVIN)) - barrier / (GAS * (celsius + KELVIN)));
  return shareInBalance(celsius, bar) * (1 - Math.exp(-pace));
}

export type Situation = 'slow' | 'hot' | 'thin' | 'good' | 'none';
export function situationOf(celsius: number, bar: number, iron: boolean): Situation {
  if (!iron) {
    return 'none';
  }
  if (shareReached(celsius, bar, true) < 0.6 * shareInBalance(celsius, bar)) {
    return 'slow';
  }
  if (celsius > 520) {
    return 'hot';
  }
  return bar < 100 ? 'thin' : 'good';
}
