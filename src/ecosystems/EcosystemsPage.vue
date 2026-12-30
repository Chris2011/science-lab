<script setup lang="ts">
import { computed, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { registerTexts } from '@/shared/i18n/i18n';
import { SlChoice } from '@/shared/ui';
import TopicPage from '@/topics/TopicPage.vue';
import CycleView from './CycleView.vue';
import de from './de.json';
import en from './en.json';
import MeadowView from './MeadowView.vue';
import PyramidView from './PyramidView.vue';

registerTexts({ en, de });
const { t } = useI18n();

const VIEWS = { meadow: MeadowView, pyramid: PyramidView, cycle: CycleView } as const;
type View = keyof typeof VIEWS;
const view = ref<View>('meadow');
const views = computed(() => (Object.keys(VIEWS) as View[]).map((value) => ({ value, label: t(`ecosystems.view.${value}`) })));
</script>

<template>
  <TopicPage topic="ecosystems">
    <section class="flex flex-col gap-4">
      <SlChoice v-model="view" :label="t('ecosystems.choose')" :options="views" />
      <component :is="VIEWS[view]" />
    </section>
  </TopicPage>
</template>
