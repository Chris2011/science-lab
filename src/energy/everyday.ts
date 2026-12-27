import { GRAVITY } from './track';
import sources from './sources.json';

/** Energy in food (100 g) and in one kilowatt hour. */
export const SOURCES: { id: string; kilojoules: number }[] = sources;

/** The things the energy is compared with. */
export const EXAMPLES = { person: 70, car: 1200, lamp: 8, water: 1, warmer: 80 } as const;
/** Heat that warms 1 kg of water by 1 °C, in J (the thermochemical kilocalorie). */
const WATER = 4184;

/** What the energy would do if none of it were lost. */
export function uses(kilojoules: number) {
  const joules = kilojoules * 1000;
  return {
    /** Metres the person could be lifted. */
    lift: joules / (EXAMPLES.person * GRAVITY),
    /** Hours the lamp could shine. */
    lamp: joules / EXAMPLES.lamp / 3600,
    /** Litres of water from 20 °C to boiling. */
    water: joules / (WATER * EXAMPLES.warmer),
    /** Speed of the car in km/h. */
    car: Math.sqrt((2 * joules) / EXAMPLES.car) * 3.6,
  };
}
