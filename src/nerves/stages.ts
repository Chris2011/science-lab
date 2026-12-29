/** From the brain to the gates in the skin of a nerve cell. */
export const STAGES = ['brain', 'nerve', 'neuron', 'synapse', 'channel'] as const;
export type StageId = (typeof STAGES)[number];

/** About how wide the picture is at each stage, as power of ten in metres. */
export const STAGE_SIZE: Record<StageId, number> = { brain: 0, nerve: -3, neuron: -4, synapse: -6, channel: -8 };

/** What carries a label in the scene; the texts are `nerves.part.<id>`. */
export type PartId =
  | 'cerebrum'
  | 'cerebellum'
  | 'cord'
  | 'nerves'
  | 'sheath'
  | 'fibre'
  | 'myelin'
  | 'dendrite'
  | 'nucleus'
  | 'axon'
  | 'node'
  | 'ending'
  | 'vesicle'
  | 'cleft'
  | 'receptor'
  | 'sodium'
  | 'potassium'
  | 'pump'
  | 'outside'
  | 'inside';
export type NameOf = (part: PartId) => string;
