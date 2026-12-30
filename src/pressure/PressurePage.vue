<script setup lang="ts">
import { computed, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { registerTexts } from '@/shared/i18n/i18n';
import { SlChoice } from '@/shared/ui';
import TopicPage from '@/topics/TopicPage.vue';
import de from './de.json';
import en from './en.json';
import FloatView from './FloatView.vue';
import DepthView from './DepthView.vue';
import WingView from './WingView.vue';

registerTexts({ en, de });
const { t } = useI18n();

const VIEWS = { float: FloatView, depth: DepthView, wing: WingView } as const;
type View = keyof typeof VIEWS;
const view = ref<View>('float');
const views = computed(() => (Object.keys(VIEWS) as View[]).map((value) => ({ value, label: t(`pressure.view.${value}`) })));
</script>

<template>
  <TopicPage topic="pressure">
    <section class="flex flex-col gap-4">
      <SlChoice v-model="view" :label="t('pressure.choose')" :options="views" />
      <component :is="VIEWS[view]" />
    </section>
  </TopicPage>
</template>
