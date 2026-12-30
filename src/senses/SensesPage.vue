<script setup lang="ts">
import { computed, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { registerTexts } from '@/shared/i18n/i18n';
import { SlChoice } from '@/shared/ui';
import TopicPage from '@/topics/TopicPage.vue';
import de from './de.json';
import en from './en.json';
import ColourView from './ColourView.vue';
import EarView from './EarView.vue';
import BlindSpotView from './BlindSpotView.vue';

registerTexts({ en, de });
const { t } = useI18n();

const VIEWS = { colour: ColourView, ear: EarView, blindSpot: BlindSpotView } as const;
type View = keyof typeof VIEWS;
const view = ref<View>('colour');
const views = computed(() => (Object.keys(VIEWS) as View[]).map((value) => ({ value, label: t(`senses.view.${value}`) })));
</script>

<template>
  <TopicPage topic="senses">
    <section class="flex flex-col gap-4">
      <SlChoice v-model="view" :label="t('senses.choose')" :options="views" />
      <component :is="VIEWS[view]" />
    </section>
  </TopicPage>
</template>
