<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import SceneView from '@/shared/scene/SceneView.vue';
import { SlChoice, SlRange } from '@/shared/ui';
import LevelText from '@/topics/LevelText.vue';
import { inductionScene } from './inductionScene';
import { type Generator, MOTIONS, peakOf, voltageAt } from './magnets';
import VoltageCurve from './VoltageCurve.vue';

const { t, n } = useI18n();
/** A hand shakes a few times per second, a machine turns as fast as the mains. */
const PACES = { shake: { usual: 1.5, most: 4, step: 0.1 }, spin: { usual: 50, most: 60, step: 1 } } as const;
/** Turns per second the eye can still follow; faster ones are shown slowed down. */
const VISIBLE = 0.8;
const generator = reactive<Generator>({ motion: 'shake', frequency: PACES.shake.usual, turns: 500 });
watch(
  () => generator.motion,
  (motion) => (generator.frequency = PACES[motion].usual),
);
const shownPace = computed(() => (generator.motion === 'spin' ? Math.min(VISIBLE, generator.frequency) : generator.frequency));
const seconds = computed(() => (generator.motion === 'spin' && generator.frequency > 0 ? 3 / generator.frequency : 2));
/** Radians; it only runs on, so a change of the pace never makes the magnet jump. */
const phase = ref(0);
const voltage = computed(() => voltageAt(generator, phase.value));
const setup = inductionScene(
  generator,
  () => phase.value,
  (passed) => (phase.value += passed * 2 * Math.PI * shownPace.value),
  () => voltage.value,
);
const motions = computed(() => MOTIONS.map((value) => ({ value, label: t(`magnets.motion.${value}`) })));
const situation = computed(() => (generator.frequency === 0 ? 'rest' : generator.motion));
const peak = computed(() => `${n(peakOf(generator), { maximumSignificantDigits: 2 })} V`);
</script>

<template>
  <div class="grid gap-6 lg:grid-cols-[3fr_2fr]">
    <div class="flex flex-col gap-4">
      <SceneView
        class="h-[38dvh] min-h-64 rounded-box bg-physics lg:h-[48dvh]"
        :setup="setup"
        :label="t('magnets.induction.scene', { motion: t(`magnets.motion.${generator.motion}`), peak })"
      />
      <VoltageCurve :generator="generator" :phase="phase" :seconds="seconds" />
    </div>
    <div class="flex flex-col gap-5">
      <SlChoice v-model="generator.motion" :label="t('magnets.motion.label')" :options="motions" />
      <!-- a new slider for each range: the browser would cut the value to the old one -->
      <SlRange
        :key="generator.motion"
        v-model="generator.frequency"
        :label="t(`magnets.frequency.${generator.motion}`)"
        :value-text="n(generator.frequency)"
        :min="0"
        :max="PACES[generator.motion].most"
        :step="PACES[generator.motion].step"
      />
      <SlRange v-model="generator.turns" :label="t('magnets.turns')" :value-text="n(generator.turns)" :min="50" :max="1000" :step="50" />
      <div>
        <p class="text-4xl font-extrabold tabular-nums">{{ peak }}</p>
        <p>{{ t('magnets.induction.peak') }}</p>
      </div>
      <div class="flex min-h-44 flex-col gap-2" aria-live="polite">
        <h2 class="text-2xl font-bold">{{ t(`magnets.induction.${situation}.name`) }}</h2>
        <LevelText class="text-lg" :text="`magnets.induction.${situation}`" />
      </div>
    </div>
  </div>
</template>
