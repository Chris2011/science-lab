/** J/(mol·K) */
const GAS = 8.314462618;
const KELVIN = 273.15;
export const ROOM = 20;

/** Share (0–1) of the collisions with at least `barrier` kJ/mol along the line of impact. */
export const strongShare = (barrier: number, celsius: number) => Math.exp((-barrier * 1000) / (GAS * (celsius + KELVIN)));

/** How many times faster than at room temperature a reaction with this barrier runs (Arrhenius). */
export const speedUp = (barrier: number, celsius: number) => strongShare(barrier, celsius) / strongShare(barrier, ROOM);

/** °C */
export const PLACES = { freezer: -18, fridge: 5, room: ROOM, body: 37, boiling: 100 } as const;
export type PlaceId = keyof typeof PLACES;
