import { mount } from '@vue/test-utils';
import { createPinia } from 'pinia';
import { describe, expect, it } from 'vitest';
import HomePage from '@/home/HomePage.vue';
import { i18n } from '@/shared/i18n/i18n';

/** A component test through what the user sees and does: text on the page, a click. */
function mountHome() {
  return mount(HomePage, { global: { plugins: [createPinia(), i18n] } });
}

describe('HomePage', () => {
  it('shows the app name and switches the theme', async () => {
    const page = mountHome();
    expect(page.get('h1').text()).toBe('Science Lab');

    await page.get('button').trigger('click');

    expect(document.documentElement.dataset.theme).toBe('science-lab-dark');
  });
});
