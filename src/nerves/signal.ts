/**
 * The nerve impulse after Hodgkin and Huxley, J. Physiol. 117 (1952) 500, for the giant axon of the squid at 6.3 °C.
 * Voltages in mV (shifted to a resting potential of −65 mV), time in ms, currents in µA/cm², conductances in mS/cm².
 */
const SODIUM = { most: 120, reversal: 50 };
const POTASSIUM = { most: 36, reversal: -77 };
const LEAK = { most: 0.3, reversal: -54.387 };
export const REST = -65;
/** How long each stimulus lasts. */
export const PULSE = 1;
export const START = 2;
export const SPAN = 30;
const STEP = 0.01;
/** Steps between two points of the curve. */
const EVERY = 10;

/** x / (1 − e^−x) with its limit at 0. */
const ratio = (x: number) => (Math.abs(x) < 1e-6 ? 1 + x / 2 : x / (1 - Math.exp(-x)));

/** Opening and closing rates per ms of the three gates. */
function rates(v: number) {
  return {
    m: [ratio((v + 40) / 10), 4 * Math.exp(-(v + 65) / 18)],
    h: [0.07 * Math.exp(-(v + 65) / 20), 1 / (1 + Math.exp(-(v + 35) / 10))],
    n: [0.1 * ratio((v + 55) / 10), 0.125 * Math.exp(-(v + 65) / 80)],
  } as const;
}

export interface Moment {
  time: number;
  voltage: number;
  /** Conductance of the open sodium and potassium channels. */
  sodium: number;
  potassium: number;
}

/** Follows the voltage after a stimulus, and after a second equal one that starts `gap` ms later. */
export function impulse(strength: number, gap?: number): Moment[] {
  const steady = ([open, close]: readonly [number, number]) => open / (open + close);
  const atRest = rates(REST);
  let voltage = REST;
  let [m, h, n] = [steady(atRest.m), steady(atRest.h), steady(atRest.n)];
  const starts = gap === undefined ? [START] : [START, START + gap];
  const moments: Moment[] = [];
  for (let i = 0; i <= SPAN / STEP; i++) {
    const time = i * STEP;
    const sodium = SODIUM.most * m ** 3 * h;
    const potassium = POTASSIUM.most * n ** 4;
    if (i % EVERY === 0) {
      moments.push({ time, voltage, sodium, potassium });
    }
    const stimulus = starts.some((start) => time >= start && time < start + PULSE) ? strength : 0;
    const out = sodium * (voltage - SODIUM.reversal) + potassium * (voltage - POTASSIUM.reversal) + LEAK.most * (voltage - LEAK.reversal);
    const rate = rates(voltage);
    const next = (gate: number, [open, close]: readonly [number, number]) => gate + STEP * (open * (1 - gate) - close * gate);
    [m, h, n] = [next(m, rate.m), next(h, rate.h), next(n, rate.n)];
    // the membrane holds 1 µF/cm²
    voltage += STEP * (stimulus - out);
  }
  return moments;
}

/** How many times the voltage rises above 0 mV: small bumps do not count. */
export function impulsesIn(moments: Moment[]): number {
  return moments.filter(({ voltage }, i) => i > 0 && voltage >= 0 && moments[i - 1]!.voltage < 0).length;
}

/** Fibres and how fast they conduct, in m/s (Wikipedia, Nerve conduction velocity). */
export const FIBRES = [
  { id: 'wrapped', speed: 55 },
  { id: 'bare', speed: 1 },
] as const;
