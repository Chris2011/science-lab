<script setup lang="ts">
import { computed, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { registerTexts } from '@/shared/i18n/i18n';
import { SlChoice } from '@/shared/ui';
import TopicPage from '@/topics/TopicPage.vue';
import CandleView from './CandleView.vue';
import ColourView from './ColourView.vue';
import de from './de.json';
import TriangleView from './TriangleView.vue';
import en from './en.json';

registerTexts({ en, de });
const { t } = useI18n();

const VIEWS = { candle: CandleView, triangle: TriangleView, colour: ColourView } as const;
type View = keyof typeof VIEWS;
const view = ref<View>('candle');
const views = computed(() => (Object.keys(VIEWS) as View[]).map((value) => ({ value, label: t(`fire.view.${value}`) })));
</script>

<template>
  <TopicPage topic="fire">
    <section class="flex flex-col gap-4">
      <SlChoice v-model="view" :label="t('fire.choose')" :options="views" />
      <component :is="VIEWS[view]" />
    </section>
  </TopicPage>
</template>
