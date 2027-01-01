/**
 * Science Lab UI library: small, accessible building blocks on top of daisyUI classes.
 * Rules: no imports from the app, texts come in through props or slots. Outside this folder there are no raw
 * controls (<button>, <input> …) and no daisyUI component classes – test/unit/uiLibrary.test.ts checks it.
 * This file is the library's only barrel: everything else in the app imports files directly.
 */
export { default as SlAlert } from './SlAlert.vue';
export { default as SlAlphabet } from './SlAlphabet.vue';
export { default as SlBadge } from './SlBadge.vue';
export { default as SlButton } from './SlButton.vue';
export { default as SlCard } from './SlCard.vue';
export { default as SlChoice } from './SlChoice.vue';
export { default as SlDialog } from './SlDialog.vue';
export { default as SlEmpty } from './SlEmpty.vue';
export { default as SlIconButton } from './SlIconButton.vue';
export { default as SlInput } from './SlInput.vue';
export { default as SlRange } from './SlRange.vue';
export { default as SlSelect } from './SlSelect.vue';
export type { SelectOption } from './SlSelect.vue';
export { default as SlSpinner } from './SlSpinner.vue';
export { default as SlTextarea } from './SlTextarea.vue';
export { default as SlToggle } from './SlToggle.vue';
export { default as SlIcon } from './SlIcon.vue';
export { ICONS } from './icons';
