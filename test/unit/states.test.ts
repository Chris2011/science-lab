// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { CORNERS, heated, MOST } from '@/states/heating';
import { BALL, BOX, createParticles, moveParticles } from '@/states/particles';
import { DIAGRAMS, gasPoint, KELVIN, phaseOf, PLACES, SUBSTANCES } from '@/states/phases';

describe('phase diagram', () => {
  it.each([
    [20, 2339.32],
    [50, 12351.9],
    [70, 31200.9],
    [100, 101418],
  ])('gives the tabulated vapour pressure of water at %i °C', (celsius, pascal) => {
    expect(DIAGRAMS.water.boiling(celsius + KELVIN) / pascal).toBeCloseTo(1, 3);
  });

  it.each(SUBSTANCES)('has lines that meet at the triple point: %s', (substance) => {
    const { triple, critical, boiling, sublimation, melting } = DIAGRAMS[substance];
    for (const line of [boiling, sublimation, melting]) {
      expect(line(triple.temperature) / triple.pressure).toBeCloseTo(1, 3);
    }
    expect(boiling(critical.temperature)).toBeCloseTo(critical.pressure, 0);
  });

  it('knows everyday cases', () => {
    const at = (substance: (typeof SUBSTANCES)[number], celsius: number, bar: number) => phaseOf(substance, celsius + KELVIN, bar * 1e5);
    expect([-10, 20, 110].map((celsius) => at('water', celsius, 1.013))).toEqual(['solid', 'liquid', 'gas']);
    expect([-90, -70].map((celsius) => at('carbonDioxide', celsius, 1.013))).toEqual(['solid', 'gas']);
    expect(at('carbonDioxide', 20, 60)).toBe('liquid');
    expect(at('carbonDioxide', 40, 100)).toBe('supercritical');
    // pressure melts ice, but not dry ice
    expect([1, 900, 1300].map((bar) => at('water', -10, bar))).toEqual(['solid', 'solid', 'liquid']);
    expect(at('carbonDioxide', -50, 990)).toBe('solid');
  });

  it('finds the boiling point on a mountain and in a pressure cooker, and where dry ice sublimes', () => {
    expect(gasPoint('water', PLACES.everest)!.temperature - KELVIN).toBeCloseTo(71.8, 0);
    expect(gasPoint('water', PLACES.cooker)!.temperature - KELVIN).toBeCloseTo(120.4, 0);
    const dryIce = gasPoint('carbonDioxide', PLACES.sea)!;
    expect(dryIce.boils).toBe(false);
    expect(dryIce.temperature).toBeCloseTo(194.7, 0);
    expect(gasPoint('water', 3e7)).toBeNull();
  });
});

describe('molecules in the box', () => {
  const after = (phase: Parameters<typeof moveParticles>[2]) => {
    const particles = createParticles('water');
    for (let i = 0; i < 120; i++) {
      moveParticles(particles, 'water', phase, 300, 1 / 30);
    }
    return [...particles.at].filter((_, i) => i % 3 === 1);
  };

  it('stay inside, a liquid at the bottom and a gas everywhere', () => {
    const [liquid, gas] = [after('liquid'), after('gas')];
    for (const height of [...liquid, ...gas]) {
      expect(height).toBeGreaterThanOrEqual(BALL - 1e-6);
      expect(height).toBeLessThanOrEqual(BOX.height - BALL + 1e-6);
    }
    expect(Math.max(...liquid)).toBeLessThan(BOX.height / 2);
    expect(Math.max(...gas)).toBeGreaterThan(BOX.height * 0.8);
  });
});

describe('heating curve', () => {
  it('stands still while ice melts and water boils', () => {
    expect(heated(0)).toEqual({ step: 'ice', temperature: -20, share: 0 });
    expect(heated(200)).toMatchObject({ step: 'melting', temperature: 0 });
    expect(heated(2000)).toMatchObject({ step: 'boiling', temperature: 100 });
    expect(heated(MOST)).toEqual({ step: 'steam', temperature: expect.closeTo(120), share: expect.closeTo(1) });
    expect(CORNERS).toHaveLength(6);
  });
});
