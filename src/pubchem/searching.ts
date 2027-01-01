import { ok, type Result } from '@/shared/errors';
import { detailsOf, type Hit, HITS, idsOf, idsOfFormula, suggest } from './api';

/** Shorter than this and PubChem's dictionary returns noise, so the search waits. */
export const SHORTEST = 2;
/** Name lookups to run together. PubChem asks callers to stay under five requests a second. */
const AT_ONCE = 3;
/**
 * How many suggested names to look up. The dictionary mostly offers spellings of the same compound
 * ("Vancomycin", "Vancomycin HCL", "Vancomycinum"), so more names cost requests without adding hits,
 * and a burst of them makes PubChem answer 503.
 */
const SUGGESTIONS = 5;

/**
 * A molecular formula rather than a name: element symbols with counts and nothing else, as in
 * C8H10N4O2. PubChem looks those up in its own formula index; asked as a name it returns nonsense.
 */
const FORMULA = /^(?:[A-Z][a-z]?\d*){2,}$/;
export const looksLikeFormula = (term: string): boolean => FORMULA.test(term) && /\d/.test(term);

export interface Found {
  hits: Hit[];
  /** What was actually looked up: the typed term, or the names the dictionary offered for it. */
  terms: string[];
}

/**
 * Looks a term up at PubChem. An exact name is one request for its ids; anything else goes through
 * PubChem's own dictionary first, so half-typed and misspelt words still find something.
 */
export async function search(term: string, signal?: AbortSignal): Promise<Result<Found>> {
  const wanted = term.trim();
  if (wanted.length < SHORTEST) {
    return ok({ hits: [], terms: [] });
  }

  if (looksLikeFormula(wanted)) {
    const byFormula = await idsOfFormula(wanted, signal);
    if (byFormula.ok && byFormula.value.length > 0) {
      const hits = await detailsOf(byFormula.value, signal);
      return hits.ok ? ok({ hits: hits.value, terms: [wanted] }) : hits;
    }
    if (!byFormula.ok && byFormula.error.code === 'pubchemAborted') {
      return byFormula;
    }
    // a formula PubChem does not hold: say so rather than offering unrelated names
    return ok({ hits: [], terms: [] });
  }

  const direct = await idsOf(wanted, signal);
  if (direct.ok && direct.value.length > 0) {
    const hits = await detailsOf(direct.value.slice(0, HITS), signal);
    return hits.ok ? ok({ hits: hits.value, terms: [wanted] }) : hits;
  }
  // Only give up here if the search cannot go on: an unknown name is ordinary, and a busy
  // service on this one call should still let the dictionary have its turn.
  if (!direct.ok && direct.error.code === 'pubchemAborted') {
    return direct;
  }

  const names = await suggest(wanted, signal);
  if (!names.ok) {
    // nothing worked: report what went wrong with the exact name if that was the real failure
    return !direct.ok && direct.error.code !== 'pubchemNothing' ? direct : names;
  }
  if (names.value.length === 0) {
    return ok({ hits: [], terms: [] });
  }

  // one id per suggested name, a few at a time and only the first handful of names
  const asking = names.value.slice(0, SUGGESTIONS);
  const looked: { name: string; cid: number }[] = [];
  for (let at = 0; at < asking.length; at += AT_ONCE) {
    const batch = asking.slice(at, at + AT_ONCE);
    const answers = await Promise.all(batch.map((name) => idsOf(name, signal)));
    for (const [index, ids] of answers.entries()) {
      const cid = ids.ok ? ids.value[0] : undefined;
      if (cid !== undefined) {
        looked.push({ name: batch[index]!, cid });
      }
    }
  }

  const found: number[] = [];
  const terms: string[] = [];
  for (const { name, cid } of looked) {
    if (!found.includes(cid)) {
      found.push(cid);
      terms.push(name);
    }
  }
  if (found.length === 0) {
    return ok({ hits: [], terms: [] });
  }
  const hits = await detailsOf(found, signal);
  if (hits.ok) {
    return ok({ hits: hits.value, terms });
  }
  // the ids are good even when the details call failed: show the names rather than nothing
  if (hits.error.code === 'pubchemAborted') {
    return hits;
  }
  return ok({ hits: looked.slice(0, found.length).map(({ name, cid }) => ({ cid, title: name, formula: '', weight: '' })), terms });
}
