export const CELL_KINDS = ['animal', 'plant', 'bacterium'] as const;
export type CellKind = (typeof CELL_KINDS)[number];

export type OrganelleId =
  | 'membrane'
  | 'wall'
  | 'nucleus'
  | 'mitochondrion'
  | 'chloroplast'
  | 'reticulum'
  | 'golgi'
  | 'ribosome'
  | 'vacuole'
  | 'lysosome'
  | 'nucleoid'
  | 'flagellum';

/** What each kind of cell contains, in the order of the list on the page. */
export const ORGANELLES: Record<CellKind, OrganelleId[]> = {
  animal: ['nucleus', 'mitochondrion', 'ribosome', 'reticulum', 'golgi', 'lysosome', 'membrane'],
  plant: ['nucleus', 'chloroplast', 'mitochondrion', 'vacuole', 'ribosome', 'reticulum', 'golgi', 'membrane', 'wall'],
  bacterium: ['nucleoid', 'ribosome', 'flagellum', 'membrane', 'wall'],
};

export const ORGANELLE_COLORS: Record<OrganelleId, string> = {
  membrane: '#f3c9a8',
  wall: '#a8d86a',
  nucleus: '#8f7be8',
  mitochondrion: '#ff7f50',
  chloroplast: '#4fc04a',
  reticulum: '#5fa8f5',
  golgi: '#ffc94a',
  ribosome: '#ffffff',
  vacuole: '#9adcf7',
  lysosome: '#f26d9b',
  nucleoid: '#8f7be8',
  flagellum: '#ffd9a0',
};
