/** What is kept for one person on the server. Nothing else of them is stored (ADR-009). */
export interface Saved {
  /** Which quiz questions of a topic were answered right. */
  quiz: Record<string, number[]>;
  /** How far they have come with each kind of exercise. */
  exercises: Record<string, Standing>;
}

/** The part of an exercise standing that is worth keeping across devices. */
export interface Standing {
  level: number;
  row: number;
  solved: number;
}

export const EMPTY: Saved = { quiz: {}, exercises: {} };
