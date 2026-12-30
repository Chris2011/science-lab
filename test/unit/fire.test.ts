import { expect, test } from 'vitest';
import { burningAt, HEAT, situationOf, ZONES, zoneAt } from '@/fire/candle';
import { colorOfSalt, energyOf, SALTS, situationOf as colourSituation } from '@/fire/colours';
import { burns, fierceness, FUELS, type Mix, missingIn, NEEDS_OXYGEN, situationOf as mixSituation } from '@/fire/mixture';

test('the flame has its zones, and the hottest place is at its outer edge', () => {
  expect(zoneAt(0.2, 0.05)).toBe('wick');
  expect(zoneAt(1, 0.1)).toBe('dark');
  expect(zoneAt(0.6, 0.5)).toBe('blue');
  expect(zoneAt(2, 0.3)).toBe('luminous');
  expect(zoneAt(2, 1.4)).toBe('veil');
  expect(Math.max(...ZONES.map((zone) => HEAT[zone]))).toBe(HEAT.veil);
  expect(HEAT.wick).toBeLessThan(HEAT.luminous);
});

test('too little air makes soot, too much blows the flame out', () => {
  expect(burningAt(0).out).toBe(true);
  const little = burningAt(30);
  const plenty = burningAt(100);
  expect(little.soot).toBeGreaterThan(plenty.soot);
  expect(plenty.soot).toBe(0);
  expect(plenty.hottest).toBeGreaterThan(little.hottest);
  expect(plenty.burnt).toBe(1);
  expect(burningAt(200).out).toBe(true);
  expect([situationOf(0), situationOf(30), situationOf(100), situationOf(200)]).toEqual(['out', 'sooty', 'clean', 'blown']);
});

test('a fire needs all three, and burns best in the middle of its window', () => {
  const good: Mix = { fuel: 'methane', share: FUELS.methane.best, spark: 800, oxygen: 1 };
  expect(burns(good)).toBe(true);
  expect(missingIn(good)).toBeNull();
  expect(fierceness(good)).toBeCloseTo(1, 5);
  // outside the window, too cold, or smothered: nothing happens
  expect(mixSituation({ ...good, share: 3 })).toBe('lean');
  expect(mixSituation({ ...good, share: 20 })).toBe('rich');
  expect(mixSituation({ ...good, spark: 300 })).toBe('cold');
  expect(mixSituation({ ...good, oxygen: NEEDS_OXYGEN - 0.1 })).toBe('smothered');
  expect(fierceness({ ...good, share: 20 })).toBe(0);
  // hydrogen has by far the widest window
  expect(FUELS.hydrogen.high - FUELS.hydrogen.low).toBeGreaterThan(FUELS.methane.high - FUELS.methane.low);
  for (const fuel of Object.values(FUELS)) {
    expect(fuel.best).toBeGreaterThanOrEqual(fuel.low);
    expect(fuel.best).toBeLessThanOrEqual(fuel.high);
  }
});

test('every salt has its lines, and blue glass holds the sodium back', () => {
  expect(energyOf(589)).toBeCloseTo(2.1, 1);
  expect(energyOf(400)).toBeGreaterThan(energyOf(700));
  expect(SALTS.none.lines).toHaveLength(0);
  const plain = colorOfSalt('sodium', false);
  const filtered = colorOfSalt('sodium', true);
  expect(filtered[0]).toBeLessThan(plain[0] / 2);
  // the green of copper goes through the glass
  expect(colorOfSalt('copper', true)[1]).toBeCloseTo(colorOfSalt('copper', false)[1], 5);
  expect([colourSituation('none', false), colourSituation('copper', false), colourSituation('sodium', true)]).toEqual([
    'plain',
    'bright',
    'hidden',
  ]);
});
