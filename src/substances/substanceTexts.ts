import { registerElementNames } from '@/elements/elementTexts';
import { i18n, registerTexts } from '@/shared/i18n/i18n';
import de from './de.json';
import en from './en.json';

/** The names, the wording of the pages, and what water is: the home page shows that one without fetching more. */
export function registerSubstanceTexts() {
  registerElementNames();
  registerTexts({ en, de });
}

/** What the other substances are, on all three levels, one file per language: 200 KB that only a substance page needs. */
const ABOUT = import.meta.glob<{ default: Record<string, Record<string, string>> }>('./about/*.json');
const fetched = new Set<string>();

/** Fetches the descriptions for the language shown, once. Call it before a page reads `substance.<id>.simple`. */
export async function loadSubstanceAbout(): Promise<void> {
  const locale = i18n.global.locale.value;
  if (fetched.has(locale)) {
    return;
  }
  const file = ABOUT[`./about/${locale}.json`];
  if (!file) {
    return;
  }
  const about = (await file()).default;
  // merge under the same keys the names already use, so `substance.<id>.simple` resolves
  i18n.global.mergeLocaleMessage(locale, { substance: about });
  fetched.add(locale);
}
