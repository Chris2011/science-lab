// @vitest-environment node
import { Box3 } from 'three';
import { describe, expect, it } from 'vitest';
import { createBody, TARGETS } from '@/body/bodyModel';
import { FLOW_OF, flowOf, FLOWS, ORGANS, totalFlow } from '@/body/organs';

describe('organs', () => {
  it('adds up to the totals of the source', () => {
    expect((['rest', 'mild', 'hard'] as const).map(totalFlow)).toEqual([5800, 9500, 17500]);
  });

  it('keeps the brain supplied while the muscles take most', () => {
    expect(flowOf('brain', 'hard')).toBe(flowOf('brain', 'rest'));
    expect(flowOf('muscle', 'hard') / totalFlow('hard')).toBeGreaterThan(0.7);
  });

  it('has a target for every row and a row for every organ but the lungs', () => {
    const rows = FLOWS.map(({ id }) => id);
    expect(Object.keys(TARGETS).toSorted()).toEqual(rows.toSorted());
    expect(ORGANS.filter((id) => !rows.includes(FLOW_OF[id] ?? ''))).toEqual(['lungs']);
  });

  it('keeps all organs inside the skin, the heart left of the middle and the liver on the right', () => {
    const boxes = Object.fromEntries(createBody().map(({ id, group }) => [id, new Box3().setFromObject(group)]));
    for (const id of ORGANS) {
      expect(boxes.skin!.containsBox(boxes[id]!), id).toBe(true);
    }
    // seen from the front, the person's left is at positive x
    expect(boxes.heart!.min.x + boxes.heart!.max.x).toBeGreaterThan(0);
    expect(boxes.liver!.min.x + boxes.liver!.max.x).toBeLessThan(0);
  });
});
