<script setup lang="ts">
import { computed, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { registerTexts } from '@/shared/i18n/i18n';
import { SlChoice } from '@/shared/ui';
import TopicPage from '@/topics/TopicPage.vue';
import de from './de.json';
import en from './en.json';
import MixView from './MixView.vue';
import TempoView from './TempoView.vue';

registerTexts({ en, de });
const { t } = useI18n();

const VIEWS = { mix: MixView, tempo: TempoView } as const;
type View = keyof typeof VIEWS;
const view = ref<View>('mix');
const views = computed(() => (Object.keys(VIEWS) as View[]).map((value) => ({ value, label: t(`rates.view.${value}`) })));
</script>

<template>
  <TopicPage topic="rates">
    <section class="flex flex-col gap-4">
      <SlChoice v-model="view" :label="t('rates.choose')" :options="views" />
      <component :is="VIEWS[view]" />
    </section>
  </TopicPage>
</template>
