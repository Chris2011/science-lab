<script setup lang="ts">
import { computed, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { registerTexts } from '@/shared/i18n/i18n';
import { SlChoice } from '@/shared/ui';
import TopicPage from '@/topics/TopicPage.vue';
import de from './de.json';
import en from './en.json';
import FieldView from './FieldView.vue';
import InductionView from './InductionView.vue';

registerTexts({ en, de });
const { t } = useI18n();

const VIEWS = { field: FieldView, induction: InductionView } as const;
type View = keyof typeof VIEWS;
const view = ref<View>('field');
const views = computed(() => (Object.keys(VIEWS) as View[]).map((value) => ({ value, label: t(`magnets.view.${value}`) })));
</script>

<template>
  <TopicPage topic="magnets">
    <section class="flex flex-col gap-4">
      <SlChoice v-model="view" :label="t('magnets.choose')" :options="views" />
      <component :is="VIEWS[view]" />
    </section>
  </TopicPage>
</template>
