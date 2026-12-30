<script setup lang="ts">
import { computed, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { registerTexts } from '@/shared/i18n/i18n';
import { SlChoice } from '@/shared/ui';
import TopicPage from '@/topics/TopicPage.vue';
import GrowthView from './GrowthView.vue';
import DefenceView from './DefenceView.vue';
import de from './de.json';
import PhageView from './PhageView.vue';
import en from './en.json';

registerTexts({ en, de });
const { t } = useI18n();

const VIEWS = { growth: GrowthView, phage: PhageView, defence: DefenceView } as const;
type View = keyof typeof VIEWS;
const view = ref<View>('growth');
const views = computed(() => (Object.keys(VIEWS) as View[]).map((value) => ({ value, label: t(`microbes.view.${value}`) })));
</script>

<template>
  <TopicPage topic="microbes">
    <section class="flex flex-col gap-4">
      <SlChoice v-model="view" :label="t('microbes.choose')" :options="views" />
      <component :is="VIEWS[view]" />
    </section>
  </TopicPage>
</template>
