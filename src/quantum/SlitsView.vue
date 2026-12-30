<script setup lang="ts">
import { computed, reactive } from 'vue';
import { useI18n } from 'vue-i18n';
import SceneView from '@/shared/scene/SceneView.vue';
import { SlChoice, SlRange, SlToggle } from '@/shared/ui';
import LevelText from '@/topics/LevelText.vue';
import HitsChart from './HitsChart.vue';
import { BINS, PARTICLES } from './slits';
import { type SlitsState, slitsScene } from './slitsScene';

const { t, n } = useI18n();
const state = reactive<SlitsState>({
  gap: 3,
  length: 2,
  open: 'both',
  watched: false,
  particle: 'electron',
  rate: 20,
  hits: 0,
  bins: Array.from({ length: BINS }, () => 0),
});
const setup = slitsScene(state);
const particles = computed(() => PARTICLES.map((value) => ({ value, label: t(`quantum.particle.${value}.name`) })));
const opens = computed(() => (['both', 'one'] as const).map((value) => ({ value, label: t(`quantum.open.${value}`) })));
const outcome = computed(() => (state.watched ? 'watched' : state.open));
</script>

<template>
  <div class="grid gap-6 lg:grid-cols-[3fr_2fr]">
    <div class="flex flex-col gap-4">
      <SceneView class="h-[40dvh] min-h-64 rounded-box bg-physics lg:h-[50dvh]" :setup="setup" :label="t('quantum.slitsScene')" />
      <HitsChart :bins="state.bins" :slits="state" />
      <p class="text-sm">{{ t('quantum.hits', { count: n(state.hits) }) }}</p>
    </div>
    <div class="flex flex-col gap-5">
      <SlChoice v-model="state.particle" :label="t('quantum.particle.label')" :options="particles" />
      <SlChoice v-model="state.open" :label="t('quantum.open.label')" :options="opens" />
      <SlToggle v-model="state.watched" :label="t('quantum.watch')" />
      <SlRange
        v-model="state.rate"
        :label="t('quantum.rate')"
        :value-text="t('quantum.perSecond', { count: state.rate })"
        :min="1"
        :max="400"
      />
      <SlRange v-model="state.gap" :label="t('quantum.gap')" :value-text="n(state.gap)" :min="1" :max="5" :step="0.5" />
      <SlRange v-model="state.length" :label="t('quantum.length')" :value-text="n(state.length)" :min="1" :max="5" :step="0.5" />
      <div class="flex min-h-44 flex-col gap-2" aria-live="polite">
        <h2 class="text-2xl font-bold">{{ t(`quantum.outcome.${outcome}.name`) }}</h2>
        <LevelText class="text-lg" :text="`quantum.outcome.${outcome}`" />
      </div>
      <LevelText :text="`quantum.particle.${state.particle}`" />
    </div>
  </div>
</template>
