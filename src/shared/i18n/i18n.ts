import { createI18n } from 'vue-i18n';
import type { AppError } from '@/shared/errors';
import de from './de.json';
import en from './en.json';

/**
 * English is the source language: every visible text is a key in en.json, German sits next to it in de.json
 * (test/unit/translations.test.ts keeps both in step). A feature brings its own en.json/de.json
 * in its folder and registers them with `registerTexts`, so they load with its page.
 */
export type Messages = typeof en;

export const i18n = createI18n({
  legacy: false,
  locale: navigator.language.startsWith('de') ? 'de' : 'en',
  fallbackLocale: 'en',
  messages: { en, de },
});

/** Adds the texts of a feature. Safe to call again: the same keys are written once more. */
export function registerTexts(texts: { en: object; de: object }) {
  i18n.global.mergeLocaleMessage('en', texts.en);
  i18n.global.mergeLocaleMessage('de', texts.de);
}

/** The user text of an AppError: `errors.<code>`, or the generic one with the technical detail. */
export function errorText(error: AppError): string {
  const key = `errors.${error.code}`;
  const t = i18n.global;
  return t.te(key, 'en') ? t.t(key, error.params) : t.t('errors.unknown', { detail: error.message });
}
