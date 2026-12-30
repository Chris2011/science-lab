/** A dish of bacteria; time in minutes. */
export const DOUBLES = 20;
/** How many fit in the dish before the food runs short. */
export const ROOM = 1e9;
/** Cells at the start. */
export const START = 1000;
export const SPAN = { min: 0, max: 600 } as const;

export interface Dish {
  /** Living cells. */
  alive: number;
  /** Of them, cells that laugh at the medicine. */
  tough: number;
  /** Minutes since the start. */
  time: number;
  /** Medicine in the dish, as a multiple of the amount that stops the usual cells (MIC). */
  drug: number;
}
/** Out of so many divisions one cell changes in a way that makes it tough. */
export const MUTATES = 1e-9;
/** The tough ones pay for it: they divide a little more slowly. */
const SLOWER = 0.85;
/** Above the MIC the usual cells stop; well above it they die. */
const dyingAt = (drug: number) => (drug <= 1 ? 0 : Math.min(0.06, (drug - 1) * 0.02));

export const newDish = (drug = 0): Dish => ({ alive: START, tough: 0, time: 0, drug });

/** The first phase: cells wake up before they divide. */
const LAG = 20;
export function grow(dish: Dish, minutes: number): Dish {
  let { alive, tough, time } = dish;
  const { drug } = dish;
  for (let left = minutes; left > 1e-9; left -= 1) {
    const step = Math.min(1, left);
    const room = Math.max(0, 1 - alive / ROOM);
    const waking = time < LAG ? time / LAG : 1;
    const pace = (Math.LN2 / DOUBLES) * room * waking;
    const usual = alive - tough;
    const grown = drug >= 1 ? 0 : usual * pace * step * (1 - drug * 0.9);
    const died = usual * dyingAt(drug) * step;
    const toughGrown = tough * pace * SLOWER * step;
    // a tough one appears now and then out of the dividing cells
    const born = grown > 0 ? grown * MUTATES : 0;
    alive = Math.max(0, alive + grown - died + toughGrown);
    tough = Math.min(alive, tough + toughGrown + born);
    time += step;
  }
  return { alive, tough, time, drug };
}

export type Situation = 'lag' | 'log' | 'full' | 'dying' | 'resistant' | 'held';
export function situationOf(dish: Dish): Situation {
  const { alive, tough, time, drug } = dish;
  if (tough > alive * 0.5 && tough > START) {
    return 'resistant';
  }
  if (drug >= 1) {
    return alive < START ? 'dying' : 'held';
  }
  if (time < LAG) {
    return 'lag';
  }
  return alive > ROOM * 0.6 ? 'full' : 'log';
}
