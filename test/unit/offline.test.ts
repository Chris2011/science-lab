import { expect, test, vi } from 'vitest';
import { mayRegister, registerServiceWorker, SCRIPT, statusOfPage } from '@/offline/serviceWorker';

const container = () => ({ register: vi.fn().mockResolvedValue({}) });

test('a page that really arrived gets the service worker', async () => {
  const sw = container();
  await expect(registerServiceWorker({ base: '/science-lab/', container: sw, status: 200 })).resolves.toBe(true);
  expect(sw.register).toHaveBeenCalledWith('/science-lab/' + SCRIPT, { scope: '/science-lab/' });
});

test('a page that GitHub Pages answered with 404 does not register one', async () => {
  const sw = container();
  // the router shows the right page, but the browser would refuse the registration
  expect(mayRegister({ base: '/', container: sw, status: 404 })).toBe(false);
  await expect(registerServiceWorker({ base: '/', container: sw, status: 404 })).resolves.toBe(false);
  expect(sw.register).not.toHaveBeenCalled();
});

test('without a service worker container nothing happens', async () => {
  expect(mayRegister({ base: '/' })).toBe(false);
  await expect(registerServiceWorker({ base: '/' })).resolves.toBe(false);
});

test('a browser that says nothing about the status still gets one', () => {
  const sw = container();
  expect(mayRegister({ base: '/', container: sw })).toBe(true);
  expect(mayRegister({ base: '/', container: sw, status: 0 })).toBe(true);
});

/** A performance entry as the browser reports it; the test only needs these two fields. */
const entry = (entryType: string, responseStatus?: number) => ({ entryType, responseStatus }) as unknown as PerformanceEntry;

test('the status comes from the navigation entry, if there is one', () => {
  expect(statusOfPage([])).toBeUndefined();
  expect(statusOfPage([entry('resource')])).toBeUndefined();
  expect(statusOfPage([entry('resource'), entry('navigation', 404)])).toBe(404);
  expect(statusOfPage([entry('navigation', 200)])).toBe(200);
});
