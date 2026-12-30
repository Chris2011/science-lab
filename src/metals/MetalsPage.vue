<script setup lang="ts">
import { computed, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { registerTexts } from '@/shared/i18n/i18n';
import { SlChoice } from '@/shared/ui';
import TopicPage from '@/topics/TopicPage.vue';
import de from './de.json';
import en from './en.json';
import BendView from './BendView.vue';
import FurnaceView from './FurnaceView.vue';
import RustView from './RustView.vue';

registerTexts({ en, de });
const { t } = useI18n();

const VIEWS = { bend: BendView, furnace: FurnaceView, rust: RustView } as const;
type View = keyof typeof VIEWS;
const view = ref<View>('bend');
const views = computed(() => (Object.keys(VIEWS) as View[]).map((value) => ({ value, label: t(`metals.view.${value}`) })));
</script>

<template>
  <TopicPage topic="metals">
    <section class="flex flex-col gap-4">
      <SlChoice v-model="view" :label="t('metals.choose')" :options="views" />
      <component :is="VIEWS[view]" />
    </section>
  </TopicPage>
</template>
