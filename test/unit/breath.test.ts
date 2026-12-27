// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { ATOMS, BREATH, breathing, fullness, pictureAt, PICTURES, STATION } from '@/paths/breath/breath';
import { PATHS, TOPICS } from '@/topics/topics';

describe('path of a breath', () => {
  it('lets each gas flow downhill: oxygen to the cell, carbon dioxide out of it', () => {
    const inwards = [STATION.air, STATION.alveolus, STATION.haemoglobin, STATION.cell];
    const oxygen = inwards.map((station) => station.oxygen);
    const carbonDioxide = inwards.map((station) => station.carbonDioxide);
    expect(oxygen).toEqual(oxygen.toSorted((a, b) => b - a));
    expect(carbonDioxide).toEqual(carbonDioxide.toSorted((a, b) => a - b));
    // 20.9 % of 101.3 kPa
    expect(STATION.air.oxygen).toBeCloseTo(21.2, 1);
  });

  it('links to topics that exist and that name the path', () => {
    const stations = Object.values(STATION);
    expect(PATHS.find(({ id }) => id === 'breath')!.topics).toEqual(stations.map(({ topic }) => topic));
    for (const { topic, subject } of stations) {
      expect(TOPICS.find(({ id }) => id === topic)?.subject).toBe(subject);
    }
  });

  it('adds up a day at rest', () => {
    expect(breathing(24)).toEqual({ breaths: 21600, air: 10800, oxygen: 360, carbonDioxide: 288 });
  });

  it('fills and empties the lungs without a jump', () => {
    expect(fullness(0)).toBe(0);
    expect(fullness(BREATH * 0.4)).toBeCloseTo(1, 9);
    for (let time = 0; time < BREATH * 2; time += 0.01) {
      expect(Math.abs(fullness(time + 0.01) - fullness(time))).toBeLessThan(0.02);
    }
  });

  it('keeps all atoms in the reaction and moves between its pictures without a jump', () => {
    for (const { at, bonds } of PICTURES) {
      expect(at).toHaveLength(ATOMS.length);
      for (const [from, to] of bonds) {
        const length = Math.hypot(at[from]![0] - at[to]![0], at[from]![1] - at[to]![1]);
        expect(length).toBeGreaterThan(0.9);
        expect(length).toBeLessThan(1.4);
      }
    }
    for (let time = 0; time < 26; time += 0.01) {
      expect(pictureAt(time)).toBeGreaterThanOrEqual(0);
      expect(pictureAt(time)).toBeLessThanOrEqual(2);
      expect(Math.abs(pictureAt(time + 0.01) - pictureAt(time))).toBeLessThan(0.03);
    }
  });
});
