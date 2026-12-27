// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { createCell } from '@/cell/cellModel';
import { CELL_KINDS, ORGANELLES } from '@/cell/organelles';
import en from '@/cell/en.json';
import { BASES, cleanSequence, MAX_BASES, partnerOf, transcribe, translate } from '@/dna/dna';
import { firstGeneration, meanOf, nextGeneration, POPULATION, type Shade } from '@/evolution/population';
import { seededRandom } from '@/shared/random';

const proteinOf = (text: string) =>
  translate(cleanSequence(text))
    .map((codon) => codon.amino)
    .join('');

describe('cell', () => {
  it.each(CELL_KINDS)('the %s cell has a model and a text for every part', (kind) => {
    expect(createCell(kind).map((part) => part.group.children.length > 0)).toEqual(ORGANELLES[kind].map(() => true));
    expect(Object.keys(en.organelle)).toEqual(expect.arrayContaining(ORGANELLES[kind]));
  });
});

describe('dna', () => {
  it.each([
    ['ATGGCTTGCGATGAATAA', 'MACDE*'],
    ['TTTTTATGGAGA', 'FLWR'],
    ['ATGTAGGGG', 'M*'],
    ['AT', ''],
  ])('%s builds %s', (text, protein) => {
    expect(proteinOf(text)).toBe(protein);
  });

  it('keeps only valid letters and a readable length', () => {
    expect(cleanSequence('at g-x7c').join('')).toBe('ATGC');
    expect(cleanSequence('A'.repeat(200))).toHaveLength(MAX_BASES);
  });

  it('pairs both ways and writes U for T', () => {
    expect(BASES.every((base) => partnerOf(partnerOf(base)) === base && partnerOf(base) !== base)).toBe(true);
    expect(transcribe(cleanSequence('ATGC'))).toBe('AUGC');
  });
});

describe('evolution', () => {
  function live(generations: number, world: { ground: number; hunting: number; mutation: number }, start?: Shade[]) {
    const random = seededRandom(1);
    let beetles = start ?? firstGeneration(random);
    for (let i = 0; i < generations; i++) {
      beetles = nextGeneration(beetles, world, random);
    }
    return beetles;
  }

  it('beetles come to match the ground and their number stays the same', () => {
    const beetles = live(40, { ground: 0.2, hunting: 0.8, mutation: 0.08 });
    expect(beetles).toHaveLength(POPULATION);
    expect(meanOf(beetles)).toBeCloseTo(0.2, 1);
  });

  it('without mutation no new colours appear', () => {
    const start = live(0, { ground: 0, hunting: 0, mutation: 0 });
    const beetles = live(30, { ground: 0.9, hunting: 1, mutation: 0 }, start);
    expect(beetles.every((shade) => start.includes(shade))).toBe(true);
  });
});
