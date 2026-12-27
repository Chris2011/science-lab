import { registerElementNames } from '@/elements/elementTexts';
import { registerTexts } from '@/shared/i18n/i18n';
import de from './de.json';
import en from './en.json';

export function registerSubstanceTexts() {
  registerElementNames();
  registerTexts({ en, de });
}
