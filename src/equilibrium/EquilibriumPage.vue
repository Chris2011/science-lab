<script setup lang="ts">
import { computed, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { registerTexts } from '@/shared/i18n/i18n';
import { SlChoice } from '@/shared/ui';
import TopicPage from '@/topics/TopicPage.vue';
import de from './de.json';
import en from './en.json';
import FlaskView from './FlaskView.vue';
import AmmoniaView from './AmmoniaView.vue';
import SodaView from './SodaView.vue';

registerTexts({ en, de });
const { t } = useI18n();

const VIEWS = { flask: FlaskView, ammonia: AmmoniaView, soda: SodaView } as const;
type View = keyof typeof VIEWS;
const view = ref<View>('flask');
const views = computed(() => (Object.keys(VIEWS) as View[]).map((value) => ({ value, label: t(`equilibrium.view.${value}`) })));
</script>

<template>
  <TopicPage topic="equilibrium">
    <section class="flex flex-col gap-4">
      <SlChoice v-model="view" :label="t('equilibrium.choose')" :options="views" />
      <component :is="VIEWS[view]" />
    </section>
  </TopicPage>
</template>
