// @vitest-environment node
import { Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { kneeOf } from '@/paths/climbingModel';
import { thinPlaces } from '@/paths/muscleModel';
import { climb, footAt, STATION, STATIONS } from '@/paths/sunToMuscle';
import { PATHS, TOPICS } from '@/topics/topics';

describe('path from the sun to the muscle', () => {
  it('loses usable energy at every change, never gains any', () => {
    const left = STATIONS.map((id) => STATION[id].left);
    expect(left).toEqual(left.toSorted((a, b) => b - a));
    expect(left.at(-1)).toBeCloseTo(9.2, 6);
  });

  it('links to topics that exist and that name the path', () => {
    const topics = STATIONS.map((id) => STATION[id].topic);
    expect(PATHS.find(({ id }) => id === 'sunToMuscle')!.topics).toEqual(topics);
    for (const id of STATIONS) {
      expect(TOPICS.find((topic) => topic.id === STATION[id].topic)?.subject).toBe(STATION[id].subject);
    }
  });

  it('calculates a climb of 100 m back to the sun', () => {
    const { work, sugar, carbonDioxide, sunshine } = climb(100);
    expect(work).toBeCloseTo(68.6, 1);
    expect(sugar).toBeCloseTo(22, 0);
    // 6 × 44.009 / 180.156
    expect(carbonDioxide / sugar).toBeCloseTo(1.466, 3);
    expect(sunshine).toBeCloseTo(124, 0);
  });

  it('keeps a foot on its step until it swings, and never jumps', () => {
    for (let steps = 0; steps < 4; steps += 0.01) {
      for (const side of [0, 1] as const) {
        const [now, next] = [footAt(steps, side), footAt(steps + 0.01, side)];
        const moved = next.ahead + 0.01 - now.ahead;
        expect(moved).toBeGreaterThan(-1e-9);
        expect(moved).toBeLessThan(0.05);
        if (now.lift === 0 && next.lift === 0) {
          expect(moved).toBeCloseTo(0, 9);
        }
      }
    }
  });

  it('bends the knee forwards', () => {
    const knee = kneeOf(new Vector3(0, 1.3, 0), new Vector3(0, 0, 0));
    expect(knee.x).toBeGreaterThan(0);
    expect(knee.distanceTo(new Vector3())).toBeCloseTo(0.88, 6);
  });

  it('places the thin threads once each', () => {
    expect(thinPlaces()).toHaveLength(24);
  });
});
