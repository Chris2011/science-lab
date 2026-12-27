// @vitest-environment node
import { describe, expect, it } from 'vitest';
import {
  allFreeArms,
  attach,
  type Draft,
  fillUp,
  formulaOf,
  freeArms,
  MAX_ATOMS,
  type Part,
  signatureOf,
  strengthen,
} from '@/bonding/draft';
import en from '@/bonding/en.json';
import { KNOWN_MOLECULES, recognise } from '@/bonding/knownMolecules';
import { shapeOf } from '@/bonding/shape';
import { atomsIn } from '@/reactions/reactions';

const chain = (...parts: Part[]) => parts.reduce<Draft>((draft, part) => attach(draft, draft.length - 1, part), []);
const exampleOf = (id: string) => KNOWN_MOLECULES.find((one) => one.id === id)!.draft;
/** Angle in degrees between the bonds from `center` to `a` and `b`. */
function angle(draft: Draft, a: number, center: number, b: number) {
  const { positions } = shapeOf(draft);
  const to = (i: number) => positions[i]!.clone().sub(positions[center]!);
  return (to(a).angleTo(to(b)) * 180) / Math.PI;
}

describe('building molecules', () => {
  it.each(KNOWN_MOLECULES)('$id is complete, matches its formula $formula and has texts', ({ id, formula, draft }) => {
    expect(allFreeArms(draft)).toBe(0);
    expect(atomsIn(formulaOf(draft))).toEqual(atomsIn(formula));
    expect(recognise(draft)?.id).toBe(id);
    expect(en.bonding.known).toHaveProperty(id);
  });

  it('recognises a molecule however it was built', () => {
    // ethanol from the oxygen end, hydrogen first
    expect(recognise(fillUp(chain('H', 'O', 'C', 'C')))?.id).toBe('ethanol');
    expect(signatureOf(exampleOf('ethanol'))).not.toBe(signatureOf(exampleOf('dimethylEther')));
  });

  it('never gives an atom more bonds than it has arms', () => {
    expect(attach(chain('H', 'H'), 0, 'O')).toHaveLength(2);
    const double = strengthen(chain('O', 'O'), 1)!;
    expect(recognise(double)?.id).toBe('oxygen');
    expect(strengthen(double, 0)).toBeUndefined();
    expect(strengthen(chain('H', 'O'), 1)).toBeUndefined();
  });

  it('attaches to the next open atom when the selected one is full', () => {
    const draft = attach(chain('C', 'H'), 1, 'H');
    expect(draft[2]!.parent).toBe(0);
    expect(freeArms(draft, 0)).toBe(2);
  });

  it('stops at the largest size', () => {
    expect(fillUp(chain(...Array.from({ length: 15 }, () => 'C' as const)))).toHaveLength(MAX_ATOMS);
  });

  it('gives the shapes of the electron pair model', () => {
    expect(angle(exampleOf('methane'), 1, 0, 2)).toBeCloseTo(109.47, 1);
    expect(angle(exampleOf('methane'), 3, 0, 4)).toBeCloseTo(109.47, 1);
    expect(angle(exampleOf('formaldehyde'), 1, 0, 2)).toBeCloseTo(120, 1);
    expect(angle(exampleOf('carbonDioxide'), 1, 0, 2)).toBeCloseTo(180, 1);
  });

  it('ethene is flat, and no two atoms of a molecule touch', () => {
    const [a, b, ...rest] = shapeOf(exampleOf('ethene')).positions;
    const normal = b!.clone().sub(a!).cross(rest[0]!.clone().sub(a!));
    for (const position of rest) {
      expect(position.clone().sub(a!).dot(normal)).toBeCloseTo(0, 5);
    }
    for (const { draft } of KNOWN_MOLECULES) {
      const { positions } = shapeOf(draft);
      const distances = positions.flatMap((p, i) => positions.slice(i + 1).map((q) => p.distanceTo(q)));
      expect(Math.min(...distances)).toBeGreaterThan(0.6);
    }
  });
});
