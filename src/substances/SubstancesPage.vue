<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import { SlAlphabet, SlButton, SlChoice, SlEmpty, SlInput } from '@/shared/ui';
import TopicPage from '@/topics/TopicPage.vue';
import { ALPHABET, browse, lettersIn, PER_PAGE, PLAIN_STATES, ROOM, type StateId } from './browsing';
import ShapesReady from './ShapesReady.vue';
import SubstanceGrid from './SubstanceGrid.vue';
import { SUBSTANCES } from './substances';
import { registerSubstanceTexts } from './substanceTexts';

registerSubstanceTexts();
const { t, n } = useI18n();
const search = ref('');
const letter = ref('all');
const state = ref<StateId | 'all'>('all');
const page = ref(1);

const nameOf = (substance: { id: string }) => t(`substance.${substance.id}.name`);
const found = computed(() =>
  browse(SUBSTANCES, { search: search.value, letter: letter.value, state: state.value, page: page.value, nameOf }),
);
const letters = computed(() => lettersIn(SUBSTANCES, nameOf));
const states = computed(() => [
  { value: 'all', label: t('substances.state.all') },
  ...PLAIN_STATES.map((value) => ({ value, label: t(`substances.state.${value}`) })),
]);
// a new filter starts at the first page again
watch([search, letter, state], () => (page.value = 1));
</script>

<template>
  <TopicPage topic="substances">
    <section class="flex flex-col gap-5">
      <div class="flex flex-wrap items-end gap-4">
        <SlInput
          v-model="search"
          type="search"
          class="max-w-xs"
          :aria-label="t('substances.search')"
          :placeholder="t('substances.search')"
        />
        <SlChoice v-model="state" :label="t('substances.atRoom', { degrees: n(ROOM) })" :options="states" />
      </div>
      <SlAlphabet
        v-model="letter"
        :letters="ALPHABET"
        :available="letters"
        :label="t('substances.byLetter')"
        :all-label="t('substances.allLetters')"
      />
      <p class="text-sm opacity-80" aria-live="polite">
        {{ t('substances.howMany', { count: n(found.all.length), all: n(SUBSTANCES.length) }) }}
      </p>
      <ShapesReady v-if="found.page.length" :substances="found.page">
        <SubstanceGrid :substances="found.page" />
      </ShapesReady>
      <SlEmpty v-else icon="search" :title="t('substances.nothing', { search })" />
      <nav v-if="found.pages > 1" class="flex flex-wrap items-center gap-3" :aria-label="t('substances.pages')">
        <SlButton size="sm" variant="ghost" :disabled="page <= 1" @click="page = page - 1">{{ t('substances.previousPage') }}</SlButton>
        <span class="text-sm">{{ t('substances.page', { page: n(Math.min(page, found.pages)), pages: n(found.pages) }) }}</span>
        <SlButton size="sm" variant="ghost" :disabled="page >= found.pages" @click="page = page + 1">{{
          t('substances.nextPage')
        }}</SlButton>
        <span class="text-sm opacity-70">{{ t('substances.perPage', { count: n(PER_PAGE) }) }}</span>
      </nav>
    </section>
  </TopicPage>
</template>
