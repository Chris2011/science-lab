/** From the vessel to the iron atom that carries the oxygen. */
export const STAGES = ['vessel', 'cells', 'redCell', 'haemoglobin', 'haem'] as const;
export type StageId = (typeof STAGES)[number];

/** About how wide the picture is at each stage, as power of ten in metres. */
export const STAGE_SIZE: Record<StageId, number> = { vessel: -3, cells: -4, redCell: -5, haemoglobin: -8, haem: -9 };

/** What carries a label in the scene; the texts are `blood.part.<id>`. */
export type PartId = 'wall' | 'muscle' | 'lining' | 'red' | 'white' | 'platelet' | 'alpha' | 'beta' | 'iron' | 'oxygen' | 'histidine';
export type NameOf = (part: PartId) => string;
