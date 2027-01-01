import { refDebounced } from '@vueuse/core';
import { ref, shallowRef, watch } from 'vue';
import type { AppError } from '@/shared/errors';
import type { Hit } from './api';
import { search, SHORTEST } from './searching';

/** Long enough that typing a word is one search, short enough to feel immediate. */
const WAIT = 400;

/**
 * The state of a live search against PubChem: what was typed, what came back, and what went wrong.
 * Each new term cancels the request before it, so a slow answer cannot overwrite a newer one.
 */
export function usePubChemSearch() {
  const term = ref('');
  const settled = refDebounced(term, WAIT);
  const hits = shallowRef<Hit[]>([]);
  const terms = shallowRef<string[]>([]);
  const busy = ref(false);
  const error = shallowRef<AppError | undefined>();
  /** The term the hits belong to, so the page can say what it searched for. */
  const searched = ref('');
  let running: AbortController | undefined;

  watch(settled, async (wanted) => {
    running?.abort();
    error.value = undefined;
    if (wanted.trim().length < SHORTEST) {
      hits.value = [];
      terms.value = [];
      searched.value = '';
      busy.value = false;
      return;
    }

    const mine = new AbortController();
    running = mine;
    busy.value = true;
    const answer = await search(wanted, mine.signal);
    if (mine.signal.aborted) {
      return;
    }
    busy.value = false;
    searched.value = wanted;
    if (answer.ok) {
      hits.value = answer.value.hits;
      terms.value = answer.value.terms;
    } else if (answer.error.code !== 'pubchemAborted') {
      hits.value = [];
      terms.value = [];
      error.value = answer.error;
    }
  });

  return { term, hits, terms, busy, error, searched };
}
