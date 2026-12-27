<script setup lang="ts">
import { computed, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { registerTexts } from '@/shared/i18n/i18n';
import { SlChoice } from '@/shared/ui';
import TopicPage from '@/topics/TopicPage.vue';
import de from './de.json';
import en from './en.json';
import MixView from './MixView.vue';
import ScaleView from './ScaleView.vue';

registerTexts({ en, de });
const { t } = useI18n();

const VIEWS = { scale: ScaleView, mix: MixView } as const;
type View = keyof typeof VIEWS;
const view = ref<View>('scale');
const views = computed(() => (Object.keys(VIEWS) as View[]).map((value) => ({ value, label: t(`acids.view.${value}`) })));
</script>

<template>
  <TopicPage topic="acids">
    <section class="flex flex-col gap-4">
      <SlChoice v-model="view" :label="t('acids.choose')" :options="views" />
      <component :is="VIEWS[view]" />
    </section>
  </TopicPage>
</template>
