/** A candle flame from the side: everything in model units, the wick at y = 0. */
export const FLAME = { height: 3.4, width: 1.15 } as const;

export const ZONES = ['wick', 'dark', 'blue', 'luminous', 'veil'] as const;
export type ZoneId = (typeof ZONES)[number];
/** Temperatures in °C, after the usual measurements of a candle flame. */
export const HEAT: Record<ZoneId, number> = { wick: 600, dark: 1000, blue: 800, luminous: 1200, veil: 1400 };

/** Where in the flame a point lies. `up` is the height above the wick, `out` the distance from the middle, both in model units. */
export function zoneAt(up: number, out: number): ZoneId {
  if (up < 0.35 && out < 0.16) {
    return 'wick';
  }
  const share = Math.max(0, Math.min(1, up / FLAME.height));
  // the flame is a drop: widest at a third of its height
  const width = FLAME.width * Math.sin(Math.min(1, share * 1.25) * Math.PI * 0.82) ** 0.6;
  if (out > width) {
    return 'veil';
  }
  if (up < 0.9 && out > width * 0.55) {
    return 'blue';
  }
  return out < width * 0.45 && up < FLAME.height * 0.55 ? 'dark' : 'luminous';
}

/** How much air the flame gets, 0 (smothered) to 1 (open air) and above (blown at). */
export type Air = number;
export const AIR = { min: 0, max: 200 } as const;

export interface Burning {
  /** Share of the wax that burns to the end, 0–1. */
  burnt: number;
  /** Soot that leaves the flame, 0–1. */
  soot: number;
  /** °C at the hottest place. */
  hottest: number;
  /** Light given off compared to an open flame. */
  brightness: number;
  out: boolean;
}

/** What the flame does with so much air; the pace of the model is chosen, only the picture it gives is right. */
export function burningAt(air: Air): Burning {
  const share = air / 100;
  if (share < 0.12) {
    return { burnt: 0, soot: 0, hottest: 20, brightness: 0, out: true };
  }
  // too little air leaves soot, much air cools the flame and finally blows it out
  const burnt = Math.min(1, 0.45 + share * 0.55);
  const soot = Math.max(0, Math.min(1, (1 - share) * 0.9));
  const cooled = Math.max(0, (share - 1.3) * 0.9);
  if (cooled > 0.45) {
    return { burnt: 0, soot: 0.2, hottest: 20, brightness: 0, out: true };
  }
  return {
    burnt,
    soot,
    hottest: Math.round(HEAT.veil * Math.min(1, 0.55 + share * 0.5) * (1 - cooled)),
    brightness: Math.max(0, (0.35 + soot * 0.85) * (1 - cooled * 1.6)),
    out: false,
  };
}

export type Situation = 'out' | 'sooty' | 'clean' | 'blown';
export function situationOf(air: Air): Situation {
  const burning = burningAt(air);
  if (burning.out) {
    return air < 20 ? 'out' : 'blown';
  }
  return burning.soot > 0.35 ? 'sooty' : 'clean';
}
