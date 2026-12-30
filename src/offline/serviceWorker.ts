/**
 * Registers the service worker that makes the app work offline.
 *
 * GitHub Pages answers every path it does not know with the contents of `404.html` and the status 404.
 * The router takes over from there, so the page works, but a browser refuses to register a service worker
 * from a document that arrived with an error status. The registration therefore waits for a page that
 * really came back with 200, which the first visit to the start page always does.
 */
export const SCRIPT = 'sw.js';

export interface Registrar {
  /** Where the app is served from, with a trailing slash. */
  base: string;
  /** What the browser offers; missing in older ones and in tests. */
  container?: Pick<ServiceWorkerContainer, 'register'>;
  /** How the current page arrived, as the browser reports it. */
  status?: number;
}

/** Whether the service worker may be registered from this page. */
export function mayRegister({ container, status }: Registrar): boolean {
  if (!container) {
    return false;
  }
  // 0 and undefined mean the browser did not say, which is the usual case for a page from a cache
  return status === undefined || status === 0 || status === 200;
}

export async function registerServiceWorker(registrar: Registrar): Promise<boolean> {
  if (!mayRegister(registrar)) {
    return false;
  }
  await registrar.container!.register(registrar.base + SCRIPT, { scope: registrar.base });
  return true;
}

/** How the page that is open now arrived; `undefined` when the browser does not say. */
export function statusOfPage(entries: readonly PerformanceEntry[]): number | undefined {
  const first = entries.find((entry) => entry.entryType === 'navigation');
  return first ? (first as PerformanceNavigationTiming).responseStatus : undefined;
}
