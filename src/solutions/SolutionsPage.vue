<script setup lang="ts">
import { computed, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { registerTexts } from '@/shared/i18n/i18n';
import { SlChoice } from '@/shared/ui';
import TopicPage from '@/topics/TopicPage.vue';
import de from './de.json';
import en from './en.json';
import DissolveView from './DissolveView.vue';
import GrowView from './GrowView.vue';
import OsmosisView from './OsmosisView.vue';

registerTexts({ en, de });
const { t } = useI18n();

const VIEWS = { dissolve: DissolveView, grow: GrowView, osmosis: OsmosisView } as const;
type View = keyof typeof VIEWS;
const view = ref<View>('dissolve');
const views = computed(() => (Object.keys(VIEWS) as View[]).map((value) => ({ value, label: t(`solutions.view.${value}`) })));
</script>

<template>
  <TopicPage topic="solutions">
    <section class="flex flex-col gap-4">
      <SlChoice v-model="view" :label="t('solutions.choose')" :options="views" />
      <component :is="VIEWS[view]" />
    </section>
  </TopicPage>
</template>
