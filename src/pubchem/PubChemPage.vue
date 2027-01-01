<script setup lang="ts">
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import ChemicalFormula from '@/molecules/ChemicalFormula.vue';
import { registerTexts } from '@/shared/i18n/i18n';
import { SlAlert, SlButton, SlEmpty, SlIcon, SlInput, SlSpinner } from '@/shared/ui';
import { SUBSTANCES } from '@/substances/substances';
import { registerSubstanceTexts } from '@/substances/substanceTexts';
import { type Hit, pictureOf, recordAt } from './api';
import de from './de.json';
import en from './en.json';
import { SHORTEST } from './searching';
import { usePubChemSearch } from './useSearch';

registerTexts({ en, de });
registerSubstanceTexts();
const { t, n } = useI18n();
const { term, hits, terms, busy, error, searched } = usePubChemSearch();

/** Substances here are matched by formula, which is what both sides agree on. */
const BY_FORMULA = new Map(SUBSTANCES.map((one) => [one.formula, one]));
const here = (hit: Hit) => BY_FORMULA.get(hit.formula);

const suggested = computed(() => terms.value.length > 0 && !terms.value.includes(searched.value));
const empty = computed(() => !busy.value && !error.value && searched.value !== '' && hits.value.length === 0);
</script>

<template>
  <article class="flex flex-col gap-6">
    <header class="flex flex-col gap-2">
      <h1 class="text-4xl font-extrabold tracking-tight text-balance sm:text-5xl">{{ t('pubchem.title') }}</h1>
      <p class="max-w-prose text-lg opacity-80">{{ t('pubchem.lead', { count: n(SUBSTANCES.length) }) }}</p>
    </header>

    <SlInput v-model="term" type="search" class="max-w-sm" :aria-label="t('pubchem.search')" :placeholder="t('pubchem.placeholder')" />
    <p class="text-sm opacity-70">{{ t('pubchem.about') }}</p>

    <SlSpinner v-if="busy" size="lg" :label="t('pubchem.searching')" />
    <SlAlert v-else-if="error" tone="error">{{ t(`pubchem.errors.${error.code}`) }}</SlAlert>
    <SlEmpty v-else-if="empty" icon="search" :title="t('pubchem.nothing', { term: searched })" :text="t('pubchem.nothingMore')" />

    <section v-else-if="hits.length" class="flex flex-col gap-4" aria-live="polite">
      <h2 class="text-2xl font-bold">{{ t('pubchem.foundFor', { term: searched }) }}</h2>
      <p v-if="suggested" class="max-w-prose text-sm opacity-70">{{ t('pubchem.alsoTried', { term: searched }) }}</p>
      <ul class="flex flex-col gap-4">
        <li
          v-for="hit in hits"
          :key="hit.cid"
          class="flex flex-col gap-4 rounded-box border border-base-300 p-4 sm:flex-row sm:items-center"
        >
          <img
            :src="pictureOf(hit.cid)"
            :alt="hit.title"
            loading="lazy"
            width="120"
            height="120"
            class="size-30 shrink-0 self-start rounded-box bg-white"
          />
          <div class="flex min-w-0 flex-col gap-1">
            <h3 class="flex flex-wrap items-baseline gap-x-3 text-xl font-bold">
              {{ hit.title }}
              <ChemicalFormula v-if="hit.formula" class="text-base font-normal opacity-80" :formula="hit.formula" />
            </h3>
            <p v-if="hit.weight" class="text-sm opacity-70">{{ t('pubchem.weight', { weight: hit.weight }) }}</p>
            <p v-if="hit.iupac" class="max-w-prose text-sm break-words opacity-70">{{ hit.iupac }}</p>
            <div class="mt-1 flex flex-wrap gap-2">
              <SlButton v-if="here(hit)" variant="primary" :to="`/chemistry/inside/${here(hit)!.id}`">
                <SlIcon name="search" />{{ t('pubchem.inLab') }}
              </SlButton>
              <SlButton variant="ghost" :href="recordAt(hit.cid)" target="_blank" rel="noopener noreferrer">
                {{ t('pubchem.openRecord') }}
              </SlButton>
            </div>
          </div>
        </li>
      </ul>
    </section>

    <p v-else class="opacity-70">{{ t('pubchem.hint', { count: n(SHORTEST) }) }}</p>
  </article>
</template>
