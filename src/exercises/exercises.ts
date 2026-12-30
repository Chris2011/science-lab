/** Difficulty from 1 (first steps) to 5 (expert). */
export const LEVELS = [1, 2, 3, 4, 5] as const;
export type Level = (typeof LEVELS)[number];

/** `right`, or the key of the reason below `exercises.<kind>.wrong`. */
export type Verdict = string;

/** What every task offers to the page around it. A task is made from its level and seed alone, so it can always be made again. */
export interface TaskView {
  check(): Verdict | Promise<Verdict>;
  /** Puts a right answer into place. */
  reveal(): void;
}

export type Random = () => number;
export const whole = (random: Random, from: number, to: number) => from + Math.floor(random() * (to - from + 1));
export const pick = <T>(random: Random, list: readonly T[]): T => list[Math.floor(random() * list.length)]!;
/** Whether a value is close enough to its goal; `margin` is a share, as nobody gets the last digit right. */
export const near = (value: number, goal: number, margin: number) => Math.abs(value - goal) <= Math.abs(goal) * margin;
