<script setup lang="ts">
import { computed, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import dnaDe from '@/dna/de.json';
import dnaEn from '@/dna/en.json';
import { registerTexts } from '@/shared/i18n/i18n';
import { SlChoice } from '@/shared/ui';
import TopicPage from '@/topics/TopicPage.vue';
import de from './de.json';
import en from './en.json';
import BuildView from './BuildView.vue';
import FoldView from './FoldView.vue';
import MutateView from './MutateView.vue';

registerTexts({ en, de });
// the names of the amino acids
registerTexts({ en: dnaEn, de: dnaDe });
const { t } = useI18n();

const VIEWS = { build: BuildView, mutate: MutateView, fold: FoldView } as const;
type View = keyof typeof VIEWS;
const view = ref<View>('build');
const views = computed(() =>
  (Object.keys(VIEWS) as View[]).map((value) => ({
    value,
    label: t(`protein.view.${value}`),
  })),
);
</script>

<template>
  <TopicPage topic="protein">
    <section class="flex flex-col gap-4">
      <SlChoice v-model="view" :label="t('protein.choose')" :options="views" />
      <component :is="VIEWS[view]" />
    </section>
  </TopicPage>
</template>
