/** Everything this app keeps in the browser, with the key it is stored under. */
export const KEPT = {
  quiz: 'quiz',
  exercises: 'exercises',
  level: 'level',
  locale: 'locale',
  theme: 'vueuse-color-scheme',
} as const;
export type KeptId = keyof typeof KEPT;
/** What is cleared when someone wants their progress gone; settings stay. */
export const PROGRESS: KeptId[] = ['quiz', 'exercises'];

/** Whether anything has been kept at all. */
export const hasProgress = (store: Pick<Storage, 'getItem'>) =>
  PROGRESS.some((id) => {
    const found = store.getItem(KEPT[id]);
    return found !== null && found !== '{}' && found !== '';
  });

/** Clears the progress. Returns the keys that were there. */
export function clearProgress(store: Pick<Storage, 'getItem' | 'removeItem'>): KeptId[] {
  const had = PROGRESS.filter((id) => store.getItem(KEPT[id]) !== null);
  for (const id of had) {
    store.removeItem(KEPT[id]);
  }
  return had;
}
