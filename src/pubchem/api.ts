import { AppError, fail, ok, type Result, toAppError } from '@/shared/errors';

/**
 * PubChem's public REST service (PUG REST). It sends `Access-Control-Allow-Origin: *`, so the browser
 * may call it directly; there is no key and no account. The service asks callers to stay under
 * 5 requests a second, which is why the search debounces and asks for whole batches.
 */
const BASE = 'https://pubchem.ncbi.nlm.nih.gov/rest';

/** How many hits one search shows. */
export const HITS = 10;

export interface Hit {
  cid: number;
  /** The name PubChem puts first; for most compounds the common one. */
  title: string;
  formula: string;
  /** g/mol, as PubChem reports it. */
  weight: string;
  /** The systematic name, which is often long and sometimes missing. */
  iupac?: string;
}

/** The picture PubChem draws of a compound. Straight from their server, so nothing is stored here. */
export function pictureOf(cid: number, size = 300): string {
  return `${BASE}/pug/compound/cid/${cid}/PNG?image_size=${size}x${size}`;
}

/** The page at PubChem itself, for readers who want the full record. */
export function recordAt(cid: number): string {
  return `https://pubchem.ncbi.nlm.nih.gov/compound/${cid}`;
}

/** PubChem throttles in bursts, so one short wait usually clears a busy reply. */
const RETRY_AFTER = 700;
const sleep = (ms: number) => new Promise((done) => setTimeout(done, ms));

async function getJson(path: string, signal?: AbortSignal): Promise<Result<unknown>> {
  const first = await getJsonOnce(path, signal);
  if (first.ok || first.error.code !== 'pubchemBusy') {
    return first;
  }
  await sleep(RETRY_AFTER);
  if (signal?.aborted) {
    return fail(new AppError('pubchemAborted'));
  }
  return getJsonOnce(path, signal);
}

async function getJsonOnce(path: string, signal?: AbortSignal): Promise<Result<unknown>> {
  let answer: Response;
  try {
    answer = await fetch(`${BASE}/${path}`, { signal, headers: { Accept: 'application/json' } });
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') {
      return fail(new AppError('pubchemAborted'));
    }
    return fail(toAppError(error, 'pubchemOffline'));
  }
  if (answer.status === 404) {
    return fail(new AppError('pubchemNothing'));
  }
  if (answer.status === 503 || answer.status === 429) {
    return fail(new AppError('pubchemBusy'));
  }
  if (!answer.ok) {
    return fail(new AppError('pubchemFailed', `status ${answer.status}`, { status: answer.status }));
  }
  try {
    return ok(await answer.json());
  } catch (error) {
    return fail(toAppError(error, 'pubchemFailed'));
  }
}

/** Names PubChem knows that begin with what was typed. Its own dictionary, so it tolerates partial words. */
export async function suggest(term: string, signal?: AbortSignal): Promise<Result<string[]>> {
  const answer = await getJson(`autocomplete/compound/${encodeURIComponent(term)}/json?limit=${HITS}`, signal);
  if (!answer.ok) {
    return answer;
  }
  const terms = (answer.value as { dictionary_terms?: { compound?: unknown } }).dictionary_terms?.compound;
  return ok(Array.isArray(terms) ? terms.filter((one): one is string => typeof one === 'string') : []);
}

/** The compound ids of a name. Exact match: PubChem answers 404 when it knows no such name. */
export async function idsOf(name: string, signal?: AbortSignal): Promise<Result<number[]>> {
  const answer = await getJson(`pug/compound/name/${encodeURIComponent(name)}/cids/JSON`, signal);
  if (!answer.ok) {
    return answer;
  }
  const ids = (answer.value as { IdentifierList?: { CID?: unknown } }).IdentifierList?.CID;
  return ok(Array.isArray(ids) ? ids.filter((one): one is number => typeof one === 'number') : []);
}

/** Compounds whose formula is exactly this one. PubChem has a separate, fast index for that. */
export async function idsOfFormula(formula: string, signal?: AbortSignal): Promise<Result<number[]>> {
  const answer = await getJson(`pug/compound/fastformula/${encodeURIComponent(formula)}/cids/JSON?MaxRecords=${HITS}`, signal);
  if (!answer.ok) {
    return answer;
  }
  const ids = (answer.value as { IdentifierList?: { CID?: unknown } }).IdentifierList?.CID;
  return ok(Array.isArray(ids) ? ids.filter((one): one is number => typeof one === 'number') : []);
}

/** Name, formula and weight for several compounds in one request, so a page of hits costs one call. */
export async function detailsOf(cids: readonly number[], signal?: AbortSignal): Promise<Result<Hit[]>> {
  if (cids.length === 0) {
    return ok([]);
  }
  const path = `pug/compound/cid/${cids.join(',')}/property/Title,MolecularFormula,MolecularWeight,IUPACName/JSON`;
  const answer = await getJson(path, signal);
  if (!answer.ok) {
    return answer;
  }
  const rows = (answer.value as { PropertyTable?: { Properties?: unknown } }).PropertyTable?.Properties;
  if (!Array.isArray(rows)) {
    return ok([]);
  }
  const hits = rows.map((row): Hit => {
    const one = row as Record<string, unknown>;
    return {
      cid: Number(one['CID']),
      title: String(one['Title'] ?? one['IUPACName'] ?? one['CID']),
      formula: String(one['MolecularFormula'] ?? ''),
      weight: String(one['MolecularWeight'] ?? ''),
      iupac: typeof one['IUPACName'] === 'string' ? one['IUPACName'] : undefined,
    };
  });
  // PubChem answers in its own order; keep the order that was asked for
  const order = new Map(cids.map((cid, at) => [cid, at]));
  return ok(hits.toSorted((a, b) => (order.get(a.cid) ?? 0) - (order.get(b.cid) ?? 0)));
}
