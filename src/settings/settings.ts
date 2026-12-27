import { useColorMode, useStorage } from '@vueuse/core';
import { defineStore } from 'pinia';
import { computed, watchEffect } from 'vue';
import { i18n } from '@/shared/i18n/i18n';

/** How deep the explanations go. The models are the same on every level. */
export const LEVELS = ['simple', 'school', 'advanced'] as const;
export type Level = (typeof LEVELS)[number];
export type Locale = 'en' | 'de';

const known = <T extends string>(values: readonly T[], value: string, fallback: T): T => values.find((v) => v === value) ?? fallback;

/**
 * App settings, kept in the browser. The theme follows the OS until the user picks one; `data-theme` on <html> selects the
 * science-lab-light / science-lab-dark theme of src/app/styles.css.
 */
function settings() {
  const mode = useColorMode({ attribute: 'data-theme', modes: { light: 'science-lab-light', dark: 'science-lab-dark' } });
  const dark = computed(() => mode.value === 'dark');
  function toggleTheme() {
    mode.value = dark.value ? 'light' : 'dark';
  }

  // what comes out of the storage may be from an older version or edited by hand
  const storedLevel = useStorage<string>('level', 'simple');
  const level = computed<Level>({ get: () => known(LEVELS, storedLevel.value, 'simple'), set: (value) => (storedLevel.value = value) });

  const storedLocale = useStorage<string>('locale', i18n.global.locale.value);
  const locale = computed<Locale>({
    get: () => known(['en', 'de'], storedLocale.value, 'en'),
    set: (value) => (storedLocale.value = value),
  });
  watchEffect(() => {
    i18n.global.locale.value = locale.value;
    document.documentElement.lang = locale.value;
  });

  return { mode, dark, toggleTheme, level, locale };
}

export const useSettings = defineStore('settings', settings);
