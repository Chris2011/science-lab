import bloodFlow from './bloodFlow.json';

export const ORGANS = ['brain', 'lungs', 'heart', 'liver', 'stomach', 'intestine', 'kidneys', 'muscle', 'skin'] as const;
export type OrganId = (typeof ORGANS)[number];

export const ORGAN_COLORS: Record<OrganId, string> = {
  brain: '#f0b3c0',
  lungs: '#ff8fa3',
  heart: '#e3263a',
  liver: '#9c4a2f',
  stomach: '#f2a65a',
  intestine: '#f5c48a',
  kidneys: '#b04a78',
  muscle: '#d9534a',
  skin: '#f3c9a8',
};

export const ACTIVITIES = ['rest', 'mild', 'hard'] as const;
export type Activity = (typeof ACTIVITIES)[number];

/** Blood per minute in ml through the parts of the body; the measured table groups some organs. */
export const FLOWS: { id: string; flow: number[] }[] = bloodFlow;

/** The row of the table an organ belongs to. The lungs have none: all of the blood passes through them. */
export const FLOW_OF: Record<OrganId, string | null> = {
  brain: 'brain',
  lungs: null,
  heart: 'heart',
  liver: 'other',
  stomach: 'digestion',
  intestine: 'digestion',
  kidneys: 'kidneys',
  muscle: 'muscle',
  skin: 'skin',
};

export const flowOf = (row: string, activity: Activity): number => FLOWS.find(({ id }) => id === row)!.flow[ACTIVITIES.indexOf(activity)]!;

/** What the heart pumps per minute, in ml. */
export const totalFlow = (activity: Activity): number => FLOWS.reduce((sum, { id }) => sum + flowOf(id, activity), 0);
