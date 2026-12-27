export const SUBJECTS = ['chemistry', 'biology', 'physics'] as const;
export type Subject = (typeof SUBJECTS)[number];

/** Every topic of the app: the start page lists them, the title is `topics.<id>.title`. The pages are in src/app/router.ts. */
export const TOPICS: { id: string; subject: Subject; path: string }[] = [
  { id: 'elements', subject: 'chemistry', path: '/chemistry/elements' },
  { id: 'reactions', subject: 'chemistry', path: '/chemistry/reactions' },
];
