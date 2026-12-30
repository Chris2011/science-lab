export const SUBJECTS = ['chemistry', 'biology', 'physics'] as const;
export type Subject = (typeof SUBJECTS)[number];

/** Every topic of the app: the start page lists them, the title is `topics.<id>.title`. The pages are in src/app/router.ts. */
export const TOPICS: { id: string; subject: Subject; path: string }[] = [
  { id: 'substances', subject: 'chemistry', path: '/chemistry/inside' },
  { id: 'elements', subject: 'chemistry', path: '/chemistry/elements' },
  { id: 'orbitals', subject: 'chemistry', path: '/chemistry/orbitals' },
  { id: 'bonding', subject: 'chemistry', path: '/chemistry/build' },
  { id: 'reactions', subject: 'chemistry', path: '/chemistry/reactions' },
  { id: 'acids', subject: 'chemistry', path: '/chemistry/acids' },
  { id: 'battery', subject: 'chemistry', path: '/chemistry/battery' },
  { id: 'states', subject: 'chemistry', path: '/chemistry/states' },
  { id: 'rates', subject: 'chemistry', path: '/chemistry/rates' },
  { id: 'carbon', subject: 'chemistry', path: '/chemistry/carbon' },
  { id: 'solutions', subject: 'chemistry', path: '/chemistry/solutions' },
  { id: 'equilibrium', subject: 'chemistry', path: '/chemistry/equilibrium' },
  { id: 'metals', subject: 'chemistry', path: '/chemistry/metals' },
  { id: 'cell', subject: 'biology', path: '/biology/cell' },
  { id: 'leaf', subject: 'biology', path: '/biology/leaf' },
  { id: 'blood', subject: 'biology', path: '/biology/blood' },
  { id: 'body', subject: 'biology', path: '/biology/body' },
  { id: 'nerves', subject: 'biology', path: '/biology/nerves' },
  { id: 'senses', subject: 'biology', path: '/biology/senses' },
  { id: 'immunity', subject: 'biology', path: '/biology/immunity' },
  { id: 'protein', subject: 'biology', path: '/biology/protein' },
  { id: 'division', subject: 'biology', path: '/biology/division' },
  { id: 'dna', subject: 'biology', path: '/biology/dna' },
  { id: 'heredity', subject: 'biology', path: '/biology/heredity' },
  { id: 'evolution', subject: 'biology', path: '/biology/evolution' },
  { id: 'ecosystems', subject: 'biology', path: '/biology/ecosystems' },
  { id: 'hormones', subject: 'biology', path: '/biology/hormones' },
  { id: 'motion', subject: 'physics', path: '/physics/motion' },
  { id: 'energy', subject: 'physics', path: '/physics/energy' },
  { id: 'pressure', subject: 'physics', path: '/physics/pressure' },
  { id: 'planets', subject: 'physics', path: '/physics/planets' },
  { id: 'waves', subject: 'physics', path: '/physics/waves' },
  { id: 'sound', subject: 'physics', path: '/physics/sound' },
  { id: 'relativity', subject: 'physics', path: '/physics/relativity' },
  { id: 'quantum', subject: 'physics', path: '/physics/quantum' },
  { id: 'light', subject: 'physics', path: '/physics/light' },
  { id: 'circuit', subject: 'physics', path: '/physics/circuit' },
  { id: 'magnets', subject: 'physics', path: '/physics/magnets' },
  { id: 'radioactivity', subject: 'physics', path: '/physics/radioactivity' },
  { id: 'heat', subject: 'physics', path: '/physics/heat' },
];

/** Paths lead through several topics of different subjects; `topics` in the order of the way. Each of them links back to the path. */
export const PATHS: { id: string; path: string; topics: string[] }[] = [
  { id: 'sunToMuscle', path: '/paths/sun-to-muscle', topics: ['light', 'leaf', 'reactions', 'blood', 'body', 'energy'] },
  { id: 'breath', path: '/paths/breath', topics: ['planets', 'body', 'blood', 'elements', 'cell', 'acids', 'waves'] },
  { id: 'stardust', path: '/paths/stardust', topics: ['light', 'elements', 'energy', 'planets', 'reactions', 'leaf', 'blood'] },
];

/** Kinds of exercises; `topic` is where one can read up on it. */
export const EXERCISES = [
  { id: 'build', subject: 'chemistry', topic: 'bonding', path: '/exercises/build' },
  { id: 'balance', subject: 'chemistry', topic: 'reactions', path: '/exercises/balance' },
  { id: 'mix', subject: 'chemistry', topic: 'acids', path: '/exercises/mix' },
  { id: 'battery', subject: 'chemistry', topic: 'battery', path: '/exercises/battery' },
  { id: 'atom', subject: 'chemistry', topic: 'orbitals', path: '/exercises/atom' },
  { id: 'alloy', subject: 'chemistry', topic: 'metals', path: '/exercises/alloy' },
  { id: 'shift', subject: 'chemistry', topic: 'equilibrium', path: '/exercises/shift' },
  { id: 'gene', subject: 'biology', topic: 'dna', path: '/exercises/gene' },
  { id: 'breed', subject: 'biology', topic: 'heredity', path: '/exercises/breed' },
  { id: 'family', subject: 'biology', topic: 'heredity', path: '/exercises/family' },
  { id: 'divide', subject: 'biology', topic: 'division', path: '/exercises/divide' },
  { id: 'web', subject: 'biology', topic: 'ecosystems', path: '/exercises/web' },
  { id: 'dose', subject: 'biology', topic: 'hormones', path: '/exercises/dose' },
  { id: 'match', subject: 'biology', topic: 'senses', path: '/exercises/match' },
  { id: 'aim', subject: 'physics', topic: 'motion', path: '/exercises/aim' },
  { id: 'wire', subject: 'physics', topic: 'circuit', path: '/exercises/wire' },
  { id: 'lens', subject: 'physics', topic: 'light', path: '/exercises/lens' },
  { id: 'orbit', subject: 'physics', topic: 'planets', path: '/exercises/orbit' },
  { id: 'date', subject: 'physics', topic: 'radioactivity', path: '/exercises/date' },
  { id: 'float', subject: 'physics', topic: 'pressure', path: '/exercises/float' },
  { id: 'insulate', subject: 'physics', topic: 'heat', path: '/exercises/insulate' },
] as const;
export type ExerciseId = (typeof EXERCISES)[number]['id'];
