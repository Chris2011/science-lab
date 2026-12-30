<script setup lang="ts">
import { computed, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { registerTexts } from '@/shared/i18n/i18n';
import { SlChoice } from '@/shared/ui';
import TopicPage from '@/topics/TopicPage.vue';
import CrystalView from './CrystalView.vue';
import GateView from './GateView.vue';
import de from './de.json';
import DiodeView from './DiodeView.vue';
import en from './en.json';

registerTexts({ en, de });
const { t } = useI18n();

const VIEWS = { crystal: CrystalView, diode: DiodeView, gate: GateView } as const;
type View = keyof typeof VIEWS;
const view = ref<View>('crystal');
const views = computed(() => (Object.keys(VIEWS) as View[]).map((value) => ({ value, label: t(`chips.view.${value}`) })));
</script>

<template>
  <TopicPage topic="chips">
    <section class="flex flex-col gap-4">
      <SlChoice v-model="view" :label="t('chips.choose')" :options="views" />
      <component :is="VIEWS[view]" />
    </section>
  </TopicPage>
</template>
