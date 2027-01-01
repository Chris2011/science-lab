import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { detailsOf, idsOf, pictureOf, recordAt, suggest } from '@/pubchem/api';
import { looksLikeFormula, search } from '@/pubchem/searching';

/** Answers PubChem would give, keyed by the part of the path that identifies the call. */
type Replies = Record<string, { status?: number; body?: unknown }>;

function servePubChem(replies: Replies) {
  return vi.fn((input: RequestInfo | URL) => {
    const url = String(input);
    const match = Object.keys(replies).find((part) => url.includes(part));
    const reply = match ? replies[match]! : { status: 404 };
    const status = reply.status ?? 200;
    return Promise.resolve({
      ok: status >= 200 && status < 300,
      status,
      json: () => Promise.resolve(reply.body ?? {}),
    } as Response);
  });
}

const properties = (rows: object[]) => ({ PropertyTable: { Properties: rows } });
const ASPIRIN = {
  CID: 2244,
  Title: 'Aspirin',
  MolecularFormula: 'C9H8O4',
  MolecularWeight: '180.16',
  IUPACName: '2-acetyloxybenzoic acid',
};

beforeEach(() => {
  vi.stubGlobal('fetch', servePubChem({}));
});
afterEach(() => {
  vi.unstubAllGlobals();
});

describe('the PubChem links', () => {
  it('points at the picture and the record of a compound', () => {
    expect(pictureOf(2244)).toBe('https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/cid/2244/PNG?image_size=300x300');
    expect(recordAt(2244)).toBe('https://pubchem.ncbi.nlm.nih.gov/compound/2244');
  });
});

describe('asking PubChem', () => {
  it('reads the names out of an autocomplete answer', async () => {
    vi.stubGlobal('fetch', servePubChem({ autocomplete: { body: { dictionary_terms: { compound: ['caffeine', 'caffeic acid'] } } } }));
    const answer = await suggest('caffe');
    expect(answer.ok && answer.value).toEqual(['caffeine', 'caffeic acid']);
  });

  it('reads the ids of a name', async () => {
    vi.stubGlobal('fetch', servePubChem({ '/cids/JSON': { body: { IdentifierList: { CID: [2244] } } } }));
    const answer = await idsOf('aspirin');
    expect(answer.ok && answer.value).toEqual([2244]);
  });

  it('turns a 404 into "nothing found", not a crash', async () => {
    vi.stubGlobal('fetch', servePubChem({ '/cids/JSON': { status: 404 } }));
    const answer = await idsOf('zzzz');
    expect(answer.ok).toBe(false);
    expect(!answer.ok && answer.error.code).toBe('pubchemNothing');
  });

  it('tries a busy service once more, then names it', async () => {
    const fetcher = servePubChem({ '/cids/JSON': { status: 503 } });
    vi.stubGlobal('fetch', fetcher);
    const answer = await idsOf('aspirin');
    expect(!answer.ok && answer.error.code).toBe('pubchemBusy');
    expect(fetcher).toHaveBeenCalledTimes(2);
  });

  it('takes the second answer when the first said busy', async () => {
    let call = 0;
    vi.stubGlobal(
      'fetch',
      vi.fn(() => {
        call += 1;
        const busy = call === 1;
        return Promise.resolve({
          ok: !busy,
          status: busy ? 503 : 200,
          json: () => Promise.resolve({ IdentifierList: { CID: [2244] } }),
        } as Response);
      }),
    );
    const answer = await idsOf('aspirin');
    expect(answer.ok && answer.value).toEqual([2244]);
  });

  it('survives a network that is not there', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(() => Promise.reject(new TypeError('Failed to fetch'))),
    );
    const answer = await idsOf('aspirin');
    expect(!answer.ok && answer.error.code).toBe('pubchemOffline');
  });

  it('keeps the order that was asked for, whatever order PubChem answers in', async () => {
    const water = { CID: 962, Title: 'Water', MolecularFormula: 'H2O', MolecularWeight: '18.015' };
    vi.stubGlobal('fetch', servePubChem({ '/property/': { body: properties([water, ASPIRIN]) } }));
    const answer = await detailsOf([2244, 962]);
    expect(answer.ok && answer.value.map((hit) => hit.cid)).toEqual([2244, 962]);
  });

  it('asks for all the compounds in one request', async () => {
    const fetcher = servePubChem({ '/property/': { body: properties([]) } });
    vi.stubGlobal('fetch', fetcher);
    await detailsOf([1, 2, 3]);
    expect(fetcher).toHaveBeenCalledTimes(1);
    expect(String(fetcher.mock.calls[0]![0])).toContain('/cid/1,2,3/');
  });

  it('asks for nothing when there is nothing to ask about', async () => {
    const fetcher = servePubChem({});
    vi.stubGlobal('fetch', fetcher);
    expect((await detailsOf([])).ok).toBe(true);
    expect(fetcher).not.toHaveBeenCalled();
  });
});

describe('telling a formula from a name', () => {
  it.each(['C9H8O4', 'H2O', 'C8H10N4O2', 'NaCl2', 'C66H75Cl2N9O24'])('reads %s as a formula', (term) => {
    expect(looksLikeFormula(term)).toBe(true);
  });

  it.each(['aspirin', 'caffeine', 'vitamin C', 'Water', 'NaCl', 'vancomyc', 'acid-3'])('reads %s as a name', (term) => {
    expect(looksLikeFormula(term)).toBe(false);
  });
});

describe('searching', () => {
  it('sends a formula to the formula index, not the name lookup', async () => {
    const calls: string[] = [];
    vi.stubGlobal(
      'fetch',
      vi.fn((input: RequestInfo | URL) => {
        const url = String(input);
        calls.push(url);
        const body = url.includes('fastformula')
          ? { IdentifierList: { CID: [2519] } }
          : properties([{ CID: 2519, Title: 'Caffeine', MolecularFormula: 'C8H10N4O2', MolecularWeight: '194.19' }]);
        return Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve(body) } as Response);
      }),
    );
    const answer = await search('C8H10N4O2');
    expect(answer.ok && answer.value.hits[0]?.title).toBe('Caffeine');
    expect(calls.some((url) => url.includes('fastformula'))).toBe(true);
    expect(calls.some((url) => url.includes('/name/'))).toBe(false);
  });

  it('says nothing found for a formula PubChem does not hold, instead of guessing names', async () => {
    const calls: string[] = [];
    vi.stubGlobal(
      'fetch',
      vi.fn((input: RequestInfo | URL) => {
        calls.push(String(input));
        return Promise.resolve({ ok: false, status: 404, json: () => Promise.resolve({}) } as Response);
      }),
    );
    const answer = await search('C99H2');
    expect(answer.ok && answer.value.hits).toEqual([]);
    expect(calls.some((url) => url.includes('autocomplete'))).toBe(false);
  });

  it('takes an exact name straight to its compound', async () => {
    vi.stubGlobal(
      'fetch',
      servePubChem({ '/cids/JSON': { body: { IdentifierList: { CID: [2244] } } }, '/property/': { body: properties([ASPIRIN]) } }),
    );
    const answer = await search('aspirin');
    expect(answer.ok && answer.value.hits[0]?.title).toBe('Aspirin');
    expect(answer.ok && answer.value.terms).toEqual(['aspirin']);
  });

  it('falls back to the dictionary when the name is unknown', async () => {
    const calls: string[] = [];
    vi.stubGlobal(
      'fetch',
      vi.fn((input: RequestInfo | URL) => {
        const url = String(input);
        calls.push(url);
        if (url.includes('/name/caffe/')) {
          return Promise.resolve({ ok: false, status: 404, json: () => Promise.resolve({}) } as Response);
        }
        if (url.includes('autocomplete')) {
          const body = { dictionary_terms: { compound: ['caffeine'] } };
          return Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve(body) } as Response);
        }
        if (url.includes('/cids/JSON')) {
          const body = { IdentifierList: { CID: [2519] } };
          return Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve(body) } as Response);
        }
        const body = properties([{ CID: 2519, Title: 'Caffeine', MolecularFormula: 'C8H10N4O2', MolecularWeight: '194.19' }]);
        return Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve(body) } as Response);
      }),
    );
    const answer = await search('caffe');
    expect(answer.ok && answer.value.hits[0]?.title).toBe('Caffeine');
    // the typed word is not among them, which is what tells the page to explain the suggestions
    expect(answer.ok && answer.value.terms).toEqual(['caffeine']);
    expect(calls.some((url) => url.includes('autocomplete'))).toBe(true);
  });

  it('asks nothing at all for a term that is too short', async () => {
    const fetcher = servePubChem({});
    vi.stubGlobal('fetch', fetcher);
    const answer = await search('a');
    expect(answer.ok && answer.value.hits).toEqual([]);
    expect(fetcher).not.toHaveBeenCalled();
  });

  it('passes a real failure on instead of showing an empty result', async () => {
    vi.stubGlobal('fetch', servePubChem({ '/cids/JSON': { status: 503 }, autocomplete: { status: 503 } }));
    const answer = await search('aspirin');
    expect(answer.ok).toBe(false);
    expect(!answer.ok && answer.error.code).toBe('pubchemBusy');
  });

  it('shows the names it found when the details call fails', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn((input: RequestInfo | URL) => {
        const url = String(input);
        if (url.includes('/property/')) {
          return Promise.resolve({ ok: false, status: 500, json: () => Promise.resolve({}) } as Response);
        }
        if (url.includes('autocomplete')) {
          const body = { dictionary_terms: { compound: ['vancomycin'] } };
          return Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve(body) } as Response);
        }
        if (url.includes('/name/vancomyc/')) {
          return Promise.resolve({ ok: false, status: 404, json: () => Promise.resolve({}) } as Response);
        }
        const body = { IdentifierList: { CID: [14969] } };
        return Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve(body) } as Response);
      }),
    );
    const answer = await search('vancomyc');
    expect(answer.ok && answer.value.hits).toEqual([{ cid: 14969, title: 'vancomycin', formula: '', weight: '' }]);
  });

  it('still asks the dictionary when the exact name came back busy', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn((input: RequestInfo | URL) => {
        const url = String(input);
        if (url.includes('/name/vancomyc/')) {
          return Promise.resolve({ ok: false, status: 503, json: () => Promise.resolve({}) } as Response);
        }
        if (url.includes('autocomplete')) {
          const body = { dictionary_terms: { compound: ['vancomycin'] } };
          return Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve(body) } as Response);
        }
        if (url.includes('/cids/JSON')) {
          const body = { IdentifierList: { CID: [14969] } };
          return Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve(body) } as Response);
        }
        const body = properties([{ CID: 14969, Title: 'Vancomycin', MolecularFormula: 'C66H75Cl2N9O24', MolecularWeight: '1449.3' }]);
        return Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve(body) } as Response);
      }),
    );
    const answer = await search('vancomyc');
    expect(answer.ok && answer.value.hits[0]?.title).toBe('Vancomycin');
  });
});
