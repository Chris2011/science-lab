import { readdirSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test } from 'vitest';
import core from '@/molecules/core.json';
import names from '@/molecules/names.json';
import { loadMolecules, moleculeAt, MOLECULE_IDS } from '@/molecules/molecules';
import { SUBSTANCES } from '@/substances/substances';

const FOLDER = join(process.cwd(), 'src/molecules/shapes');
const onDisk = readdirSync(FOLDER).map((file) => file.replace('.json', ''));

test('the list of names matches the files', () => {
  expect(names.toSorted()).toEqual(onDisk.toSorted());
});

test('every core shape is also a file, so nothing is only in core.json', () => {
  for (const id of Object.keys(core)) {
    expect(onDisk, id).toContain(id);
  }
});

test('every substance that is a molecule has a file to fetch', () => {
  for (const substance of SUBSTANCES) {
    if (substance.bond === 'molecule') {
      expect(MOLECULE_IDS, substance.id).toContain(substance.molecule);
    }
  }
});

test('a shape is there once it is loaded, and not before', async () => {
  const id = 'reserpine';
  expect(moleculeAt(id)).toBeUndefined();
  await loadMolecules([id]);
  expect(moleculeAt(id)?.atoms.length).toBe(84);
});
