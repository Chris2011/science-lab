<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import { registerElementNames } from '@/elements/elementTexts';
import ChemicalFormula from '@/molecules/ChemicalFormula.vue';
import { SlAlphabet, SlBadge, SlButton, SlChoice, SlEmpty, SlInput } from '@/shared/ui';
import { registerTexts } from '@/shared/i18n/i18n';
import { registerSubstanceTexts } from '@/substances/substanceTexts';
import de from './de.json';
import en from './en.json';
import { ENTRIES, type Entry, type KindId, KINDS } from './entries';
import { ALPHABET, browse, byLetter, lettersIn, PER_PAGE } from './register';

registerTexts({ en, de });
registerSubstanceTexts();
registerElementNames();
const { t, n } = useI18n();
const search = ref('');
const letter = ref('all');
const kind = ref<KindId | 'all'>('all');
const page = ref(1);

const nameOf = (entry: Entry) => t(entry.nameKey);
const found = computed(() => browse(ENTRIES, { search: search.value, letter: letter.value, kind: kind.value, page: page.value, nameOf }));
const groups = computed(() => byLetter(found.value.page, nameOf));
const letters = computed(() => lettersIn(ENTRIES, nameOf));
const kinds = computed(() => [
  { value: 'all', label: t('register.kind.all', { count: n(found.value.counts.all) }) },
  ...KINDS.map((value) => ({ value, label: `${t(`register.kind.${value}`)} (${n(found.value.counts[value] ?? 0)})` })),
]);
watch([search, letter, kind], () => (page.value = 1));

/** A kind is easier to tell apart by colour than by a word in grey. */
const TONES: Record<KindId, 'neutral' | 'primary' | 'success'> = {
  topic: 'primary',
  path: 'primary',
  substance: 'success',
  element: 'neutral',
  exercise: 'neutral',
};
</script>

<template>
  <article class="flex flex-col gap-6">
    <header class="flex flex-col gap-2">
      <h1 class="text-4xl font-extrabold tracking-tight text-balance sm:text-5xl">{{ t('register.title') }}</h1>
      <p class="max-w-prose text-lg opacity-80">{{ t('register.lead', { count: n(ENTRIES.length) }) }}</p>
    </header>
    <SlInput v-model="search" type="search" class="max-w-sm" :aria-label="t('register.search')" :placeholder="t('register.search')" />
    <SlChoice v-model="kind" :label="t('register.whatKind')" :options="kinds" />
    <SlAlphabet
      v-model="letter"
      :letters="ALPHABET"
      :available="letters"
      :label="t('register.byLetter')"
      :all-label="t('register.allLetters')"
    />
    <p class="text-sm opacity-80" aria-live="polite">{{ t('register.howMany', { count: n(found.all.length), all: n(ENTRIES.length) }) }}</p>
    <template v-if="found.page.length">
      <section v-for="group in groups" :key="group.letter" class="flex flex-col gap-2">
        <h2 class="text-2xl font-bold">{{ group.letter }}</h2>
        <ul class="grid gap-x-6 gap-y-1 sm:grid-cols-2 lg:grid-cols-3">
          <li v-for="entry in group.entries" :key="entry.key" class="flex flex-wrap items-baseline gap-x-2">
            <SlButton :to="entry.path" variant="bare" class="font-medium underline">{{ nameOf(entry) }}</SlButton>
            <span v-if="entry.note" class="text-sm opacity-70">
              <ChemicalFormula v-if="entry.kind === 'substance'" :formula="entry.note" />
              <template v-else>{{ entry.note }}</template>
            </span>
            <SlBadge :tone="TONES[entry.kind]">{{ t(`register.kind.${entry.kind}`) }}</SlBadge>
          </li>
        </ul>
      </section>
    </template>
    <SlEmpty v-else icon="search" :title="t('register.nothing', { search })" />
    <nav v-if="found.pages > 1" class="flex flex-wrap items-center gap-3" :aria-label="t('register.pages')">
      <SlButton size="sm" variant="ghost" :disabled="page <= 1" @click="page = page - 1">{{ t('register.previousPage') }}</SlButton>
      <span class="text-sm">{{ t('register.page', { page: n(Math.min(page, found.pages)), pages: n(found.pages) }) }}</span>
      <SlButton size="sm" variant="ghost" :disabled="page >= found.pages" @click="page = page + 1">{{ t('register.nextPage') }}</SlButton>
      <span class="text-sm opacity-70">{{ t('register.perPage', { count: n(PER_PAGE) }) }}</span>
    </nav>
  </article>
</template>
