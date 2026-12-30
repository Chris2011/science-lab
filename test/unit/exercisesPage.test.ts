import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils';
import { createPinia } from 'pinia';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App from '@/app/App.vue';
import { router } from '@/app/router';
import { atomsIn } from '@/reactions/reactions';
import { i18n } from '@/shared/i18n/i18n';
import { EXERCISES } from '@/topics/topics';

async function open(path: string) {
  const app = mount(App, { global: { plugins: [createPinia(), i18n, router] } });
  await router.push(path);
  await flushPromises();
  const press = async (text: string) => {
    await app
      .findAll('button')
      .find((button) => button.text() === text)!
      .trigger('click');
    await flushPromises();
  };
  return { app, press };
}
const stored = () => JSON.parse(localStorage.getItem('exercises') ?? '{}') as unknown;

enableAutoUnmount(afterEach);
beforeEach(() => localStorage.clear());

describe('exercises page', () => {
  it.each(EXERCISES)('shows every level of $path without missing texts and accepts its own solution', async ({ id, path }) => {
    // no flying ball in the way
    vi.stubGlobal('performance', { now: vi.fn(() => Date.now() * 1000) });
    const { app, press } = await open(path);
    for (const level of ['First steps', 'Easy', 'Medium', 'Hard', 'Expert']) {
      await app
        .findAll('main label')
        .find((label) => label.text() === level)!
        .get('input')
        .setValue(true);
      await press('Hint');
      expect(app.text()).not.toMatch(
        /\b(exercises|topics|dna|heredity|motion|circuit|bonding|element|acids|battery|division|planets|radioactivity|equilibrium|senses|pressure|metals|hormones|heat|fire|microbes|chips)\.[a-z]/,
      );
      await press('Show a solution');
      expect(app.text()).toContain('This is one way to solve it');
      expect(app.text()).not.toMatch(/\bexercises\.[a-z]/);
    }
    vi.unstubAllGlobals();
    expect(stored()).toEqual({ [id]: { level: 5, row: 0, solved: 0 } });
  });

  it('counts solved ones and moves up after three in a row', async () => {
    const { app, press } = await open('/exercises/build');
    for (let i = 0; i < 3; i++) {
      await press('Check');
      expect(app.text()).toContain('That is a different formula');
      const atoms = atomsIn(app.get('main h2').text().replace('Build a molecule: ', ''));
      for (const [symbol, name] of Object.entries({ C: 'Carbon', N: 'Nitrogen', O: 'Oxygen', S: 'Sulfur', Cl: 'Chlorine' })) {
        for (let k = 0; k < (atoms[symbol] ?? 0); k++) {
          await app
            .findAll('button')
            .find((button) => button.text().startsWith(name))!
            .trigger('click');
        }
      }
      await press('Fill up with hydrogen');
      await press('Check');
      expect(app.text()).toContain('Correct!');
      expect(app.text().includes('You have reached a new level: Easy.')).toBe(i === 2);
      if (i < 2) {
        await press('Next exercise');
      }
    }
    expect(stored()).toEqual({ build: { level: 2, row: 0, solved: 3 } });
    await router.push('/');
    await flushPromises();
    expect(app.get('#exercises').text()).toContain('3 solved');
  });

  it.each(['null', '[]', '{"build":7}', '{"build":{"level":9,"row":-1,"solved":"x"}}'])(
    'survives odd stored progress: %s',
    async (text) => {
      localStorage.setItem('exercises', text);
      expect((await open('/exercises')).app.text()).toContain('Solved: 0.');
    },
  );

  it('says so when a kind does not exist', async () => {
    expect((await open('/exercises/cooking')).app.text()).toContain('Page not found');
  });
});
