<script setup lang="ts">
import { computed, reactive } from 'vue';
import { useI18n } from 'vue-i18n';
import SceneView from '@/shared/scene/SceneView.vue';
import { SlButton, SlRange } from '@/shared/ui';
import LevelText from '@/topics/LevelText.vue';
import { type IndicatorId, kindOf, SAMPLES, timesNeutral } from './acids';
import { beakerScene } from './beakerScene';
import IndicatorChoice from './IndicatorChoice.vue';

/** Everyday liquids on the pH scale. */
const { t, n } = useI18n();
const state = reactive<{ ph: number; indicator: IndicatorId; level: number }>({ ph: 2, indicator: 'litmus', level: 0.75 });
const setup = beakerScene(state);

const kind = computed(() => kindOf(state.ph));
const sample = computed(() => SAMPLES.find(({ ph }) => ph === state.ph));
const times = computed(() => {
  const factor = timesNeutral(state.ph);
  // two digits say enough, 10 to the power of 4.7 is not known better
  return n(factor, { maximumSignificantDigits: 2 });
});
const phText = computed(() => n(state.ph, { minimumFractionDigits: 1 }));
</script>

<template>
  <div class="grid gap-6 lg:grid-cols-[3fr_2fr]">
    <div class="flex flex-col gap-4">
      <SceneView
        class="h-[42dvh] min-h-72 rounded-box bg-chemistry lg:h-[56dvh]"
        :setup="setup"
        :label="t('acids.scene', { ph: phText, kind: t(`acids.kind.${kind}.name`) })"
      />
      <IndicatorChoice v-model="state.indicator" />
    </div>
    <div class="flex flex-col gap-5">
      <SlRange v-model="state.ph" :label="t('acids.ph')" :value-text="phText" :min="0" :max="14" :step="0.1" />
      <ul class="flex flex-wrap gap-2" :aria-label="t('acids.samples')">
        <li v-for="one in SAMPLES" :key="one.id">
          <SlButton
            size="sm"
            :variant="one.id === sample?.id ? 'primary' : 'default'"
            :aria-pressed="one.id === sample?.id"
            @click="state.ph = one.ph"
          >
            {{ t(`acids.sample.${one.id}`) }}
          </SlButton>
        </li>
      </ul>
      <div class="flex min-h-48 flex-col gap-2" aria-live="polite">
        <h2 class="text-2xl font-bold">{{ t(`acids.kind.${kind}.name`) }}</h2>
        <LevelText class="text-lg" :text="`acids.kind.${kind}`" />
      </div>
      <p v-if="state.ph !== 7" class="border-t border-base-300 pt-4">{{ t(`acids.times.${state.ph < 7 ? 'more' : 'less'}`, { times }) }}</p>
      <p class="text-sm">{{ t('acids.balls') }}</p>
    </div>
  </div>
</template>
