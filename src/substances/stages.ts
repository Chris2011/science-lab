import type { Substance } from './substances';

export const STAGES = ['thing', 'particles', 'unit', 'atom', 'nucleus', 'proton'] as const;
export type StageId = (typeof STAGES)[number];

/** About how wide the picture is at each stage, as text key and power of ten in metres. */
export const STAGE_SIZE: Record<StageId, number> = { thing: -1, particles: -8, unit: -9, atom: -10, nucleus: -14, proton: -15 };

/** The stages "particles" and "unit" differ by what holds the substance together; the others are the same for all. */
export function stageTextKey(stage: StageId, substance: Substance): string {
  return stage === 'particles' || stage === 'unit' ? `stage.${stage}.${substance.bond}` : `stage.${stage}`;
}

export function clampDepth(depth: number): number {
  return Math.min(STAGES.length - 1, Math.max(0, depth));
}
