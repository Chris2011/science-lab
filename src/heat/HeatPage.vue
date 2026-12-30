<script setup lang="ts">
import { computed, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { registerTexts } from '@/shared/i18n/i18n';
import { SlChoice } from '@/shared/ui';
import TopicPage from '@/topics/TopicPage.vue';
import de from './de.json';
import en from './en.json';
import WallView from './WallView.vue';
import EngineView from './EngineView.vue';
import DisorderView from './DisorderView.vue';

registerTexts({ en, de });
const { t } = useI18n();

const VIEWS = { wall: WallView, engine: EngineView, disorder: DisorderView } as const;
type View = keyof typeof VIEWS;
const view = ref<View>('wall');
const views = computed(() => (Object.keys(VIEWS) as View[]).map((value) => ({ value, label: t(`heat.view.${value}`) })));
</script>

<template>
  <TopicPage topic="heat">
    <section class="flex flex-col gap-4">
      <SlChoice v-model="view" :label="t('heat.choose')" :options="views" />
      <component :is="VIEWS[view]" />
    </section>
  </TopicPage>
</template>
