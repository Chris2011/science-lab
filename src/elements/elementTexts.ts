import { registerTexts } from '@/shared/i18n/i18n';
import de from './de.json';
import en from './en.json';
import namesDe from './names.de.json';
import namesEn from './names.en.json';

/** Names and uses of the elements (`element.name.Fe`), also for features that show atoms. */
export function registerElementNames() {
  registerTexts({ en: namesEn, de: namesDe });
}

export function registerElementTexts() {
  registerElementNames();
  registerTexts({ en, de });
}
