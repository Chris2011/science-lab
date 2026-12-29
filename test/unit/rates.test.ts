// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { speedUp } from '@/rates/arrhenius';
import { createMix, moveMix, pairsIn, shareStrong } from '@/rates/mix';

/** Mean share of pairs between `from` and `to` seconds, over a few boxes. */
function shareBetween(from: number, to: number, temperature: number, catalyst: boolean) {
  const shares = [1, 2, 3, 4].map((seed) => {
    const mix = createMix(60, seed);
    let sum = 0;
    for (let i = 0; i < to * 60; i++) {
      moveMix(mix, { temperature, catalyst }, 1 / 59);
      sum += i >= from * 60 ? pairsIn(mix) / mix.count : 0;
    }
    return sum / ((to - from) * 60);
  });
  return shares.reduce((sum, share) => sum + share, 0) / shares.length;
}

describe('reacting particles', () => {
  it('react faster when it is warm or with a catalyst', () => {
    const cold = shareBetween(0, 8, 293, false);
    expect(shareBetween(0, 8, 500, false)).toBeGreaterThan(cold + 0.02);
    expect(shareBetween(0, 8, 293, true)).toBeGreaterThan(cold + 0.1);
    expect(shareStrong({ temperature: 293, catalyst: true })).toBeGreaterThan(shareStrong({ temperature: 293, catalyst: false }));
  });

  it('end with fewer pairs when it is hot, with or without a catalyst', () => {
    const [plain, helped] = [shareBetween(10, 25, 673, false), shareBetween(10, 25, 673, true)];
    expect(plain).toBeCloseTo(helped, 0);
    expect(shareBetween(20, 30, 293, true)).toBeGreaterThan(helped + 0.1);
  });

  it('keep every ball in the box and every pair mutual', () => {
    const mix = createMix(40);
    for (let i = 0; i < 600; i++) {
      moveMix(mix, { temperature: 600, catalyst: true }, 1 / 60);
    }
    expect(mix.at.every((value) => Math.abs(value) < 2.3)).toBe(true);
    mix.partner.forEach((other, i) => expect(other < 0 || mix.partner[other] === i).toBe(true));
  });
});

describe('Arrhenius', () => {
  it('doubles the speed for ten degrees at about 50 kJ/mol', () => {
    expect(speedUp(50, 30)).toBeCloseTo(2, 1);
    expect(speedUp(80, 30)).toBeGreaterThan(speedUp(50, 30));
    expect(speedUp(50, 20)).toBe(1);
    expect(speedUp(50, 5)).toBeLessThan(1);
  });
});
