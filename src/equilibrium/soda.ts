import { KELVIN } from '@/states/phases';

/** Litres of drink and of gas above it. */
const DRINK = 0.5;
const ABOVE = 0.03;
/** L·bar/(mol·K) */
const GAS = 0.0831446;
/** Carbon dioxide in the air, bar. */
const OUTSIDE = 0.0004;
export const MOLAR_MASS = 44.01;

export interface Soda {
  /** mol of carbon dioxide per litre of drink. */
  dissolved: number;
  /** Of the carbon dioxide above the drink, bar. */
  pressure: number;
}

/** Henry's law: mol per litre and bar. Cold water holds more. */
export const holds = (celsius: number) => 0.034 * Math.exp(2400 * (1 / (celsius + KELVIN) - 1 / 298.15));

/** A fresh bottle in balance with 6 g per litre in all. */
export function freshSoda(celsius: number): Soda {
  const all = (6 / MOLAR_MASS) * DRINK;
  const pressure = all / (holds(celsius) * DRINK + ABOVE / (GAS * (celsius + KELVIN)));
  return { dissolved: holds(celsius) * pressure, pressure };
}

/** mol per litre and second that leave the drink (negative: go in). Pace chosen. */
export const escaping = ({ dissolved, pressure }: Soda, celsius: number, shaken: boolean) =>
  (shaken ? 0.8 : 0.08) * (dissolved - holds(celsius) * pressure);

export function passSoda(
  soda: Soda,
  { celsius, open, shaken }: { celsius: number; open: boolean; shaken: boolean },
  seconds: number,
): Soda {
  let { dissolved, pressure } = soda;
  const STEP = 0.01;
  for (let left = seconds; left > 1e-9; left -= STEP) {
    const step = Math.min(STEP, left);
    const out = escaping({ dissolved, pressure }, celsius, shaken) * step;
    dissolved -= out;
    pressure = open
      ? pressure + (OUTSIDE - pressure) * Math.min(1, step * 12)
      : pressure + (out * DRINK * GAS * (celsius + KELVIN)) / ABOVE;
  }
  return { dissolved, pressure };
}

export type Situation = 'fizz' | 'flat' | 'building' | 'balance';
export function situationOf(soda: Soda, celsius: number, open: boolean): Situation {
  const full = holds(celsius) * soda.pressure;
  if (open) {
    return soda.dissolved > 0.01 ? 'fizz' : 'flat';
  }
  return Math.abs(soda.dissolved - full) > 0.03 * soda.dissolved ? 'building' : 'balance';
}
