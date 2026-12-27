export interface Option {
  id: string;
  correct: boolean;
}

const IDS = ['a', 'b', 'c'];

/** In the texts option `a` is always the right one; the order on screen turns with the question number, so it is not always first. */
export function optionsOf(question: number): Option[] {
  return IDS.map((_, i) => IDS[(i + question + 1) % IDS.length]!).map((id) => ({ id, correct: id === 'a' }));
}

/** Every topic asks this many questions. */
export const QUESTIONS = 3;
