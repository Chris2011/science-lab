import { type Blood, BODIES, type BodyId, eat, fasting, LIMITS, pass, run } from '@/hormones/sugar';
import { type Level, pick, type Random, type Verdict, whole } from '../exercises';

/** What the person does, besides the insulin that is to be found. */
export type Plan =
  /** Nothing but the injection. */
  | { mode: 'rest' }
  /** A meal, so many minutes after the injection (may be negative: the meal came first). */
  | { mode: 'meal'; delay: number }
  /** A meal and a run afterwards. */
  | { mode: 'sport'; delay: number };

export interface DoseTask {
  body: BodyId;
  plan: Plan;
  /** Units of insulin; one unit is this much in the blood. */
  start: number;
  solution: number;
}
export const UNIT = 110;
export const RANGE = { min: 0, max: 40, step: 0.5 } as const;
/** Minutes that are watched after the injection. */
export const WATCH = 300;
const STEP = 5;

/** Sugar from the injection until `WATCH` minutes later, one value every five minutes. */
export function courseOf({ body, plan }: DoseTask, units: number): number[] {
  let blood: Blood = fasting(body);
  const meal = plan.mode === 'rest' ? null : plan.delay;
  if (meal !== null && meal < 0) {
    blood = pass(eat(blood), body, -meal);
  }
  blood = { ...blood, shot: blood.shot + units * UNIT };
  if (meal === 0) {
    blood = eat(blood);
  }
  const course = [blood.sugar];
  for (let minutes = STEP; minutes <= WATCH; minutes += STEP) {
    if (meal !== null && meal > 0 && minutes - STEP < meal && minutes >= meal) {
      blood = eat(blood);
    }
    if (plan.mode === 'sport' && minutes === 120) {
      blood = run(blood);
    }
    blood = pass(blood, body, STEP);
    course.push(blood.sugar);
  }
  return course;
}

/** The last minutes of the watch, in which the sugar has to be where it belongs. */
export const JUDGED = 60;
export function checkDose(task: DoseTask, units: number): Verdict {
  const course = courseOf(task, units);
  // going too low is bad at any moment, too high only at the end: before that the insulin is still working
  if (Math.min(...course) < LIMITS.low) {
    return 'low';
  }
  const end = course.slice(-(JUDGED / STEP + 1));
  return Math.max(...end) > LIMITS.high ? 'high' : 'right';
}

export function makeDose(level: Level, random: Random): DoseTask {
  for (;;) {
    const body: BodyId = level >= 4 ? 'type2' : 'type1';
    const plan: Plan =
      level === 1
        ? { mode: 'rest' }
        : level === 3
          ? { mode: 'meal', delay: -whole(random, 2, 8) * 10 }
          : level === 5
            ? { mode: 'sport', delay: 0 }
            : { mode: 'meal', delay: pick(random, [0, 10, 20]) };
    const task: DoseTask = { body, plan, start: 0, solution: 0 };
    // the right dose is looked for the same way the learner does it
    const steps = Math.round((RANGE.max - RANGE.min) / RANGE.step);
    const works = Array.from({ length: steps + 1 }, (_, i) => RANGE.min + i * RANGE.step).filter(
      (units) => checkDose(task, units) === 'right',
    );
    if (works.length === 0) {
      continue;
    }
    const middle = works[Math.floor(works.length / 2)]!;
    const answer: DoseTask = { ...task, solution: middle };
    if (checkDose(answer, answer.start) !== 'right' && BODIES[body].makes < 1) {
      return answer;
    }
  }
}
