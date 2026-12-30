/** Minutes until half of it has gone from the blood, and where the cell waits for it. */
export const HORMONES = {
  adrenaline: { half: 2.5, waits: 'outside', color: '#ff8a5c' },
  insulin: { half: 5, waits: 'outside', color: '#6ea2ff' },
  testosterone: { half: 45, waits: 'inside', color: '#8ee07a' },
  cortisol: { half: 75, waits: 'inside', color: '#ffd84a' },
  thyroxine: { half: 7 * 1440, waits: 'inside', color: '#e58cff' },
} as const;
export type HormoneId = keyof typeof HORMONES;

/** Slider 0–100 to minutes: from half a minute to four weeks. */
export const minutesAt = (slider: number) => (slider === 0 ? 0 : 0.5 * (40320 / 0.5) ** ((slider - 1) / 99));
export const leftAfter = (id: HormoneId, minutes: number) => 2 ** (-minutes / HORMONES[id].half);

/** A time as a number and its unit, so that it reads well. */
export function readable(minutes: number): { value: number; unit: 'minutes' | 'hours' | 'days' } {
  if (minutes < 90) {
    return { value: minutes < 10 ? Math.round(minutes * 2) / 2 : Math.round(minutes), unit: 'minutes' };
  }
  return minutes < 2880 ? { value: Math.round(minutes / 60), unit: 'hours' } : { value: Math.round(minutes / 1440), unit: 'days' };
}
