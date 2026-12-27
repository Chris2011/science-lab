<script setup lang="ts">
import { computed, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { registerTexts } from '@/shared/i18n/i18n';
import { SlChoice } from '@/shared/ui';
import TopicPage from '@/topics/TopicPage.vue';
import de from './de.json';
import en from './en.json';
import LaunchPlanet from './LaunchPlanet.vue';
import SolarSystem from './SolarSystem.vue';

registerTexts({ en, de });
const { t } = useI18n();

type View = 'solar' | 'launch';
const view = ref<View>('solar');
const views = computed(() => (['solar', 'launch'] as const).map((value) => ({ value, label: t(`planets.view.${value}`) })));
</script>

<template>
  <TopicPage topic="planets">
    <section class="flex flex-col gap-4">
      <SlChoice v-model="view" :label="t('planets.choose')" :options="views" />
      <SolarSystem v-if="view === 'solar'" />
      <LaunchPlanet v-else />
    </section>
  </TopicPage>
</template>
