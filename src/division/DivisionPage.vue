<script setup lang="ts">
import { computed, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { registerTexts } from '@/shared/i18n/i18n';
import { SlChoice } from '@/shared/ui';
import TopicPage from '@/topics/TopicPage.vue';
import de from './de.json';
import en from './en.json';
import MeiosisView from './MeiosisView.vue';
import MitosisView from './MitosisView.vue';
import TissueView from './TissueView.vue';

registerTexts({ en, de });
const { t } = useI18n();

const VIEWS = { mitosis: MitosisView, meiosis: MeiosisView, tissue: TissueView } as const;
type View = keyof typeof VIEWS;
const view = ref<View>('mitosis');
const views = computed(() => (Object.keys(VIEWS) as View[]).map((value) => ({ value, label: t(`division.view.${value}`) })));
</script>

<template>
  <TopicPage topic="division">
    <section class="flex flex-col gap-4">
      <SlChoice v-model="view" :label="t('division.choose')" :options="views" />
      <component :is="VIEWS[view]" />
    </section>
  </TopicPage>
</template>
