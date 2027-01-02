import { expect, test } from 'vitest';
import { PICTOGRAMS } from '@/hazards/pictograms';
import de from '@/mixing/de.json';
import en from '@/mixing/en.json';
import { balances, equationOf, MIXES, mixOf, partnersOf, SIGNS } from '@/mixing/mixing';
import { REAGENTS, reagentOf } from '@/mixing/reagents';
import { findSubstance } from '@/substances/substances';

const IDS = new Set(REAGENTS.map((one) => one.id));

test('every mix is between two things that are really on the shelf', () => {
  for (const mix of MIXES) {
    for (const id of mix.between) {
      expect(IDS.has(id), id).toBe(true);
    }
    expect(mix.between[0], mix.between.join('+')).not.toBe(mix.between[1]);
  }
});

test('no pair is in the list twice', () => {
  const seen = new Set<string>();
  for (const { between } of MIXES) {
    const key = [...between].toSorted().join('+');
    expect(seen.has(key), key).toBe(false);
    seen.add(key);
  }
});

/** The heart of it: a wrong number or a typo in a formula would teach a reader something false. */
test('every equation balances: the same atoms before and after', () => {
  for (const mix of MIXES) {
    const { left, right } = equationOf(mix);
    const written = `${left.map((t) => `${t.amount} ${t.formula}`).join(' + ')} → ${right.map((t) => `${t.amount} ${t.formula}`).join(' + ')}`;
    expect(balances(mix), written).toBe(true);
  }
});

test('every mix has as many numbers as it has substances', () => {
  for (const mix of MIXES) {
    expect(mix.amounts, mix.between.join('+')).toHaveLength(2 + mix.products.length);
    for (const amount of mix.amounts) {
      expect(Number.isInteger(amount) && amount >= 0, `${mix.between.join('+')} ${amount}`).toBe(true);
    }
    // at least one product, or the mix says nothing
    expect(mix.products.length, mix.between.join('+')).toBeGreaterThan(0);
  }
});

test('a mix that needs a third reactant puts it in the equation', () => {
  const withExtra = MIXES.filter((mix) => mix.alsoNeeds);
  // the aluminate and the titration both need one; if that ever drops to zero the field is dead code
  expect(withExtra.length).toBeGreaterThan(0);
  for (const mix of withExtra) {
    const { left } = equationOf(mix);
    expect(
      left.map((term) => term.formula),
      mix.between.join('+'),
    ).toContain(mix.alsoNeeds!.formula);
    expect(mix.alsoNeeds!.amount, mix.between.join('+')).toBeGreaterThan(0);
  }
});

test('every sign and pictogram a mix names is one we know', () => {
  for (const mix of MIXES) {
    for (const sign of mix.signs) {
      expect(SIGNS, `${mix.between.join('+')} ${sign}`).toContain(sign);
    }
    for (const id of mix.pictograms ?? []) {
      expect(PICTOGRAMS, `${mix.between.join('+')} ${id}`).toContain(id);
    }
  }
});

test('a dangerous mix says what is dangerous about it, in both languages', () => {
  for (const mix of MIXES) {
    const id = mix.between.join('-');
    if (mix.risk === 'danger') {
      expect(mix.pictograms?.length ?? 0, id).toBeGreaterThan(0);
      // the warning is the point of showing the reaction at all, so it may not be missing
      expect(en.mix[id as keyof typeof en.mix], id).toHaveProperty('danger');
      expect(de.mix[id as keyof typeof de.mix], id).toHaveProperty('danger');
    }
  }
});

test('every mix has its name and all three levels in both languages', () => {
  for (const mix of MIXES) {
    const id = mix.between.join('-');
    for (const texts of [en, de]) {
      const entry = texts.mix[id as keyof typeof texts.mix] as Record<string, string> | undefined;
      expect(entry, id).toBeDefined();
      for (const level of ['simple', 'school', 'advanced']) {
        expect(entry, `${id} ${level}`).toHaveProperty(level);
      }
    }
  }
});

test('every reagent and every product is named in both languages', () => {
  for (const { id } of REAGENTS) {
    expect(en.reagent, id).toHaveProperty(id);
    expect(de.reagent, id).toHaveProperty(id);
  }
  for (const mix of MIXES) {
    for (const { id } of mix.products) {
      expect(en.mixing.product, id).toHaveProperty(id);
      expect(de.mixing.product, id).toHaveProperty(id);
    }
  }
});

/**
 * Two, not one: with a single partner a reagent is a near-dead end, because every other bottle the
 * reader tries with it says "nothing happens". The shelf should reward picking things up.
 */
test('every reagent has at least two partners, so no tile is a near-dead end', () => {
  for (const { id } of REAGENTS) {
    expect(partnersOf(id).length, id).toBeGreaterThanOrEqual(2);
  }
});

test('a reagent that points at the catalogue points at an entry that exists', () => {
  for (const reagent of REAGENTS) {
    if (reagent.substance !== undefined) {
      expect(findSubstance(reagent.substance), reagent.id).toBeDefined();
    }
  }
});

test('the order two things are dragged in does not matter, and a thing with itself does nothing', () => {
  const [one, other] = MIXES[0]!.between;
  expect(mixOf(one, other)).toBe(mixOf(other, one));
  expect(mixOf(one, one)).toBeUndefined();
  expect(mixOf('water', 'sugar')).toBeUndefined();
});

test('reagentOf finds what is on the shelf and nothing else', () => {
  expect(reagentOf('water')?.formula).toBe('H2O');
  expect(reagentOf('unobtainium')).toBeUndefined();
});
