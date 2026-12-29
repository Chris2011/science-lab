// @vitest-environment node
import { describe, expect, it } from 'vitest';
import {
  BLOOD_GROUPS,
  BLOOD_PAIRS,
  bloodOf,
  CHILDREN,
  COLOUR_PAIRS,
  FATHERS,
  gametesOf,
  MOTHERS,
  peaOf,
  PEAS,
  SHAPE_PAIRS,
  sharesOf,
  squareOf,
  visionOf,
  written,
} from '@/heredity/cross';

const { Yy, YY, yy } = COLOUR_PAIRS;
const { Rr, RR, rr } = SHAPE_PAIRS;
const shares = (all: { share: number }[]) => all.map(({ share }) => share);

describe('heredity', () => {
  it('lists what a parent can pass on, each kind once', () => {
    expect(gametesOf([Yy, Rr]).map((kind) => kind.join(''))).toEqual(['YR', 'Yr', 'yR', 'yr']);
    expect(gametesOf([YY, Rr])).toHaveLength(2);
  });

  it("follows Mendel's three laws", () => {
    expect(shares(sharesOf(squareOf([YY, RR], [yy, rr]), PEAS, peaOf))).toEqual([1, 0, 0, 0]);
    expect(shares(sharesOf(squareOf([Yy, RR], [Yy, RR]), PEAS, peaOf))).toEqual([3 / 4, 0, 1 / 4, 0]);
    expect(shares(sharesOf(squareOf([Yy, Rr], [Yy, Rr]), PEAS, peaOf))).toEqual([9 / 16, 3 / 16, 3 / 16, 1 / 16]);
  });

  it('lets parents with A and B have a child with any blood group', () => {
    const groups = (a: keyof typeof BLOOD_PAIRS, b: keyof typeof BLOOD_PAIRS) =>
      shares(sharesOf(squareOf([BLOOD_PAIRS[a]], [BLOOD_PAIRS[b]]), BLOOD_GROUPS, ([pair]) => bloodOf(pair!)));
    expect(groups('AO', 'BO')).toEqual([1 / 4, 1 / 4, 1 / 4, 1 / 4]);
    expect(groups('AB', 'OO')).toEqual([1 / 2, 1 / 2, 0, 0]);
  });

  it('passes the changed gene from father to daughters only', () => {
    const children = (mother: keyof typeof MOTHERS, father: keyof typeof FATHERS) =>
      shares(sharesOf(squareOf([MOTHERS[mother]], [FATHERS[father]]), CHILDREN, ([pair]) => visionOf(pair!)));
    expect(children('XX', 'xY')).toEqual([0, 1 / 2, 0, 1 / 2, 0]);
    expect(children('Xx', 'XY')).toEqual([1 / 4, 1 / 4, 0, 1 / 4, 1 / 4]);
  });

  it('writes genes in the usual order', () => {
    expect(written(['y', 'Y'])).toBe('Yy');
    expect(written(['O', 'A'])).toBe('AO');
    expect(written(['x', 'Y'])).toBe('xY');
  });
});
