/** From the leaf in your hand to the molecule that makes it green. */
export const STAGES = ['leaf', 'tissue', 'cell', 'chloroplast', 'membrane', 'chlorophyll'] as const;
export type StageId = (typeof STAGES)[number];

/** About how wide the picture is at each stage, as power of ten in metres. */
export const STAGE_SIZE: Record<StageId, number> = { leaf: -1, tissue: -4, cell: -5, chloroplast: -6, membrane: -8, chlorophyll: -9 };

/** What carries a label in the scene; the texts are `leaf.part.<id>`. */
export type PartId =
  | 'epidermis'
  | 'palisade'
  | 'spongy'
  | 'vein'
  | 'stoma'
  | 'stack'
  | 'stroma'
  | 'photosystem2'
  | 'cytochrome'
  | 'photosystem1'
  | 'synthase'
  | 'magnesium';
