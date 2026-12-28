// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { CYCLE, explosion, originOf, STATION } from '@/paths/stardust/stardust';
import { PATHS, TOPICS } from '@/topics/topics';

describe('path of the iron', () => {
  it('links to topics that exist and that name the path', () => {
    const stations = Object.values(STATION);
    expect(PATHS.find(({ id }) => id === 'stardust')!.topics).toEqual(stations.map(({ topic }) => topic));
    for (const { topic, subject } of stations) {
      expect(TOPICS.find(({ id }) => id === topic)?.subject).toBe(subject);
    }
  });

  it('computes the iron in blood and in what a supernova throws out', () => {
    // 150 g of haemoglobin per litre, 0.35 % of it iron
    expect(STATION.blood.iron).toBeCloseTo(0.49, 2);
    expect(STATION.supernova.iron).toBeCloseTo(4.35, 2);
  });

  it('splits a person into Big Bang and stars', () => {
    const { iron, ironAtoms, hydrogen, fromStars } = originOf(70);
    expect(iron).toBeCloseTo(3.5, 9);
    expect(ironAtoms / 1e22).toBeCloseTo(3.77, 2);
    expect(hydrogen + fromStars).toBeCloseTo(70, 9);
    expect(fromStars).toBeCloseTo(63.35, 2);
  });

  it('lets the star fall in and then fly apart without a jump', () => {
    expect(explosion(0)).toEqual({ star: 1, spread: 0 });
    for (let time = 0; time < CYCLE - 0.01; time += 0.01) {
      const [now, next] = [explosion(time), explosion(time + 0.01)];
      expect(next.star).toBeLessThanOrEqual(now.star);
      expect(now.star - next.star).toBeLessThan(0.03);
      expect(Math.abs(next.spread - now.spread)).toBeLessThan(0.01);
    }
    expect(explosion(CYCLE - 0.001).spread).toBeCloseTo(1, 3);
  });
});
