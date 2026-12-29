// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { translate } from '@/dna/dna';
import { holdAt, isOily, MELTS, moveChain, sizeOf, stretched } from '@/protein/folding';
import { effectOf, kindOf, SHORT, VARIANTS } from '@/protein/gene';

const NORMAL = VARIANTS.normal.sequence;

describe('gene for beta-globin', () => {
  it('starts like the real protein', () => {
    const chain = translate(NORMAL).map(({ amino }) => amino);
    expect(chain.join('')).toBe('MVHLTPEEKSAVTALWGKVN');
    expect(chain.every((amino) => SHORT[amino])).toBe(true);
  });

  it('names the effect of every example', () => {
    const effects = Object.fromEntries(Object.entries(VARIANTS).map(([id, { sequence }]) => [id, effectOf(sequence)]));
    expect(effects).toEqual({
      normal: 'normal',
      silent: 'silent',
      sickle: 'sickle',
      stop: 'stop',
      shift: 'shift',
    });
  });

  it('tells other changes apart', () => {
    expect(effectOf(NORMAL.with(2, 'A'))).toBe('start');
    expect(effectOf(NORMAL.toSpliced(18, 3))).toBe('length');
    // GAG → AAG: glutamic acid becomes lysine, as in haemoglobin C
    expect(effectOf(NORMAL.with(18, 'A'))).toBe('swap');
    expect([kindOf('E'), kindOf('K'), kindOf('V'), kindOf('S')]).toEqual(['negative', 'positive', 'oily', 'polar']);
  });
});

describe('folding', () => {
  function sizeAfter(celsius: number) {
    const chain = stretched();
    for (let i = 0; i < 3000; i++) {
      moveChain(chain, celsius, 1 / 60);
    }
    return {
      all: sizeOf(chain),
      oily: sizeOf(chain, isOily),
      other: sizeOf(chain, (i) => !isOily(i)),
    };
  }

  it('gathers the beads that avoid water in the middle, unless it is too hot', () => {
    const [body, boiling] = [sizeAfter(37), sizeAfter(100)];
    expect(body.oily).toBeLessThan(body.other);
    expect(body.all).toBeLessThan(0.8);
    expect(boiling.all).toBeGreaterThan(body.all * 1.3);
    expect(holdAt(MELTS)).toBe(0.5);
  });
});
