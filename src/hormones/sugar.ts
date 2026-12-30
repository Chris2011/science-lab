/** Blood sugar and insulin, after the model of Topp and others (2000); times in minutes. */
const DAY = 1440;
/** Sugar from the liver, mg/dl per day. */
const LIVER = 864;
/** Used without and with the help of insulin, per day (and µU/ml). */
const [ALONE, HELPED] = [1.44, 0.72];
/** Most insulin that is made, µU/ml per day; half of it at the square root of HALF mg/dl. */
const [MAKES, HALF] = [12960, 20000];
/** Insulin that is broken down, per day: half of it within minutes. */
const CLEARED = 432;
/** Sugar of a meal that reaches the blood, mg/dl, and how fast, per minute. Chosen so that a healthy body peaks as measured. */
const [MEAL, GUT] = [150, 0.02];
/** µU/ml that an injection adds in all, and how fast. */
const [SHOT, SPREADS] = [1100, 0.012];
/** A run lasts so many minutes and lets the muscles take this many times more sugar without insulin. */
const [RUN, MUSCLES] = [40, 6];

export const BODIES = {
  healthy: { makes: 1, listens: 1 },
  type1: { makes: 0, listens: 1 },
  type2: { makes: 0.8, listens: 0.25 },
} as const;
export type BodyId = keyof typeof BODIES;

export interface Blood {
  /** mg/dl */
  sugar: number;
  /** µU/ml */
  insulin: number;
  /** Still to come from the gut, mg/dl, and from an injection, µU/ml. */
  gut: number;
  shot: number;
  /** Minutes the run still lasts. */
  running: number;
}

/** Glucagon tells the liver to give out more when there is too little sugar. */
export const glucagon = (sugar: number) => Math.min(1, Math.max(0, (92 - sugar) / 30));

function step(blood: Blood, body: BodyId, minutes: number): Blood {
  const { sugar, insulin, gut, shot, running } = blood;
  const { makes, listens } = BODIES[body];
  const eaten = gut * GUT * minutes;
  const spread = shot * SPREADS * minutes;
  const alone = ALONE * (running > 0 ? MUSCLES : 1);
  const used = ((alone + HELPED * listens * insulin) * sugar) / DAY;
  const made = (MAKES * makes * sugar ** 2) / (HALF + sugar ** 2) / DAY;
  return {
    sugar: sugar + eaten + ((LIVER * (1 + 2 * glucagon(sugar))) / DAY - used) * minutes,
    insulin: insulin + spread + (made - (CLEARED / DAY) * insulin) * minutes,
    gut: gut - eaten,
    shot: shot - spread,
    running: Math.max(0, running - minutes),
  };
}
export function pass(blood: Blood, body: BodyId, minutes: number): Blood {
  let now = blood;
  for (let left = minutes; left > 1e-9; left -= 0.5) {
    now = step(now, body, Math.min(0.5, left));
  }
  return now;
}
/** Reaching the resting state takes three days of model time, so it is worked out once per body. */
const RESTING = new Map<BodyId, Blood>();
/** Fasting. Without any insulin sugar would climb for days, so that body starts on the way there. */
export function fasting(body: BodyId): Blood {
  const known = RESTING.get(body);
  if (known) {
    return known;
  }
  const start: Blood = { sugar: body === 'type1' ? 220 : 100, insulin: body === 'type1' ? 0 : 10, gut: 0, shot: 0, running: 0 };
  const rest = body === 'type1' ? start : pass(start, body, 3 * DAY);
  RESTING.set(body, rest);
  return rest;
}
export const eat = (blood: Blood): Blood => ({ ...blood, gut: blood.gut + MEAL });
export const inject = (blood: Blood): Blood => ({ ...blood, shot: blood.shot + SHOT });
export const run = (blood: Blood): Blood => ({ ...blood, running: RUN });
/** mg/dl to mmol/l */
export const inMmol = (sugar: number) => sugar / 18.016;

/** mg/dl: below it is too low, above this in a healthy body never for long. */
export const LIMITS = { low: 70, high: 180 } as const;
export type Situation = 'low' | 'fine' | 'rising' | 'high';
export function situationOf({ sugar, gut }: Blood): Situation {
  if (sugar < LIMITS.low) {
    return 'low';
  }
  if (sugar > LIMITS.high) {
    return 'high';
  }
  return gut > 25 || sugar > 125 ? 'rising' : 'fine';
}
