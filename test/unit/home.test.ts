import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils';
import { createPinia } from 'pinia';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import App from '@/app/App.vue';
import { router } from '@/app/router';
import { useSettings } from '@/settings/settings';
import { i18n } from '@/shared/i18n/i18n';
import { QUESTIONS } from '@/topics/quiz';
import { PATHS, TOPICS } from '@/topics/topics';

/** The whole app through what the user sees. happy-dom has no WebGL, so this also covers devices without 3D. */
async function open(path: string) {
  const pinia = createPinia();
  const app = mount(App, { global: { plugins: [pinia, i18n, router] } });
  await router.push(path);
  await flushPromises();
  return { app, settings: useSettings(pinia) };
}

// all apps share the router: one left mounted would render every later page as well
enableAutoUnmount(afterEach);
beforeEach(() => localStorage.clear());

describe('app', () => {
  it('starts with water and links every topic', async () => {
    const { app } = await open('/');
    expect(app.get('h1').text()).toBe('What is inside water?');
    const links = app.findAll('main a').map((link) => link.attributes('href'));
    expect(links).toEqual(expect.arrayContaining([...TOPICS, ...PATHS].map((topic) => topic.path)));
  });

  it.each([...TOPICS, ...PATHS])('opens $path with title, explanation and quiz, without missing texts', async ({ id, path }) => {
    const { app } = await open(path);
    expect(app.get('h1').text()).toBe(i18n.global.t(`topics.${id}.title`));
    expect(app.text()).toContain('Check yourself');
    // a missing text shows its key, e.g. "cell.explain.simple"
    expect(app.text()).not.toMatch(new RegExp(`\\b(${id}|topics|quiz)\\.[a-z]`));
  });

  it.each(TOPICS)('shows every view and choice of $path without missing texts', async ({ id, path }) => {
    const { app } = await open(path);
    // a click on the first choice may bring new ones
    for (let i = 0; i < app.findAll('main input[type="radio"]').length; i++) {
      await app.findAll('main input[type="radio"]')[i]!.setValue(true);
      expect(app.text()).not.toMatch(new RegExp(`\\b(${id}|topics|quiz)\\.[a-z]`));
    }
  });

  it('switches level, language and theme', async () => {
    const { app, settings } = await open('/physics/motion');
    expect(app.text()).toContain('Once the ball has left your hand');
    settings.level = 'advanced';
    settings.locale = 'de';
    await flushPromises();
    expect(app.text()).toContain('Ohne Reibung ist die Wurfweite');
    expect(document.documentElement.lang).toBe('de');
    settings.locale = 'en';
    await flushPromises();
    await app.get('button[aria-label="Dark theme"]').trigger('click');
    expect(document.documentElement.dataset.theme).toBe('science-lab-dark');
  });

  it('answers a wrong and a right quiz choice', async () => {
    const { app } = await open('/chemistry/inside');
    const answer = (text: string) => app.findAll('button').find((button) => button.text() === text)!;
    await answer('A drop').trigger('click');
    expect(app.text()).toContain('Not quite');
    await answer('A water molecule').trigger('click');
    expect(app.text()).toContain('Correct.');
  });

  it('remembers solved questions and shows them on the start page', async () => {
    const first = await open('/chemistry/inside');
    const answer = (app: typeof first.app, text: string) => app.findAll('button').find((button) => button.text() === text)!;
    expect(first.app.text()).toContain('Question 1 of 3');
    await answer(first.app, 'A drop').trigger('click');
    expect(localStorage.getItem('quiz') ?? '{}').toBe('{}');
    await answer(first.app, 'A water molecule').trigger('click');
    await flushPromises();
    first.app.unmount();

    // a new visit: only the browser storage is left
    const start = await open('/');
    expect(start.app.get('#chemistry').text()).toContain('Quiz: 1 of 3 solved');
    // counted, not written down, so a new chemistry page does not break this test
    const chemistry = TOPICS.filter(({ subject }) => subject === 'chemistry').length * QUESTIONS;
    expect(start.app.get('#chemistry').text()).toContain(`Quiz: 1 of ${chemistry} solved`);
    expect(start.app.get('#physics').text()).not.toContain('Quiz:');
    start.app.unmount();
    expect((await open('/chemistry/inside')).app.text()).toContain('Question 2 of 3');
  });

  it.each(['null', '[]', '{"motion":"all"}', '{"motion":[7,-1,"1"]}', 'broken'])('survives odd stored progress: %s', async (stored) => {
    localStorage.setItem('quiz', stored);
    const { app } = await open('/');
    expect(app.get('#physics').text()).not.toContain('Quiz:');
  });

  it('leads along a path and back from its topics', async () => {
    const { app } = await open('/paths/sun-to-muscle');
    const press = (text: string) =>
      app
        .findAll('button')
        .find((button) => button.text() === text)!
        .trigger('click');
    expect(app.text()).toContain('Of 1,000 J of sunlight, 1,000 J are still usable');
    for (let i = 0; i < 5; i++) {
      await press('Next station');
    }
    expect(app.text()).toContain('Of 1,000 J of sunlight, 9 J are still usable');
    expect(app.findAll('main a').map((link) => link.attributes('href'))).toContain('/physics/energy');
    const topic = await open('/physics/energy');
    expect(topic.app.get('a[href="/paths/sun-to-muscle"]').text()).toBe('From sunlight to muscle');
  });

  it('says so when an element or substance does not exist', async () => {
    expect((await open('/chemistry/elements/Xx')).app.text()).toContain('Page not found');
    expect((await open('/chemistry/inside/kryptonite')).app.text()).toContain('Page not found');
  });
});
