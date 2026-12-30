<script setup lang="ts">
import { computed, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { registerTexts } from '@/shared/i18n/i18n';
import { SlChoice } from '@/shared/ui';
import TopicPage from '@/topics/TopicPage.vue';
import de from './de.json';
import en from './en.json';
import PhotoView from './PhotoView.vue';
import SlitsView from './SlitsView.vue';
import TunnelView from './TunnelView.vue';

registerTexts({ en, de });
const { t } = useI18n();

const VIEWS = { slits: SlitsView, photo: PhotoView, tunnel: TunnelView } as const;
type View = keyof typeof VIEWS;
const view = ref<View>('slits');
const views = computed(() => (Object.keys(VIEWS) as View[]).map((value) => ({ value, label: t(`quantum.view.${value}`) })));
</script>

<template>
  <TopicPage topic="quantum">
    <section class="flex flex-col gap-4">
      <SlChoice v-model="view" :label="t('quantum.choose')" :options="views" />
      <component :is="VIEWS[view]" />
    </section>
  </TopicPage>
</template>
